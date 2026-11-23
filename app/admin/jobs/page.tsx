'use client';

import React, { useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Trash2,
  MapPin,
  Building2,
  X,
  Sparkles,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';

export default function AdminJobsManagementPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    country: 'United Arab Emirates',
    city: 'Dubai',
    category: 'Engineering & Technical',
    headcount: '20',
    salaryRange: '$1,200 – $1,500 / Month',
    employerCompany: 'Gulf Engineering Group',
    description: '',
    requirements: 'Minimum 3 years experience\nValid Sri Lankan passport',
    benefits: 'Free Accommodation, Medical Insurance, Return Air Ticket',
    urgent: true,
  });

  return (
    <AdminShell>
      {({ adminData, reloadAdmin, mutateAdmin, notify }) => {
        const jobs = adminData.jobs || [];

        // 1-CLICK APPROVE & PUBLISH (Optimistic 0ms UI update!)
        async function handleStatusChange(job: any, nextStatus: string) {
          mutateAdmin((prev) => ({
            ...prev,
            jobs: prev.jobs.map((j) =>
              j.jobId === job.jobId ? { ...j, status: nextStatus } : j
            ),
          }));
          notify(
            `Job ${job.jobId} status changed to ${nextStatus} (Live synced to /jobs)`
          );
          await fetch(`/api/admin/jobs/${job.jobId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: nextStatus }),
          });
          reloadAdmin();
        }

        async function handleCreateJob(e: React.FormEvent) {
          e.preventDefault();
          const res = await fetch('/api/admin/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...newJob,
              headcount: Number(newJob.headcount),
              status: 'Active',
            }),
          });
          if (res.ok) {
            notify('Published new overseas job order to Live Job Board (/jobs)');
            setShowCreateModal(false);
            await reloadAdmin();
          }
        }

        async function handleDeleteJob(jobId: string) {
          const res = await fetch(`/api/admin/jobs/${jobId}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            notify(`Deleted job ${jobId}`);
            await reloadAdmin();
          }
        }

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Jobs &amp; Foreign Employer Manpower Demands
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review incoming Foreign Employer job submissions and click{' '}
                  <strong>1-Click Approve &amp; Publish</strong> to push them live to{' '}
                  <code>/jobs</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Job Vacancy</span>
              </button>
            </div>

            <div className="space-y-4">
              {jobs.map((job: any) => {
                const isPending = job.status === 'Pending Approval';
                return (
                  <div
                    key={job.jobId}
                    className={`rounded-2xl bg-white border p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
                      isPending
                        ? 'border-2 border-amber-400 bg-amber-50/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs text-apex-cobalt">
                          {job.jobId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            job.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : isPending
                              ? 'bg-amber-100 text-amber-900 animate-pulse'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          ● {job.status}
                        </span>
                        {job.submittedByEmployer && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-apex-cobalt text-[11px] font-bold">
                            <Sparkles className="w-3 h-3" />
                            Submitted by Foreign Employer
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-xl font-bold text-apex-navy">
                        {job.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-apex-cobalt" />
                          {job.country} {job.city ? `(${job.city})` : ''}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {job.employerCompany}
                        </span>
                        <span>
                          Quota: <strong>{job.headcount} Workers</strong>
                        </span>
                        <span className="text-apex-cobalt font-bold">
                          {job.salaryRange}
                        </span>
                      </div>

                      {job.employerContactPerson && (
                        <div className="text-[11px] text-slate-500">
                          Confidential Employer Contact: {job.employerContactPerson}{' '}
                          ({job.employerEmail} • {job.employerWhatsapp})
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {isPending ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(job, 'Active')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>1-Click Approve &amp; Publish Live</span>
                        </button>
                      ) : (
                        <select
                          value={job.status}
                          onChange={(e) =>
                            handleStatusChange(job, e.target.value)
                          }
                          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                        >
                          <option value="Active">Active (Live on /jobs)</option>
                          <option value="Pending Approval">
                            Pending Approval
                          </option>
                          <option value="Closed">Closed</option>
                        </select>
                      )}

                      {adminData.session.role === 'SUPER_ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job.jobId)}
                          className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                          title="Delete Job"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {showCreateModal && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <form
                  onSubmit={handleCreateJob}
                  className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-serif text-xl font-bold text-apex-navy">
                      Publish New Overseas Job Vacancy
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="p-1 text-slate-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Job Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={newJob.title}
                        onChange={(e) =>
                          setNewJob({ ...newJob, title: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Destination Country *
                      </label>
                      <input
                        type="text"
                        required
                        value={newJob.country}
                        onChange={(e) =>
                          setNewJob({ ...newJob, country: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Category *
                      </label>
                      <select
                        value={newJob.category}
                        onChange={(e) =>
                          setNewJob({ ...newJob, category: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option value="Engineering & Technical">
                          Engineering &amp; Technical
                        </option>
                        <option value="Construction & Civil">
                          Construction &amp; Civil
                        </option>
                        <option value="Healthcare & Caregiving">
                          Healthcare &amp; Caregiving
                        </option>
                        <option value="Hospitality & Culinary">
                          Hospitality &amp; Culinary
                        </option>
                        <option value="Aviation & Logistics">
                          Aviation &amp; Logistics
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Headcount Quota *
                      </label>
                      <input
                        type="number"
                        required
                        value={newJob.headcount}
                        onChange={(e) =>
                          setNewJob({ ...newJob, headcount: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Salary Package *
                      </label>
                      <input
                        type="text"
                        required
                        value={newJob.salaryRange}
                        onChange={(e) =>
                          setNewJob({ ...newJob, salaryRange: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Employer Company *
                      </label>
                      <input
                        type="text"
                        required
                        value={newJob.employerCompany}
                        onChange={(e) =>
                          setNewJob({
                            ...newJob,
                            employerCompany: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={newJob.description}
                      onChange={(e) =>
                        setNewJob({ ...newJob, description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-apex-cobalt text-white text-xs font-bold"
                    >
                      Publish Live to /jobs
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
