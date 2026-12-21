'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Lock,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function ClientPortalLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('AW-CL-2026-001');
  const [password, setPassword] = useState('ClientPass@2026!');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, turnstileToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Authentication failed.');
      } else {
        router.push('/portal/dashboard');
        router.refresh();
      }
    } catch {
      setError('Network error connecting to Client Tracking Portal.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 pt-28 pb-16 relative overflow-hidden">
      <img
        src="/images/hero-world-map.jpg"
        alt="Apex World Global Map"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/80 to-slate-950 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Website</span>
          </Link>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
              <img
                src="/logo.jpg"
                alt="Apex Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                PORTAL 4 • LIVE TRACKING
              </span>
              <h1 className="text-xl font-bold text-slate-950">
                Client &amp; Visa Status Portal
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Sign in with the <strong>Client ID</strong> (e.g., <code>AW-CL-2026-001</code>), Email, or Phone number provided by your Apex World recruitment officer.
          </p>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="portal-form space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1.5">
                Client ID / Email / WhatsApp Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="AW-CL-2026-001 or email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-slate-950"
              />
            </div>

            <TurnstileWidget onVerify={setTurnstileToken} />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading ? 'Verifying Session...' : 'View My Live Visa & Document Status'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Pre-seeded Demo Client Accounts for Instant Testing */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="text-[11px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-slate-700" />
              <span>PRE-PROVISIONED DEMO TRACKING ACCOUNTS</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIdentifier('AW-CL-2026-001');
                  setPassword('ClientPass@2026!');
                }}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all"
              >
                <div className="text-[11px] font-mono font-bold text-slate-950">
                  AW-CL-2026-001
                </div>
                <div className="text-xs font-semibold text-slate-700 truncate">
                  Kasun (Job Seeker)
                </div>
                <div className="text-[10px] text-slate-500">UAE • HVAC Tech</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIdentifier('AW-CL-2026-002');
                  setPassword('ClientPass@2026!');
                }}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all"
              >
                <div className="text-[11px] font-mono font-bold text-slate-950">
                  AW-CL-2026-002
                </div>
                <div className="text-xs font-semibold text-slate-700 truncate">
                  Amal (Visa Applicant)
                </div>
                <div className="text-[10px] text-slate-500">Romania • EU Visa</div>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Protected by HttpOnly Strict JWTs &amp; Zero-IDOR session isolation.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
