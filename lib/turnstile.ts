let warnedTurnstileDev = false;

export interface TurnstileVerifyResult {
  success: boolean;
  bypassed?: boolean;
  error?: string;
}

/**
 * Validates a Cloudflare Turnstile token server-side.
 * In development, if TURNSTILE_SECRET_KEY is not configured, falls back gracefully with a console log.
 * In production, strictly enforces verification when TURNSTILE_SECRET_KEY is configured (or warns/blocks if missing).
 */
export async function verifyTurnstileToken(
  token?: string | null,
  ip?: string
): Promise<TurnstileVerifyResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!secret) {
    const isRemoteProduction =
      process.env.NODE_ENV === 'production' &&
      Boolean(
        process.env.VERCEL ||
          (process.env.NEXT_PUBLIC_SITE_URL &&
            !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') &&
            !process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1'))
      );

    if (isRemoteProduction) {
      console.error(
        '[APEX SECURITY] TURNSTILE_SECRET_KEY is missing in production! Set TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY to enforce anti-bot verification.'
      );
      return {
        success: false,
        error: 'Security verification service is not configured on the server.',
      };
    }

    if (!warnedTurnstileDev) {
      warnedTurnstileDev = true;
      console.info(
        '[APEX SECURITY] Cloudflare Turnstile keys not configured — bypassing Turnstile check in local mode.'
      );
    }
    return { success: true, bypassed: true };
  }

  if (!token || !token.trim() || token === 'dev-bypass-token') {
    return {
      success: false,
      error: 'Please wait a moment for the automatic security check to complete and try again.',
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secret);
    formData.append('response', token.trim());
    if (ip) {
      formData.append('remoteip', ip);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
      cache: 'no-store',
    });

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return {
        success: false,
        error: 'Automated bot check could not be verified. Please refresh and try again.',
      };
    }

    return { success: true };
  } catch (err) {
    console.error('[APEX SECURITY] Turnstile verification network error:', err);
    return {
      success: false,
      error: 'Unable to verify security check right now. Please try again.',
    };
  }
}
