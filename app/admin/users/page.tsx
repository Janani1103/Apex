'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldAlert,
  LogOut,
  UserX,
  UserCheck,
  Smartphone,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';

interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'STAFF' | 'CLIENT';
  isActive: boolean;
  tokenVersion: number;
  twoFactorEnabled: boolean;
  clientCode: string;
  lastLogin: string | null;
  lastLoginIp: string;
  lastLoginUserAgent: string;
}

export default function AdminUsersSecurityPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Restricted access.');
      } else {
        setUsers(json.users || []);
      }
    } catch {
      setError('Could not load user accounts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <AdminShell>
      {({ adminData, notify }) => {
        if (adminData.session.role !== 'SUPER_ADMIN') {
          return (
            <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
              <h2 className="font-serif text-xl font-bold text-apex-navy">
                Super Admin Access Required
              </h2>
              <p className="text-xs text-slate-500">
                Only Super Admins can force-revoke sessions or suspend staff accounts.
              </p>
            </div>
          );
        }

        async function handleRevokeSessions(u: ManagedUser) {
          setBusyId(u._id);
          setError('');
          try {
            const res = await fetch('/api/admin/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'revoke_sessions', userId: u._id }),
            });
            const json = await res.json();
            if (!res.ok) {
              setError(json.error || 'Failed to revoke sessions.');
            } else {
              setUsers(json.users || []);
              notify(`All active devices signed out for ${u.name}.`);
            }
          } finally {
            setBusyId(null);
          }
        }

        async function handleToggleActive(u: ManagedUser) {
          setBusyId(u._id);
          setError('');
          try {
            const res = await fetch('/api/admin/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'toggle_active',
                userId: u._id,
                isActive: !u.isActive,
              }),
            });
            const json = await res.json();
            if (!res.ok) {
              setError(json.error || 'Failed to update account status.');
            } else {
              setUsers(json.users || []);
              notify(json.message || 'Account updated.');
            }
          } finally {
            setBusyId(null);
          }
        }

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Staff &amp; Client Session Control
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instant session revocation (Force Logout All Devices), account suspension, and 2FA status across all accounts.
                </p>
              </div>
              <button
                type="button"
                onClick={loadUsers}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-apex-navy hover:border-apex-cobalt"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-3.5 px-4">Account</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">2FA</th>
                      <th className="py-3.5 px-4">Last IP &amp; Status</th>
                      <th className="py-3.5 px-4 text-right">Zero-Trust Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => {
                      const isSelf = u._id === adminData.session.userId;
                      return (
                        <tr key={u._id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-apex-navy">
                              {u.name} {isSelf ? '(You)' : ''}
                            </div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                            {u.clientCode && (
                              <div className="text-[10px] font-mono text-apex-cobalt">
                                Client ID: {u.clientCode}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                u.role === 'SUPER_ADMIN'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : u.role === 'STAFF'
                                  ? 'bg-sky-50 text-apex-cobalt border border-sky-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            {u.role === 'CLIENT' ? (
                              <span className="text-[11px] text-slate-400">Standard</span>
                            ) : u.twoFactorEnabled ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                                <Smartphone className="w-3 h-3" />
                                2FA On
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-600 font-medium">
                                Off
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.isActive
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-red-50 text-red-700'
                                }`}
                              >
                                {u.isActive ? 'Active' : 'Suspended'}
                              </span>
                              <span className="text-[11px] font-mono text-slate-400">
                                v{u.tokenVersion}
                              </span>
                            </div>
                            {u.lastLoginIp && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                IP: {u.lastLoginIp}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                disabled={busyId === u._id}
                                onClick={() => handleRevokeSessions(u)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-apex-cobalt text-white text-[11px] font-semibold transition-all"
                              >
                                <LogOut className="w-3 h-3" />
                                <span>Force Logout All Devices</span>
                              </button>

                              {!isSelf && (
                                <button
                                  type="button"
                                  disabled={busyId === u._id}
                                  onClick={() => handleToggleActive(u)}
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                                    u.isActive
                                      ? 'border-red-200 text-red-700 hover:bg-red-50'
                                      : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                  }`}
                                >
                                  {u.isActive ? (
                                    <>
                                      <UserX className="w-3 h-3" />
                                      <span>Suspend</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="w-3 h-3" />
                                      <span>Reactivate</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }}
    </AdminShell>
  );
}
