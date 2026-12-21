'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Save, ShieldCheck, Lock, Smartphone } from 'lucide-react';
import AdminShell from '@/components/AdminShell';

export default function AdminDynamicSettingsPage() {
  return (
    <AdminShell>
      {({ adminData, reloadAdmin, notify }) => {
        const isSuperAdmin = adminData.session.role === 'SUPER_ADMIN';
        return (
          <SettingsFormInner
            initialSettings={adminData.settings}
            isSuperAdmin={isSuperAdmin}
            reloadAdmin={reloadAdmin}
            notify={notify}
          />
        );
      }}
    </AdminShell>
  );
}

function SettingsFormInner({
  initialSettings,
  isSuperAdmin,
  reloadAdmin,
  notify,
}: {
  initialSettings: any;
  isSuperAdmin: boolean;
  reloadAdmin: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    companyName:
      initialSettings?.companyName ||
      'Apex World Foreign Employment Agencies (Pvt) Ltd',
    brandShortName: initialSettings?.brandShortName || 'APEX AGENCIES',
    tagline:
      initialSettings?.tagline ||
      'Connecting Talent with Global Opportunities',
    slbfeLicenseNumber:
      initialSettings?.slbfeLicenseNumber ||
      'SLBFE Lic. #3831 • Govt. Approved Recruitment Agency',
    whatsappNumber: initialSettings?.whatsappNumber || '+94 76 943 3869',
    officePhone: initialSettings?.officePhone || '+94 76 943 3869',
    officeEmail:
      initialSettings?.officeEmail || 'careers@apexworldagencies.com',
    officeAddress:
      initialSettings?.officeAddress ||
      'No. 412, Galle Road, Colombo 03, Sri Lanka',
    workingHours:
      initialSettings?.workingHours ||
      'Mon – Sat: 8:30 AM – 5:30 PM (Sri Lanka Standard Time)',
    totalDeployedWorkers:
      initialSettings?.trustMetrics?.totalDeployedWorkers ?? 4850,
    partnerCountries: initialSettings?.trustMetrics?.partnerCountries ?? 18,
    approvalRatePercent:
      initialSettings?.trustMetrics?.approvalRatePercent ?? 99.4,
    yearsOfExcellence: initialSettings?.trustMetrics?.yearsOfExcellence ?? 14,
  });

  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setSaving(true);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: form.companyName,
          brandShortName: form.brandShortName,
          tagline: form.tagline,
          slbfeLicenseNumber: form.slbfeLicenseNumber,
          whatsappNumber: form.whatsappNumber,
          officePhone: form.officePhone,
          officeEmail: form.officeEmail,
          officeAddress: form.officeAddress,
          workingHours: form.workingHours,
          trustMetrics: {
            totalDeployedWorkers: Number(form.totalDeployedWorkers),
            partnerCountries: Number(form.partnerCountries),
            approvalRatePercent: Number(form.approvalRatePercent),
            yearsOfExcellence: Number(form.yearsOfExcellence),
          },
        }),
      });
      if (res.ok) {
        notify(
          `Site Settings updated! Global WhatsApp (${form.whatsappNumber}) synced live across public website.`
        );
        await reloadAdmin();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
            Dynamic Site Settings &amp; Global Contact Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Update the Office WhatsApp Number (default <code>+94 76 943 3869</code>
            ), Notification Email, SLBFE License Badge, and Live Trust Metrics without touching code.
          </p>
        </div>
        <Link
          href="/admin/settings/security"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-sm transition-all"
        >
          <Smartphone className="w-4 h-4 text-apex-blue" />
          <span>2FA &amp; Account Security →</span>
        </Link>
      </div>

      {!isSuperAdmin && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Role Restriction: Only <strong>SUPER_ADMIN</strong> accounts can modify global system settings.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Configurable Office WhatsApp Number *
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-emerald-400 text-xs font-bold text-apex-navy bg-emerald-50/30"
            />
            <span className="text-[10px] text-slate-500">
              Powers Floating WhatsApp button, Status Inquiry &amp; Office Alerts
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Office Notification Email *
            </label>
            <input
              type="email"
              disabled={!isSuperAdmin}
              value={form.officeEmail}
              onChange={(e) =>
                setForm({ ...form, officeEmail: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Official Registered Company Name *
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Navbar Logo Brand Short Name *
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.brandShortName}
              onChange={(e) =>
                setForm({ ...form, brandShortName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              SLBFE License &amp; Accreditation Badge *
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.slbfeLicenseNumber}
              onChange={(e) =>
                setForm({ ...form, slbfeLicenseNumber: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Working Hours
            </label>
            <input
              type="text"
              disabled={!isSuperAdmin}
              value={form.workingHours}
              onChange={(e) =>
                setForm({ ...form, workingHours: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-apex-navy mb-1">
            Corporate Headquarters Address
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            value={form.officeAddress}
            onChange={(e) =>
              setForm({ ...form, officeAddress: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        {/* Homepage Trust Metrics */}
        <div className="pt-4 border-t border-slate-200">
          <div className="text-xs font-mono uppercase text-apex-cobalt font-bold mb-3">
            HOMEPAGE LIVE TRUST METRICS STRIP
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Base Deployed Workers
              </label>
              <input
                type="number"
                disabled={!isSuperAdmin}
                value={form.totalDeployedWorkers}
                onChange={(e) =>
                  setForm({
                    ...form,
                    totalDeployedWorkers: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Partner Countries
              </label>
              <input
                type="number"
                disabled={!isSuperAdmin}
                value={form.partnerCountries}
                onChange={(e) =>
                  setForm({
                    ...form,
                    partnerCountries: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Visa Approval Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                disabled={!isSuperAdmin}
                value={form.approvalRatePercent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    approvalRatePercent: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Years of Excellence
              </label>
              <input
                type="number"
                disabled={!isSuperAdmin}
                value={form.yearsOfExcellence}
                onChange={(e) =>
                  setForm({
                    ...form,
                    yearsOfExcellence: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Changes publish immediately across all public pages
          </span>
          {isSuperAdmin && (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? 'Saving & Broadcasting...'
                  : 'Save Global Settings'}
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
