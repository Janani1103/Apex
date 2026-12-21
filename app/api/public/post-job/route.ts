import { NextRequest, NextResponse } from 'next/server';
import { getClientIp } from '@/lib/auth';
import { checkDistributedRateLimit, isHoneypotTriggered } from '@/lib/rateLimit';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { stripMongoOperators } from '@/lib/sanitize';
import { EmployerPostJobSchema } from '@/lib/validations';
import { createEmployerSubmittedJob, getSiteSettingsData } from '@/lib/dataService';
import { sendSystemEmail, buildOfficeNotificationHtml } from '@/lib/mailer';
import { triggerOfficeWhatsAppAlert } from '@/lib/whatsapp';
import { broadcastRealtimeUpdate } from '@/lib/realtime';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = await checkDistributedRateLimit(`post-job:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please wait ${Math.ceil(
            rate.retryAfterSeconds / 60
          )} minutes before trying again.`,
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
    const parsed = EmployerPostJobSchema.safeParse(cleaned);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const saved = await createEmployerSubmittedJob(parsed.data);
    const settings = await getSiteSettingsData();
    const officeWhatsApp = settings.whatsappNumber || '+94 76 943 3869';
    const officeEmail = settings.officeEmail || 'careers@apexworldagencies.com';

    await sendSystemEmail({
      to: officeEmail,
      subject: `[NEW MANPOWER DEMAND] ${saved.employerCompany} (${saved.country}) — ${saved.title}`,
      html: buildOfficeNotificationHtml({
        title: `New Foreign Employer Job Demand (Pending CRM Approval)`,
        badge: saved.jobId,
        fields: [
          { label: 'Employer Company', value: `${saved.employerCompany} (${saved.country})` },
          { label: 'Job Title', value: saved.title },
          { label: 'Required Headcount', value: `${saved.headcount} Personnel` },
          { label: 'Salary Package', value: saved.salaryRange },
          { label: 'Contact Person', value: `${saved.employerContactPerson} (${saved.employerWhatsapp})` },
          { label: 'CRM Status', value: 'Pending Approval (1-Click Publish in /admin/jobs)' },
        ],
      }),
    });

    const whatsappAlert = await triggerOfficeWhatsAppAlert({
      officeWhatsApp,
      eventTitle: 'Foreign Employer Manpower Demand',
      lines: [
        `🆔 *Job ID:* ${saved.jobId}`,
        `🏢 *Employer:* ${saved.employerCompany} (${saved.country})`,
        `💼 *Vacancy:* ${saved.title}`,
        `👥 *Headcount:* ${saved.headcount}`,
        `💰 *Salary:* ${saved.salaryRange}`,
      ],
    });

    broadcastRealtimeUpdate(
      'JOB_UPDATED',
      `New employer manpower demand ${saved.jobId} awaiting approval`
    );

    return NextResponse.json({
      success: true,
      job: saved,
      officeWhatsAppLink: whatsappAlert.deepLink,
    });
  } catch (err) {
    console.error('Employer post-job error:', err);
    return NextResponse.json(
      { error: 'Failed to submit manpower demand.' },
      { status: 500 }
    );
  }
}
