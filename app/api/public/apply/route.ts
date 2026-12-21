import { NextRequest, NextResponse } from 'next/server';
import { getClientIp } from '@/lib/auth';
import { checkDistributedRateLimit, isHoneypotTriggered } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { stripMongoOperators } from '@/lib/sanitize';
import { PublicApplicationSchema } from '@/lib/validations';
import { createPublicApplication, getSiteSettingsData } from '@/lib/dataService';
import {
  sendSystemEmail,
  buildApplicantConfirmationHtml,
  buildOfficeNotificationHtml,
} from '@/lib/mailer';
import { triggerOfficeWhatsAppAlert } from '@/lib/whatsapp';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = await checkDistributedRateLimit(`apply:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many application submissions. Please try again in ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const rawBody = await req.json();
    if (isHoneypotTriggered(rawBody)) {
      return NextResponse.json({ success: true, spamFiltered: true });
    }

    const turnstileCheck = await verifyTurnstileToken(rawBody?.turnstileToken, ip);
    if (!turnstileCheck.success) {
      return NextResponse.json(
        { error: turnstileCheck.error || 'Security verification failed.' },
        { status: 400 }
      );
    }

    const sanitizedBody = stripMongoOperators(rawBody);
    const parsed = PublicApplicationSchema.safeParse(sanitizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const saved = await createPublicApplication(parsed.data);
    const settings = await getSiteSettingsData();
    const officeWhatsApp = settings.whatsappNumber || '+94 76 943 3869';
    const officeEmail = settings.officeEmail || 'careers@apexworldagencies.com';

    // 1. Send automated HTML confirmation email to Job Seeker
    await sendSystemEmail({
      to: saved.email,
      subject: `Application Received (${saved.applicationId}) — Apex World Foreign Employment Agencies (Pvt) Ltd`,
      html: buildApplicantConfirmationHtml({
        fullName: saved.fullName,
        applicationId: saved.applicationId,
        jobCategory: saved.jobCategory,
        preferredCountry: saved.preferredCountry,
        officeWhatsApp,
      }),
    });

    // 2. Send formatted Office Notification Email
    await sendSystemEmail({
      to: officeEmail,
      subject: `[NEW JOB APPLICATION] ${saved.fullName} — ${saved.jobCategory} (${saved.preferredCountry})`,
      html: buildOfficeNotificationHtml({
        title: `New Candidate Application: ${saved.fullName}`,
        badge: saved.applicationId,
        fields: [
          { label: 'Candidate Name', value: `${saved.fullName} (Age: ${saved.age})` },
          { label: 'WhatsApp Number', value: saved.whatsappNumber },
          { label: 'Email Address', value: saved.email },
          { label: 'Job Category / Role', value: `${saved.jobCategory} ${saved.jobTitle ? `(${saved.jobTitle})` : ''}` },
          { label: 'Preferred Destination', value: saved.preferredCountry },
          { label: 'Experience & Skills', value: `${saved.experienceYears} Years • ${(saved.skills || []).join(', ')}` },
          { label: 'Passport & Medical', value: `${saved.passportStatus} • ${saved.medicalStatus}` },
          { label: 'CV Document Link', value: saved.cvUrl || 'Uploaded in Admin CRM' },
        ],
      }),
    });

    // 3. Trigger WhatsApp Alert link & Cloud API webhook for Office
    const whatsappAlert = await triggerOfficeWhatsAppAlert({
      officeWhatsApp,
      eventTitle: 'New Candidate Application',
      lines: [
        `🆔 *Ref:* ${saved.applicationId}`,
        `👤 *Name:* ${saved.fullName} (${saved.age} yrs)`,
        `📱 *Candidate WhatsApp:* ${saved.whatsappNumber}`,
        `🛠️ *Category:* ${saved.jobCategory}`,
        `🌍 *Preferred Country:* ${saved.preferredCountry}`,
        `⭐ *Experience:* ${saved.experienceYears} Years`,
        `🛂 *Passport:* ${saved.passportStatus}`,
      ],
    });

    broadcastRealtimeUpdate(
      'APPLICATION_CREATED',
      `New job application ${saved.applicationId} from ${saved.fullName}`
    );

    return NextResponse.json({
      success: true,
      confirmationMessage:
        'Thank you for applying with Apex World Foreign Employment Agencies (Pvt) Ltd. Our recruitment officer will contact you as soon as possible.',
      application: saved,
      officeWhatsAppLink: whatsappAlert.deepLink,
    });
  } catch (err) {
    console.error('Application submission error:', err);
    return NextResponse.json(
      { error: 'Unable to process application right now.' },
      { status: 500 }
    );
  }
}
