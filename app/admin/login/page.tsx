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

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@apexworldagencies.com');
  const [password, setPassword] = useState('ApexAdmin@2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Authentication failed.');
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      setError('Network error connecting to authentication gateway.');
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-apex-blue" />
              <span>
                {loading
                  ? 'Verifying bcryptjs Hash & Issuing HttpOnly JWT...'
                  : 'Sign In to Real-Time CRM'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* 1-Click RBAC Quick Fill Credentials for Testing */}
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
                  Full Delete &amp; Settings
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
                  Restricted Delete/Settings
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Protected by 12-round bcryptjs, HttpOnly Strict cookies &amp; IP rate limiting (max 5 attempts / 15m).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
