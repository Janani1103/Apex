'use client';

import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          appearance?: 'always' | 'execute' | 'interaction-only';
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  theme?: 'light' | 'dark' | 'auto';
}

/**
 * Managed / Invisible Cloudflare Turnstile Widget.
 * - Real users experience zero annoying image puzzles (interaction-only mode).
 * - If NEXT_PUBLIC_TURNSTILE_SITE_KEY is not configured in local dev, emits a clean dev token invisibly.
 */
export default function TurnstileWidget({
  onVerify,
  theme = 'light',
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  useEffect(() => {
    if (!siteKey) {
      onVerify('dev-bypass-token');
      return;
    }

    let cancelled = false;

    function mountTurnstile() {
      if (cancelled || !containerRef.current || !window.turnstile || !siteKey) return;
      if (widgetIdRef.current) return;

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        appearance: 'interaction-only',
        theme,
        callback: (token: string) => {
          if (!cancelled) onVerify(token);
        },
        'expired-callback': () => {
          if (!cancelled) onVerify('');
        },
        'error-callback': () => {
          if (!cancelled) onVerify('');
        },
      });
    }

    const existingScript = document.getElementById('cf-turnstile-script') as HTMLScriptElement | null;
    if (window.turnstile) {
      mountTurnstile();
    } else if (existingScript) {
      existingScript.addEventListener('load', mountTurnstile);
    } else {
      const script = document.createElement('script');
      script.id = 'cf-turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = mountTurnstile;
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (existingScript) {
        existingScript.removeEventListener('load', mountTurnstile);
      }
      if (widgetIdRef.current && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup warning
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme, onVerify]);

  if (!siteKey) {
    return null;
  }

  return <div ref={containerRef} className="my-1 flex justify-center" />;
}
