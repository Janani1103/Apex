'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Smartphone,
  KeyRound,
  Copy,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Lock,
  ShieldOff,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';

export default function AdminSecuritySettingsPage() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [backupCodesRemaining, setBackupCodesRemaining] = useState(0);

  // Setup wizard state
  const [setupQr, setSetupQr] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [generatedBackupCodes, setGeneratedBackupCodes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  // Disable state
  const [disableInput, setDisableInput] = useState('');
  const [showDisableForm, setShowDisableForm] = useState(false);

  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');

  const load2faStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/security/2fa', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setTwoFactorEnabled(Boolean(json.twoFactorEnabled));
        setBackupCodesRemaining(Number(json.backupCodesRemaining || 0));
      }
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    load2faStatus();
  }, [load2faStatus]);

  return (
    <AdminShell>
      {({ adminData, notify }) => {
        async function startSetup() {
          setError('');
          setWorking(true);
          try {
            const res = await fetch('/api/admin/security/2fa', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'generate' }),
            });
            const json = await res.json();
            if (!res.ok) {
              setError(json.error || 'Could not generate authenticator secret.');
            } else {
              setSetupQr(json.qrCodeDataUrl);
              setSetupSecret(json.secret);
              setVerifyCode('');
              setGeneratedBackupCodes([]);
            }
          } catch {
            setError('Network error initializing 2FA setup.');
          } finally {
            setWorking(false);
          }
        }

        async function confirmEnable(e: React.FormEvent) {
          e.preventDefault();
          setError('');
          setWorking(true);
          try {
            const res = await fetch('/api/admin/security/2fa', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'enable',
                secret: setupSecret,
                code: verifyCode,
              }),
            });
            const json = await res.json();
            if (!res.ok) {
              setError(json.error || 'Invalid 6-digit code.');
            } else {
              setTwoFactorEnabled(true);
              setGeneratedBackupCodes(json.backupCodes || []);
              setBackupCodesRemaining((json.backupCodes || []).length);
              setSetupQr('');
              setSetupSecret('');
              notify('Two-Factor Authentication (2FA) enabled for your account.');
            }
          } catch {
            setError('Network error confirming 2FA.');
          } finally {
            setWorking(false);
          }
        }

        async function handleDisable(e: React.FormEvent) {
          e.preventDefault();
          setError('');
          setWorking(true);
          try {
            const isSixDigit = /^\d{6}$/.test(disableInput.trim());
            const res = await fetch('/api/admin/security/2fa', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'disable',
                ...(isSixDigit
                  ? { code: disableInput.trim() }
                  : { password: disableInput }),
              }),
            });
            const json = await res.json();
            if (!res.ok) {
              setError(json.error || 'Could not disable 2FA.');
            } else {
              setTwoFactorEnabled(false);
              setBackupCodesRemaining(0);
              setGeneratedBackupCodes([]);
              setDisableInput('');
              setShowDisableForm(false);
              notify('Two-Factor Authentication has been disabled.');
            }
          } catch {
            setError('Network error disabling 2FA.');
          } finally {
            setWorking(false);
          }
        }

        function copyBackupCodes() {
          if (generatedBackupCodes.length === 0) return;
          navigator.clipboard.writeText(generatedBackupCodes.join('\n'));
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        }

        return (
          <div className="max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link
                  href="/admin/settings"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-apex-cobalt hover:underline mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Site Settings</span>
                </Link>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Account Security &amp; Two-Factor Authentication
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Protect your {adminData.session.role} account ({adminData.session.email}) with Google Authenticator or Authy.
                </p>
              </div>
              {adminData.session.role === 'SUPER_ADMIN' && (
                <Link
                  href="/admin/users"
                  className="px-4 py-2 rounded-xl bg-apex-navy text-white text-xs font-bold hover:bg-apex-cobalt transition-all"
                >
                  Manage Staff &amp; Active Sessions →
                </Link>
              )}
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Main 2FA Card */}
            <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-apex-cobalt flex items-center justify-center shrink-0">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-xl font-bold text-apex-navy">
                        Two-Factor Authentication (2FA)
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          twoFactorEnabled
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {statusLoading
                          ? 'Checking...'
                          : twoFactorEnabled
                          ? 'Active & Protected'
                          : 'Not Enabled'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                      Requires a 6-digit time-based code from Google Authenticator, Microsoft Authenticator, or Authy whenever signing into the Admin CRM.
                    </p>
                  </div>
                </div>

                {!statusLoading && !twoFactorEnabled && !setupQr && (
                  <button
                    type="button"
                    disabled={working}
                    onClick={startSetup}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-sm transition-all"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{working ? 'Generating...' : 'Enable 2FA Now'}</span>
                  </button>
                )}

                {!statusLoading && twoFactorEnabled && !showDisableForm && (
                  <button
                    type="button"
                    onClick={() => setShowDisableForm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-all"
                  >
                    <ShieldOff className="w-3.5 h-3.5" />
                    <span>Turn Off 2FA</span>
                  </button>
                )}
              </div>

              {/* QR Setup Step */}
              {setupQr && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-slate-50 rounded-2xl p-5 border border-slate-200">
                  <div className="md:col-span-5 flex flex-col items-center text-center space-y-2">
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
                      <img
                        src={setupQr}
                        alt="Scan QR code in Google Authenticator"
                        className="w-48 h-48 object-contain"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Scan with Google Authenticator or Authy
                    </span>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <div className="text-xs font-bold text-apex-navy">
                        Step 1: Scan the QR Code (or enter setup key manually)
                      </div>
                      <div className="mt-1.5 p-2.5 rounded-xl bg-white border border-slate-200 font-mono text-xs text-apex-cobalt break-all select-all">
                        {setupSecret}
                      </div>
                    </div>

                    <form onSubmit={confirmEnable} className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-apex-navy mb-1">
                          Step 2: Enter the 6-digit code from your app *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          autoFocus
                          value={verifyCode}
                          onChange={(e) =>
                            setVerifyCode(e.target.value.replace(/\D/g, ''))
                          }
                          placeholder="123456"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-base tracking-[0.3em] focus:outline-none focus:border-apex-cobalt"
                        />
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="submit"
                          disabled={working || verifyCode.length !== 6}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-all"
                        >
                          {working ? 'Verifying...' : 'Confirm & Activate 2FA'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSetupQr('');
                            setSetupSecret('');
                          }}
                          className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* One-Time Recovery Backup Codes Display */}
              {generatedBackupCodes.length > 0 && (
                <div className="rounded-2xl bg-amber-50/70 border border-amber-300 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-amber-700" />
                      <div>
                        <h3 className="text-sm font-bold text-apex-navy">
                          Save Your 8 One-Time Recovery Backup Codes
                        </h3>
                        <p className="text-xs text-slate-600">
                          Keep these in a safe place. Each code can be used once to sign in if you ever lose your phone.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={copyBackupCodes}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-apex-navy text-white text-xs font-bold hover:bg-apex-cobalt transition-all"
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Codes</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {generatedBackupCodes.map((code) => (
                      <div
                        key={code}
                        className="p-2.5 rounded-xl bg-white border border-amber-200 font-mono text-xs font-bold text-center text-apex-navy select-all"
                      >
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {twoFactorEnabled && generatedBackupCodes.length === 0 && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Your account is protected with Authenticator 2FA ({backupCodesRemaining} unused recovery codes remaining).
                  </span>
                </div>
              )}

              {/* Disable Confirmation Form */}
              {showDisableForm && (
                <form
                  onSubmit={handleDisable}
                  className="p-5 rounded-2xl bg-red-50/60 border border-red-200 space-y-3"
                >
                  <div className="text-xs font-bold text-red-800 flex items-center gap-1.5">
                    <Lock className="w-4 h-4" />
                    <span>Confirm Password or Current 6-Digit Code to Turn Off 2FA</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="password"
                      required
                      value={disableInput}
                      onChange={(e) => setDisableInput(e.target.value)}
                      placeholder="Enter account password or 6-digit code"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-red-200 bg-white text-xs"
                    />
                    <button
                      type="submit"
                      disabled={working}
                      className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                    >
                      {working ? 'Disabling...' : 'Confirm Disable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDisableForm(false);
                        setDisableInput('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        );
      }}
    </AdminShell>
  );
}
