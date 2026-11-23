'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Circle,
  AlertTriangle,
  FileCheck2,
  MessageCircle,
  LogOut,
  KeyRound,
  ShieldCheck,
  MapPin,
  Briefcase,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function ClientPortalDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const versionRef = useRef<number>(0);

  // First-Login Password Change State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  const loadPortalData = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/me', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        router.push('/portal/login');
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      // Retain existing view
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadPortalData();

    // Real-time auto-sync when Admin CRM updates timeline or documents
    const poll = setInterval(async () => {
      try {
        const res = await fetch('/api/realtime?poll=1', { cache: 'no-store' });
        if (res.ok) {
          const { version } = await res.json();
          if (version && version !== versionRef.current) {
            versionRef.current = version;
            loadPortalData();
          }
        }
      } catch {
        // Ignore transient offline poll
      }
    }, 3500);

    return () => clearInterval(poll);
  }, [loadPortalData]);

  async function handleLogout() {
    await fetch('/api/portal/logout', { method: 'POST' });
    router.push('/portal/login');
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdError('');
    setPwdMsg('');

    if (newPassword.length < 8) {
      setPwdError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }

    setChangingPwd(true);
    try {
      const res = await fetch('/api/portal/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPwdError(json.error || 'Could not update password.');
      } else {
        setPwdMsg('Your personal password has been updated securely.');
        setNewPassword('');
        setConfirmPassword('');
        loadPortalData();
      }
    } finally {
      setChangingPwd(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-24">
        <div className="text-center space-y-3">
          <RefreshCw className="w-7 h-7 text-slate-900 animate-spin mx-auto" />
          <div className="text-sm font-semibold text-slate-700">
            Loading your live visa &amp; document status...
          </div>
        </div>
      </div>
    );
  }

  const client = data.client;
  const officerWhatsApp = client.assignedOfficer?.whatsapp || data.officeWhatsApp;
  const completedCount = (client.trackingTimeline || []).filter(
    (s: any) => s.status === 'Completed'
  ).length;
  const totalCount = (client.trackingTimeline || []).length || 7;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Executive Summary Card */}
        <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-white/15 text-white font-mono text-xs font-bold">
                  CLIENT ID: {client.clientCode}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold">
                  ● Live Tracking Active ({progressPct}% Complete)
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight">
                Welcome, {client.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/80 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-sky-400" />
                  Target Country: <strong className="text-white">{client.targetCountry}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-sky-400" />
                  Category: <strong className="text-white">{client.category}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  Assigned Officer:{' '}
                  <strong className="text-white">{client.assignedOfficer?.name}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppLink(
                  officerWhatsApp,
                  `Hello ${client.assignedOfficer?.name || 'Officer'}, this is ${client.name} (Client ID: ${client.clientCode}) checking in via the Apex World Live Tracking Portal.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-bold shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message My Officer on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* First-Login Temporary Password Change Alert */}
        {client.mustChangePassword && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-6 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <KeyRound className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-amber-950">
                  Security Action Required: Change Your Temporary Password
                </h2>
                <p className="text-xs sm:text-sm text-amber-900 mt-0.5">
                  You signed in using an admin-issued temporary password. Please set your own private password below to secure your tracking portal.
                </p>
              </div>
            </div>

            {pwdError && (
              <div className="text-xs font-semibold text-red-700">{pwdError}</div>
            )}
            {pwdMsg && (
              <div className="text-xs font-semibold text-emerald-700">{pwdMsg}</div>
            )}

            <form
              onSubmit={handleChangePassword}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-amber-950 mb-1">
                  New Private Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-950 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={changingPwd}
                className="py-2.5 px-5 rounded-xl bg-amber-900 hover:bg-amber-950 text-white text-xs font-bold transition-all"
              >
                {changingPwd ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive 7-Stage Live Progress Stepper (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div>
                <span className="text-xs font-mono uppercase text-slate-400 font-bold">
                  REAL-TIME EMBASSY &amp; OFFICE TIMELINE
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 mt-0.5">
                  Application &amp; Visa Progress
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-900 text-xs font-bold">
                {client.visaStatus}
              </span>
            </div>

            <div className="space-y-5">
              {(client.trackingTimeline || []).map((step: any, idx: number) => {
                const isCompleted = step.status === 'Completed';
                const isInProgress = step.status === 'In Progress';

                return (
                  <div key={step.stage} className="relative flex gap-4">
                    {/* Vertical Line */}
                    {idx < client.trackingTimeline.length - 1 && (
                      <div
                        className={`absolute left-4 top-9 bottom-[-20px] w-0.5 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}

                    {/* Status Icon Node */}
                    <div className="shrink-0 z-10">
                      {isCompleted ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-300">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      ) : isInProgress ? (
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-apex-cobalt flex items-center justify-center border-2 border-apex-cobalt">
                          <Clock className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200">
                          <Circle className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    {/* Step Content */}
                    <div
                      className={`flex-1 rounded-2xl p-4 border ${
                        isInProgress
                          ? 'bg-blue-50/60 border-blue-300'
                          : isCompleted
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-white border-slate-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3
                          className={`text-sm sm:text-base font-bold ${
                            isInProgress
                              ? 'text-apex-cobalt'
                              : isCompleted
                              ? 'text-slate-950'
                              : 'text-slate-500'
                          }`}
                        >
                          {step.stage}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-800'
                              : isInProgress
                              ? 'bg-apex-cobalt text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {step.status}
                        </span>
                      </div>

                      {step.publicNote && (
                        <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
                          {step.publicNote}
                        </p>
                      )}

                      {(isCompleted || isInProgress) && step.updatedAt && (
                        <div className="text-[11px] text-slate-400 mt-2 font-mono">
                          Updated:{' '}
                          {new Date(step.updatedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}{' '}
                          • {step.updatedBy}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Document Checklist & Officer Support (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Received & Verified Documents */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-emerald-700 font-bold">
                <FileCheck2 className="w-4 h-4" />
                <span>RECEIVED &amp; VERIFIED DOCUMENTS</span>
              </div>
              <div className="space-y-2">
                {(client.receivedDocuments || []).map((doc: string, i: number) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Missing / Pending Documents Alerts */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-amber-700 font-bold">
                <AlertTriangle className="w-4 h-4" />
                <span>MISSING / PENDING DOCUMENTS</span>
              </div>

              {(client.missingDocuments || []).length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 font-semibold">
                  All required documents have been received and verified by our office. No pending submissions!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {client.missingDocuments.map((doc: string, i: number) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <div>{doc}</div>
                        <div className="text-[11px] font-normal text-red-700 mt-0.5">
                          Please submit this document to our Colombo desk or send a clear scan to your assigned officer via WhatsApp.
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Security & Direct Officer Box */}
            <div className="rounded-3xl bg-slate-900 text-white p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Private &amp; Encrypted Client Session</span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                Your live tracking dashboard is strictly linked to your verified account ({client.clientCode}) and updates automatically whenever your officer advances your file in our CRM.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
