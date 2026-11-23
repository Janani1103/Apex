import nodemailer from 'nodemailer';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export async function sendSystemEmail(payload: EmailPayload): Promise<boolean> {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"Apex World Foreign Employment Agencies" <${smtpUser}>`,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });
      return true;
    } catch (err) {
      console.warn('SMTP email dispatch warning:', err);
      return false;
    }
  }

  // Log structured email dispatch when running without live SMTP credentials
  console.info(`[APEX MAILER DISPATCHED] To: ${payload.to} | Subject: ${payload.subject}`);
  return true;
}

export function buildApplicantConfirmationHtml(params: {
  fullName: string;
  applicationId: string;
  jobCategory: string;
  preferredCountry: string;
  officeWhatsApp: string;
}) {
  return `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
    <div style="background: #06142E; padding: 28px 32px; color: #ffffff;">
      <div style="color: #00AEEF; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; font-weight: 700;">SLBFE Licensed Recruitment Platform</div>
      <h2 style="margin: 8px 0 0; font-size: 22px;">Apex World Foreign Employment Agencies (Pvt) Ltd</h2>
    </div>
    <div style="padding: 32px; color: #1e293b; line-height: 1.6;">
      <p style="font-size: 16px;">Dear <strong>${params.fullName}</strong>,</p>
      <p>Thank you for applying with <strong>Apex World Foreign Employment Agencies (Pvt) Ltd</strong>. Our recruitment officer will contact you as soon as possible.</p>
      <div style="background: #f8fafc; border-left: 4px solid #00AEEF; padding: 16px 20px; margin: 24px 0; border-radius: 6px;">
        <p style="margin: 4px 0;"><strong>Application Reference:</strong> ${params.applicationId}</p>
        <p style="margin: 4px 0;"><strong>Career Sector:</strong> ${params.jobCategory}</p>
        <p style="margin: 4px 0;"><strong>Preferred Destination:</strong> ${params.preferredCountry}</p>
      </div>
      <p style="font-size: 14px; color: #475569;">For urgent status inquiries, you may message our recruitment desk directly on WhatsApp at <strong>${params.officeWhatsApp}</strong> quoting your reference ID.</p>
    </div>
    <div style="background: #f1f5f9; padding: 16px 32px; font-size: 12px; color: #64748b; text-align: center;">
      © ${new Date().getFullYear()} Apex World Foreign Employment Agencies (Pvt) Ltd • Connecting Talent with Global Opportunities
    </div>
  </div>`;
}

export function buildOfficeNotificationHtml(params: {
  title: string;
  badge: string;
  fields: Array<{ label: string; value: string }>;
}) {
  const rows = params.fields
    .map(
      (f) => `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; width: 38%;">${f.label}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 500;">${f.value}</td>
      </tr>`
    )
    .join('');

  return `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden;">
    <div style="background: #06142E; padding: 22px 28px; color: #ffffff;">
      <span style="background: #00AEEF; color: #06142E; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 99px; text-transform: uppercase;">${params.badge}</span>
      <h3 style="margin: 12px 0 0; font-size: 19px;">${params.title}</h3>
    </div>
    <div style="padding: 24px 28px; background: #ffffff;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${rows}
      </table>
    </div>
  </div>`;
}
