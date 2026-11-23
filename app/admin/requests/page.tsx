'use client';

import React, { useState } from 'react';
import {
  UserPlus,
  MessageCircle,
  FileText,
  Building2,
  CheckCircle2,
  Mail,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function AdminRequestsInboxPage() {
  const [tab, setTab] = useState<'applications' | 'employers'>('applications');

  return (
    <AdminShell>
      {({ adminData, reloadAdmin, mutateAdmin, notify }) => {
        const { applications, employerRequests } = adminData;

        // 1-CLICK CONVERT APPLICATION TO MASTER WORKER REGISTRY (Optimistic 0ms UI update!)
        async function handleConvertApplication(applicationId: string) {
          mutateAdmin((prev) => ({
            ...prev,
            applications: prev.applications.map((a) =>
              a.applicationId === applicationId
                ? { ...a, status: 'Converted' }
                : a
            ),
          }));
          notify(`Converting ${applicationId} to Master Worker Registry...`);
          const res = await fetch('/api/admin/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'CONVERT_APPLICATION',
              applicationId,
            }),
          });
          const json = await res.json();
          if (res.ok) {
            notify(
              `Converted ${applicationId} to Master Worker Registry as ${json.worker?.workerId}!`
            );
            reloadAdmin();
          }
        }

        async function handleEmployerReqStatus(
          requestId: string,
          status: string
        ) {
          mutateAdmin((prev) => ({
            ...prev,
            employerRequests: prev.employerRequests.map((r) =>
              r.requestId === requestId ? { ...r, status } : r
            ),
          }));
          notify(`Updated employer request ${requestId} to ${status}`);
          await fetch('/api/admin/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'UPDATE_EMPLOYER_REQUEST_STATUS',
              requestId,
              status,
            }),
          });
          reloadAdmin();
        }

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Applications &amp; Foreign Employer Requests Inbox
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Convert job seeker applications into Master Worker Registry profiles in one click, or follow up via direct WhatsApp.
                </p>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTab('applications')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    tab === 'applications'
                      ? 'bg-apex-navy text-white'
                      : 'text-slate-600'
                  }`}
                >
                  Job Seeker Applications ({applications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('employers')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    tab === 'employers'
                      ? 'bg-apex-navy text-white'
                      : 'text-slate-600'
                  }`}
                >
                  Foreign Employer Requests ({employerRequests.length})
                </button>
              </div>
            </div>

            {tab === 'applications' ? (
              <div className="space-y-4">
                {applications.map((app: any) => {
                  const isConverted = app.status === 'Converted';
                  return (
                    <div
                      key={app.applicationId}
                      className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={
                            app.photoUrl ||
                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=600&q=80'
                          }
                          alt={app.fullName}
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-xs text-apex-cobalt">
                              {app.applicationId}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                isConverted
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-blue-100 text-apex-cobalt'
                              }`}
                            >
                              {app.status}{' '}
                              {app.convertedWorkerId
                                ? `(${app.convertedWorkerId})`
                                : ''}
                            </span>
                            <span className="text-xs text-slate-500">
                              Preferred: <strong>{app.preferredCountry}</strong>
                            </span>
                          </div>

                          <h3 className="font-serif text-lg font-bold text-apex-navy">
                            {app.fullName} (Age {app.age})
                          </h3>

                          <p className="text-xs text-slate-600">
                            Sector: <strong>{app.jobCategory}</strong> •{' '}
                            {app.experienceYears} Yrs Exp • Passport:{' '}
                            <strong>{app.passportStatus}</strong> • Medical:{' '}
                            <strong>{app.medicalStatus}</strong>
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(app.skills || []).map((sk: string, i: number) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {app.cvUrl && (
                          <a
                            href={app.cvUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <FileText className="w-3.5 h-3.5 text-apex-cobalt" />
                            <span>View CV</span>
                          </a>
                        )}

                        <a
                          href={buildWhatsAppLink(
                            app.whatsappNumber,
                            `Hello ${app.fullName}! This is Apex World Foreign Employment Agencies (Pvt) Ltd contacting you regarding your online job application (${app.applicationId}) for ${app.preferredCountry}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Contact via WhatsApp</span>
                        </a>

                        {isConverted ? (
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Converted ({app.convertedWorkerId})</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleConvertApplication(app.applicationId)
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-sm transition-all"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>1-Click Convert to Worker Registry</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {employerRequests.map((req: any) => (
                  <div
                    key={req.requestId}
                    className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs text-apex-cobalt">
                          {req.requestId}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          Requested Worker: {req.workerName} ({req.workerId})
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                          Headcount: {req.requiredCount}
                        </span>
                      </div>

                      <h3 className="font-serif text-lg font-bold text-apex-navy flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-apex-cobalt" />
                        <span>
                          {req.companyName} ({req.country})
                        </span>
                      </h3>

                      <p className="text-xs text-slate-600">
                        Contact Person: <strong>{req.contactPerson}</strong> •{' '}
                        {req.email} • WhatsApp: {req.whatsappNumber}
                      </p>

                      {req.notes && (
                        <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/80 mt-2">
                          &ldquo;{req.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          handleEmployerReqStatus(req.requestId, e.target.value)
                        }
                        className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Negotiation">In Negotiation</option>
                        <option value="Fulfilled">Fulfilled</option>
                      </select>

                      <a
                        href={`mailto:${req.email}?subject=Apex World Candidate Dossier: ${req.workerId}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                      >
                        <Mail className="w-3.5 h-3.5 text-apex-cobalt" />
                        <span>Email</span>
                      </a>

                      <a
                        href={buildWhatsAppLink(
                          req.whatsappNumber,
                          `Dear ${req.contactPerson} (${req.companyName}), this is the International Corporate Desk at Apex World Foreign Employment Agencies (Pvt) Ltd regarding your worker request (${req.requestId}) for candidate ${req.workerName} (${req.workerId}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Contact Employer on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
