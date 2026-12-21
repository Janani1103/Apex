import { NextRequest, NextResponse } from 'next/server';
import { getClientIp } from '@/lib/auth';
import { checkDistributedRateLimit, isHoneypotTriggered } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { stripMongoOperators } from '@/lib/sanitize';
import { EmployerWorkerRequestSchema } from '@/lib/validations';
import { createPublicEmployerRequest, getSiteSettingsData } from '@/lib/dataService';
import { sendSystemEmail, buildOfficeNotificationHtml } from '@/lib/mailer';
import { triggerOfficeWhatsAppAlert } from '@/lib/whatsapp';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = await checkDistributedRateLimit(`employer-req:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes before submitting again.`,
        },
        { status: 429 }
      );
    }

    const rawBody = await req.json();
    if (isHoneypotTriggered(rawBody)) {
      return NextResponse.json({ success: true });
    }

    const turnstileCheck = await verifyTurnstileToken(rawBody?.turnstileToken, ip);
    if (!turnstileCheck.success) {
      return NextResponse.json(
        { error: turnstileCheck.error || 'Security verification failed.' },
        { status: 400 }
      );
    }

    const cleaned = stripMongoOperators(rawBody);
    const parsed = EmployerWorkerRequestSchema.safeParse(cleaned);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid inquiry data.' },
        { status: 400 }
      );
    }

    const saved = await createPublicEmployerRequest(parsed.data);
    const settings = await getSiteSettingsData();
    const officeWhatsApp = settings.whatsappNumber || '+94 76 943 3869';
    const officeEmail = settings.officeEmail || 'careers@apexworldagencies.com';

    await sendSystemEmail({
      to: officeEmail,
      subject: `[FOREIGN EMPLOYER WORKER REQUEST] ${saved.companyName} (${saved.country}) requested ${saved.workerId}`,
      html: buildOfficeNotificationHtml({
        title: `Foreign Employer Request for ${saved.workerName} (${saved.workerId})`,
        badge: saved.requestId,
        fields: [
          { label: 'Employer Company', value: `${saved.companyName} (${saved.country})` },
          { label: 'Contact Person', value: saved.contactPerson },
          { label: 'Corporate Email', value: saved.email },
          { label: 'Employer WhatsApp', value: saved.whatsappNumber },
          { label: 'Requested Worker', value: `${saved.workerName} (${saved.workerId})` },
          { label: 'Required Headcount', value: String(saved.requiredCount) },
          { label: 'Offered Salary Package', value: saved.offeredSalary || 'Standard Contract' },
          { label: 'Employer Notes', value: saved.notes || 'None' },
        ],
      }),
    });

    const whatsappAlert = await triggerOfficeWhatsAppAlert({
      officeWhatsApp,
      eventTitle: 'Foreign Employer Worker Request',
      lines: [
        `🏢 *Company:* ${saved.companyName} (${saved.country})`,
        `👤 *Contact:* ${saved.contactPerson}`,
        `📱 *Employer WhatsApp:* ${saved.whatsappNumber}`,
        `🎯 *Requested Candidate:* ${saved.workerName} (${saved.workerId})`,
        `👥 *Headcount Needed:* ${saved.requiredCount}`,
      ],
    });

    broadcastRealtimeUpdate(
      'EMPLOYER_REQUEST_CREATED',
      `Employer inquiry ${saved.requestId} from ${saved.companyName}`
    );

    return NextResponse.json({
      success: true,
      request: saved,
      officeWhatsAppLink: whatsappAlert.deepLink,
    });
  } catch (err) {
    console.error('Employer request error:', err);
    return NextResponse.json(
      { error: 'Unable to submit worker request right now.' },
      { status: 500 }
    );
  }
}
