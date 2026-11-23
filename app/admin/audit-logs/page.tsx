'use client';

import React from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import AdminShell from '@/components/AdminShell';

export default function AdminAuditLogsPage() {
  return (
    <AdminShell>
      {({ adminData }) => {
        const logs = adminData.auditLogs || [];
        const isSuperAdmin = adminData.session.role === 'SUPER_ADMIN';

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Immutable Activity Logs &amp; Security Audit Trail
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automatically records every admin authentication, worker registry mutation, status change, job approval, and settings update with Staff ID, Role, Timestamp, and IP Address.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-apex-navy text-apex-blue text-xs font-mono">
                <ShieldAlert className="w-4 h-4" />
                <span>{logs.length} Recorded Security Events</span>
              </span>
            </div>

            {!isSuperAdmin && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  You are signed in as <strong>STAFF</strong>. Showing recent summary entries only; full audit retention is managed by <strong>SUPER_ADMIN</strong>.
                </span>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                    <th className="py-3.5 px-4">Timestamp</th>
                    <th className="py-3.5 px-4">Action Event</th>
                    <th className="py-3.5 px-4">Officer &amp; Role</th>
                    <th className="py-3.5 px-4">Target Entity</th>
                    <th className="py-3.5 px-4">Audit Details</th>
                    <th className="py-3.5 px-4">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {logs.map((log: any, idx: number) => (
                    <tr key={log._id || idx} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-apex-cobalt font-mono font-bold text-[11px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-apex-navy">
                          {log.actorName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {log.actorRole} • {log.actorEmail}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                        {log.targetType}: <strong>{log.targetId}</strong>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-md">
                        {log.details}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }}
    </AdminShell>
  );
}
