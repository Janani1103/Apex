import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, getClientIp } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import {
  generateOrResetClientPortalLogin,
  toggleClientPortalSuspension,
  updateRecordTrackingTimeline,
  getSiteSettingsData,
} from '@/lib/dataService';
import { broadcastRealtimeUpdate } from '@/lib/realtime';
import { sendSystemEmail, buildOfficeNotificationHtml } from '@/lib/mailer';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const ip = getClientIp(req);

    if (
      cleaned.action === 'GENERATE_LOGIN' ||
      cleaned.action === 'RESET_PASSWORD'
    ) {
      const creds = await generateOrResetClientPortalLogin({
        recordType: cleaned.recordType,
        recordId: cleaned.recordId,
        modeAction:
          cleaned.action === 'RESET_PASSWORD' ? 'RESET_PASSWORD' : 'GENERATE',
        actor: session,
        ipAddress: ip,
      });

      if (!creds) {
        return NextResponse.json(
          { error: 'Applicant record not found.' },
          { status: 404 }
        );
      }

      const settings = await getSiteSettingsData();
      const loginUrl = `${req.nextUrl.origin}/portal/login`;

      const whatsappMessage = [
        `Hello *${creds.name}*,`,
        `Your *Apex World Live Tracking Portal* credentials are ready:`,
        `• Portal Link: ${loginUrl}`,
        `• Client ID: *${creds.clientCode}*`,
        `• Temporary Password: *${creds.tempPassword}*`,
        ``,
        `Please sign in and change your temporary password immediately.`,
        `— ${settings.companyName || 'Apex World Foreign Employment Agencies (Pvt) Ltd'}`,
      ].join('\n');

      const whatsappLink = buildWhatsAppLink(
        creds.phone || settings.whatsappNumber,
        whatsappMessage
      );

      if (cleaned.sendEmail && creds.email) {
        await sendSystemEmail({
          to: creds.email,
          subject: `Your Live Visa Tracking Login (${creds.clientCode}) — Apex World Agencies`,
          html: buildOfficeNotificationHtml({
            title: `Client Tracking Portal Credentials for ${creds.name}`,
            badge: creds.clientCode,
            fields: [
              { label: 'Portal URL', value: loginUrl },
              { label: 'Client ID', value: creds.clientCode },
              { label: 'Temporary Password', value: creds.tempPassword },
              {
                label: 'Security Notice',
                value:
                  'Please change your temporary password upon your first login.',
              },
            ],
          }),
        });
      }

      broadcastRealtimeUpdate(
        'CLIENT_TRACKING_UPDATED',
        `Client portal credentials issued for ${creds.clientCode}`
      );

      return NextResponse.json({
        success: true,
        credentials: creds,
        whatsappLink,
      });
    }

    if (cleaned.action === 'TOGGLE_SUSPEND') {
      const res = await toggleClientPortalSuspension({
        recordType: cleaned.recordType,
        recordId: cleaned.recordId,
        suspend: Boolean(cleaned.suspend),
        actor: session,
        ipAddress: ip,
      });

      broadcastRealtimeUpdate(
        'CLIENT_TRACKING_UPDATED',
        `Client access ${res.suspended ? 'suspended' : 'restored'} for ${cleaned.recordId}`
      );

      return NextResponse.json({ success: true, ...res });
    }

    if (cleaned.action === 'UPDATE_TIMELINE') {
      const updated = await updateRecordTrackingTimeline({
        recordType: cleaned.recordType,
        recordId: cleaned.recordId,
        trackingTimeline: cleaned.trackingTimeline || [],
        receivedDocuments: cleaned.receivedDocuments,
        missingDocuments: cleaned.missingDocuments,
        visaStatus: cleaned.visaStatus,
        actor: session,
        ipAddress: ip,
      });

      if (!updated) {
        return NextResponse.json(
          { error: 'Record not found.' },
          { status: 404 }
        );
      }

      broadcastRealtimeUpdate(
        'CLIENT_TRACKING_UPDATED',
        `Updated tracking timeline for ${cleaned.recordId}`
      );

      let clientAlertLink = '';
      if (cleaned.notifyClient && updated.whatsappNumber) {
        const activeStep = (updated.trackingTimeline || []).find(
          (t: any) => t.status === 'In Progress'
        );
        const msg = `Hello ${
          updated.name || updated.fullName
        }, your Apex World application (${
          updated.clientCode || cleaned.recordId
        }) has a live status update: *${
          activeStep ? activeStep.stage : updated.visaStatus
        }*. Log in to your Client Tracking Portal to view full details.`;
        clientAlertLink = buildWhatsAppLink(updated.whatsappNumber, msg);

        if (updated.email) {
          await sendSystemEmail({
            to: updated.email,
            subject: `Status Update (${updated.clientCode || cleaned.recordId}) — Apex World Agencies`,
            html: buildOfficeNotificationHtml({
              title: `Live Application Status Update`,
              badge: updated.clientCode || cleaned.recordId,
              fields: [
                { label: 'Applicant', value: updated.name || updated.fullName },
                {
                  label: 'Current Stage',
                  value: activeStep ? activeStep.stage : updated.visaStatus,
                },
                {
                  label: 'Officer Note',
                  value: activeStep?.publicNote || 'Updated in Live Portal',
                },
              ],
            }),
          });
        }
      }

      return NextResponse.json({
        success: true,
        record: updated,
        clientAlertLink,
      });
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (err) {
    console.error('Admin client access error:', err);
    return NextResponse.json(
      { error: 'Client portal management action failed.' },
      { status: 500 }
    );
  }
}
