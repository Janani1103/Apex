/**
 * WhatsApp Deep-Linking & Business Cloud API Webhook Service
 */

export function formatWhatsAppDigits(phone: string): string {
  const digits = String(phone || '+94769433869').replace(/[^\d]/g, '');
  if (digits.startsWith('0')) {
    return `94${digits.slice(1)}`;
  }
  return digits || '94769433869';
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = formatWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function triggerOfficeWhatsAppAlert(params: {
  officeWhatsApp: string;
  eventTitle: string;
  lines: string[];
}): Promise<{ deepLink: string; cloudApiDispatched: boolean }> {
  const formattedMessage = [
    `🔔 *APEX WORLD CRM — ${params.eventTitle.toUpperCase()}*`,
    '────────────────────',
    ...params.lines,
    '────────────────────',
    `⏱️ Timestamp: ${new Date().toLocaleString('en-LK', { timeZone: 'Asia/Colombo' })}`,
  ].join('\n');

  const deepLink = buildWhatsAppLink(params.officeWhatsApp, formattedMessage);

  // If WhatsApp Business Cloud API credentials are provided in .env, dispatch instant webhook
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  let cloudApiDispatched = false;

  if (token && phoneNumberId) {
    try {
      const toDigits = formatWhatsAppDigits(params.officeWhatsApp);
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: toDigits,
            type: 'text',
            text: { body: formattedMessage },
          }),
        }
      );
      cloudApiDispatched = res.ok;
    } catch (e) {
      console.warn('WhatsApp Cloud API dispatch skipped:', e);
    }
  }

  return { deepLink, cloudApiDispatched };
}
