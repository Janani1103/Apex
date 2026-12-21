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
  Smartphone,
} from 'lucide-react';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@apexworldagencies.com');
  const [password, setPassword] = useState('ApexAdmin@2026!');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Two-Factor Challenge State
  const [challengeToken, setChallengeToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [useBackupMode, setUseBackupMode] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, turnstileToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Authentication failed.');
      } else if (json.requiresTwoFactor && json.challengeToken) {
        setChallengeToken(json.challengeToken);
        setOtpCode('');
        setUseBackupMode(false);
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Network error connecting to sign-in service.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2FA(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeToken,
          code: otpCode.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Invalid verification code.');
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Network error verifying 2FA code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-apex-navy flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-radar-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-md w-full">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-apex-blue hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Website</span>
          </Link>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center">
              <img
                src="/logo.jpg"
                alt="Apex Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-apex-cobalt font-bold">
                OFFICER &amp; STAFF SIGN-IN
              </span>
              <h1 className="font-serif text-xl font-bold text-apex-navy">
                Apex World Admin CRM
              </h1>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {challengeToken ? (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200/80 flex items-start gap-2.5 text-xs text-apex-navy">
                <Smartphone className="w-4 h-4 text-apex-cobalt shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Two-Factor Verification Required</div>
                  <div className="text-slate-600 mt-0.5">
                    {useBackupMode
                      ? 'Enter one of your 8 single-use recovery backup codes (e.g. APEX-XXXX-XXXX).'
                      : 'Open Google Authenticator or Authy and enter the 6-digit code.'}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  {useBackupMode ? 'Recovery Backup Code' : '6-Digit Authenticator Code'}
                </label>
                <input
                  type="text"
                  inputMode={useBackupMode ? 'text' : 'numeric'}
                  autoFocus
                  required
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(
                      useBackupMode
                        ? e.target.value.toUpperCase()
                        : e.target.value.replace(/\D/g, '').slice(0, 6)
                    )
                  }
                  placeholder={useBackupMode ? 'APEX-1A2B-3C4D' : '000000'}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-base tracking-[0.22em] text-center focus:outline-none focus:border-apex-cobalt"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{loading ? 'Verifying Code...' : 'Verify & Open Admin CRM'}</span>
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setUseBackupMode((v) => !v);
                    setOtpCode('');
                    setError('');
                  }}
                  className="text-apex-cobalt font-semibold hover:underline"
                >
                  {useBackupMode
                    ? 'Use 6-digit authenticator app'
                    : 'Use a recovery backup code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChallengeToken('');
                    setOtpCode('');
                    setError('');
                  }}
                  className="text-slate-500 hover:text-slate-800"
                >
                  Back to password
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Officer Corporate Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
                  />
                </div>

                <TurnstileWidget onVerify={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-apex-blue" />
                  <span>
                    {loading ? 'Signing In Securely...' : 'Sign In to Admin CRM'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* Quick Demo Account Switcher */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-apex-cobalt" />
                  <span>QUICK STAFF ROLE SWITCHER (DEMO ACCOUNTS)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@apexworldagencies.com');
                      setPassword('ApexAdmin@2026!');
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-apex-cobalt text-left transition-all"
                  >
                    <div className="text-[10px] font-mono font-bold text-apex-cobalt">
                      SUPER_ADMIN
                    </div>
                    <div className="text-xs font-bold text-apex-navy truncate">
                      Director General
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Full Delete &amp; Security
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEmail('staff@apexworldagencies.com');
                      setPassword('ApexStaff@2026!');
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-apex-cobalt text-left transition-all"
                  >
                    <div className="text-[10px] font-mono font-bold text-emerald-700">
                      STAFF OFFICER
                    </div>
                    <div className="text-xs font-bold text-apex-navy truncate">
                      Nadeesha Perera
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Workers, Jobs &amp; Visas
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Protected by Zero-Trust Session &amp; 2FA Security</span>
          </div>
        </div>
      </div>
    </div>
  );
}
