'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  Star,
  Trash2,
  Award,
  MessageCircle,
  X,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';
import AdminClientPortalModal from '@/components/AdminClientPortalModal';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function AdminWorkersRegistryPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showcaseWorker, setShowcaseWorker] = useState<any | null>(null);
  const [portalWorker, setPortalWorker] = useState<any | null>(null);

  const [newWorker, setNewWorker] = useState({
    name: '',
    jobCategory: 'Engineering & Technical',
    roleTitle: '',
    age: '29',
    experienceYears: '5',
    overallRating: '4.9',
    whatsappNumber: '+94 77 ',
    countryPreference: 'UAE, Qatar, Romania',
    skillsText: 'HVAC Diagnostics:95, BMS Controls:90',
    technicalExpertise: '94',
    englishCommunication: '88',
    workReadiness: '96',
    visaStatus: 'Not Started',
    availabilityStatus: 'Available',
    visibleOnWebsite: true,
    notes: '',
  });

  return (
    <AdminShell>
      {({ adminData, reloadAdmin, mutateAdmin, notify }) => {
        const workers = adminData.workers.filter((w: any) => {
          if (statusFilter !== 'All' && w.availabilityStatus !== statusFilter)
            return false;
          if (search.trim()) {
            const q = search.toLowerCase();
            return (
              w.workerId?.toLowerCase().includes(q) ||
              w.name?.toLowerCase().includes(q) ||
              w.roleTitle?.toLowerCase().includes(q) ||
              w.jobCategory?.toLowerCase().includes(q)
            );
          }
          return true;
        });

        // REAL-TIME LIVE TOGGLE: Visible on Website (Optimistic 0ms UI update!)
        async function handleToggleVisibility(worker: any) {
          const nextVal = !worker.visibleOnWebsite;
          mutateAdmin((prev) => ({
            ...prev,
            workers: prev.workers.map((w) =>
              w.workerId === worker.workerId
                ? { ...w, visibleOnWebsite: nextVal }
                : w
            ),
          }));
          notify(
            `${worker.workerId} public visibility set to ${
              nextVal ? 'VISIBLE' : 'HIDDEN'
            }`
          );
          await fetch(`/api/admin/workers/${worker.workerId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visibleOnWebsite: nextVal }),
          });
          reloadAdmin();
        }

        // REAL-TIME LIVE DROPDOWN: Availability Status (Optimistic 0ms UI update!)
        async function handleAvailabilityChange(worker: any, nextStatus: string) {
          mutateAdmin((prev) => ({
            ...prev,
            workers: prev.workers.map((w) =>
              w.workerId === worker.workerId
                ? { ...w, availabilityStatus: nextStatus }
                : w
            ),
          }));
          notify(
            `${worker.workerId} status changed to ${nextStatus} (Live synced to /employers)`
          );
          await fetch(`/api/admin/workers/${worker.workerId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ availabilityStatus: nextStatus }),
          });
          reloadAdmin();
        }

        // REAL-TIME VISA STATUS UPDATE (Optimistic 0ms UI update!)
        async function handleVisaChange(worker: any, nextVisa: string) {
          mutateAdmin((prev) => ({
            ...prev,
            workers: prev.workers.map((w) =>
              w.workerId === worker.workerId
                ? { ...w, visaStatus: nextVisa }
                : w
            ),
          }));
          notify(`${worker.workerId} visa stage updated to ${nextVisa}`);
          await fetch(`/api/admin/workers/${worker.workerId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visaStatus: nextVisa }),
          });
          reloadAdmin();
        }

        // PLACED CANDIDATE SHOWCASE UPDATE
        async function handleSaveShowcase(e: React.FormEvent) {
          e.preventDefault();
          if (!showcaseWorker) return;
          const res = await fetch(
            `/api/admin/workers/${showcaseWorker.workerId}`,
            {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                availabilityStatus: 'Deployed',
                showInSuccessStories: showcaseWorker.showInSuccessStories,
                deployedCountry: showcaseWorker.deployedCountry,
                deployedCompany: showcaseWorker.deployedCompany,
                salarySecured: showcaseWorker.salarySecured,
                testimonial: showcaseWorker.testimonial,
              }),
            }
          );
          if (res.ok) {
            notify(
              `Updated Placed Candidate Showcase for ${showcaseWorker.workerId} (Live on /placed-candidates)`
            );
            setShowcaseWorker(null);
            await reloadAdmin();
          }
        }

        // CREATE NEW WORKER
        async function handleCreateWorker(e: React.FormEvent) {
          e.preventDefault();
          const parsedSkills = newWorker.skillsText
            .split(',')
            .map((pair) => {
              const [n, s] = pair.split(':');
              return {
                name: (n || '').trim(),
                score: Number(s || 90),
              };
            })
            .filter((x) => x.name);

          const res = await fetch('/api/admin/workers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: newWorker.name,
              jobCategory: newWorker.jobCategory,
              roleTitle: newWorker.roleTitle,
              age: Number(newWorker.age),
              experienceYears: Number(newWorker.experienceYears),
              overallRating: Number(newWorker.overallRating),
              whatsappNumber: newWorker.whatsappNumber,
              countryPreference: newWorker.countryPreference
                .split(',')
                .map((c) => c.trim())
                .filter(Boolean),
              skills: parsedSkills,
              skillMatrix: {
                technicalExpertise: Number(newWorker.technicalExpertise),
                englishCommunication: Number(newWorker.englishCommunication),
                workReadiness: Number(newWorker.workReadiness),
                safetyCompliance: 95,
              },
              visaStatus: newWorker.visaStatus,
              availabilityStatus: newWorker.availabilityStatus,
              visibleOnWebsite: newWorker.visibleOnWebsite,
              notes: newWorker.notes,
            }),
          });

          if (res.ok) {
            notify('Registered new verified worker in Master Registry');
            setShowCreateModal(false);
            await reloadAdmin();
          }
        }

        // DELETE WORKER (SUPER_ADMIN ONLY)
        async function handleDeleteWorker(workerId: string) {
          const res = await fetch(`/api/admin/workers/${workerId}`, {
            method: 'DELETE',
          });
          const json = await res.json();
          if (!res.ok) {
            alert(json.error || 'Delete restricted.');
          } else {
            notify(`Deleted worker ${workerId}`);
            await reloadAdmin();
          }
        }

        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Master Worker Registry &amp; Live Public Toggles
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toggling <strong>Visible on Website</strong> or changing{' '}
                  <strong>Availability Status</strong> immediately updates the public Foreign Employer Portal in real time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add Verified Worker</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Worker ID (AW-2026-001), Name, Role or Sector..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['All', 'Available', 'Requested', 'Selected', 'Deployed'].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        statusFilter === st
                          ? 'bg-apex-navy text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Master Worker Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                    <th className="py-3.5 px-4">Worker / ID</th>
                    <th className="py-3.5 px-4">Category &amp; Rating</th>
                    <th className="py-3.5 px-4">Live Website Visibility</th>
                    <th className="py-3.5 px-4">Availability Status</th>
                    <th className="py-3.5 px-4">Visa Pipeline</th>
                    <th className="py-3.5 px-4">Placed Story</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {workers.map((w: any) => {
                    const isPubliclyShown =
                      w.visibleOnWebsite && w.availabilityStatus === 'Available';
                    return (
                      <tr key={w.workerId} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={w.photoUrl}
                              alt={w.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                            />
                            <div>
                              <div className="font-mono font-bold text-apex-cobalt text-[11px]">
                                {w.workerId}
                              </div>
                              <div className="font-bold text-apex-navy">
                                {w.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {w.roleTitle} • {w.experienceYears} Yrs
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-700">
                            {w.jobCategory}
                          </div>
                          <div className="inline-flex items-center gap-1 text-amber-700 font-bold mt-0.5">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            <span>{Number(w.overallRating).toFixed(1)} ★</span>
                            <span className="text-slate-400 font-normal">
                              (Tech: {w.skillMatrix?.technicalExpertise || 92}%)
                            </span>
                          </div>
                        </td>

                        {/* Instant Live Visibility Toggle */}
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(w)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all ${
                              w.visibleOnWebsite
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-slate-100 text-slate-500 border border-slate-300'
                            }`}
                          >
                            {w.visibleOnWebsite ? (
                              <>
                                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Visible: ON</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>Visible: OFF</span>
                              </>
                            )}
                          </button>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {isPubliclyShown
                              ? '● Live on /employers'
                              : 'Hidden from /employers'}
                          </div>
                        </td>

                        {/* Instant Availability Status Dropdown */}
                        <td className="py-3.5 px-4">
                          <select
                            value={w.availabilityStatus}
                            onChange={(e) =>
                              handleAvailabilityChange(w, e.target.value)
                            }
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold ${
                              w.availabilityStatus === 'Available'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : w.availabilityStatus === 'Deployed'
                                ? 'bg-blue-50 border-blue-300 text-apex-cobalt'
                                : 'bg-amber-50 border-amber-300 text-amber-800'
                            }`}
                          >
                            <option value="Available">Available</option>
                            <option value="Requested">Requested</option>
                            <option value="Selected">Selected</option>
                            <option value="Deployed">Deployed</option>
                          </select>
                        </td>

                        {/* Visa Status Dropdown */}
                        <td className="py-3.5 px-4">
                          <select
                            value={w.visaStatus}
                            onChange={(e) => handleVisaChange(w, e.target.value)}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>

                        {/* Placed Candidate Showcase Modal Trigger */}
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => setShowcaseWorker({ ...w })}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                              w.showInSuccessStories
                                ? 'bg-amber-50 border-amber-300 text-amber-900'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-apex-navy'
                            }`}
                          >
                            <Award className="w-3.5 h-3.5 text-amber-500" />
                            <span>
                              {w.showInSuccessStories
                                ? 'In Showcase'
                                : 'Set Story'}
                            </span>
                          </button>
                        </td>

                        {/* Actions: Client Portal Login + Direct WhatsApp + Delete (RBAC) */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPortalWorker(w)}
                              title="Generate Client Portal Login & Edit Timeline"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-apex-navy hover:bg-apex-cobalt text-white text-[11px] font-bold transition-all"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-apex-blue" />
                              <span>{w.clientCode ? w.clientCode : 'Portal Login'}</span>
                            </button>

                            <a
                              href={buildWhatsAppLink(
                                w.whatsappNumber,
                                `Hello ${w.name} (${w.workerId}), this is Apex World Foreign Employment Agencies regarding your overseas placement.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`WhatsApp: ${w.whatsappNumber}`}
                              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>

                            {adminData.session.role === 'SUPER_ADMIN' && (
                              <button
                                type="button"
                                onClick={() => handleDeleteWorker(w.workerId)}
                                title="Delete Worker (Super Admin)"
                                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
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

            {/* MODAL 1: Placed Candidate Showcase & Testimonial Editor */}
            {showcaseWorker && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveShowcase}
                  className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                        PLACED CANDIDATES SHOWCASE (/placed-candidates)
                      </span>
                      <h3 className="font-serif text-xl font-bold text-apex-navy">
                        {showcaseWorker.name} ({showcaseWorker.workerId})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowcaseWorker(null)}
                      className="p-1 text-slate-400 hover:text-apex-navy"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(showcaseWorker.showInSuccessStories)}
                      onChange={(e) =>
                        setShowcaseWorker({
                          ...showcaseWorker,
                          showInSuccessStories: e.target.checked,
                        })
                      }
                      className="w-4 h-4"
                    />
                    <span>
                      Feature on Public Placed Candidates Page (/placed-candidates)
                    </span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Deployed Country &amp; City
                      </label>
                      <input
                        type="text"
                        value={showcaseWorker.deployedCountry || ''}
                        onChange={(e) =>
                          setShowcaseWorker({
                            ...showcaseWorker,
                            deployedCountry: e.target.value,
                          })
                        }
                        placeholder="e.g. United Arab Emirates (Dubai)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Overseas Employer Company
                      </label>
                      <input
                        type="text"
                        value={showcaseWorker.deployedCompany || ''}
                        onChange={(e) =>
                          setShowcaseWorker({
                            ...showcaseWorker,
                            deployedCompany: e.target.value,
                          })
                        }
                        placeholder="e.g. Emirates Ground Services"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Secured Salary Package
                    </label>
                    <input
                      type="text"
                      value={showcaseWorker.salarySecured || ''}
                      onChange={(e) =>
                        setShowcaseWorker({
                          ...showcaseWorker,
                          salarySecured: e.target.value,
                        })
                      }
                      placeholder="e.g. $1,450 / month + Housing"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Candidate Testimonial / Review
                    </label>
                    <textarea
                      rows={3}
                      value={showcaseWorker.testimonial || ''}
                      onChange={(e) =>
                        setShowcaseWorker({
                          ...showcaseWorker,
                          testimonial: e.target.value,
                        })
                      }
                      placeholder="Enter candidate review about Apex World..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowcaseWorker(null)}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-apex-cobalt text-white text-xs font-bold"
                    >
                      Save &amp; Broadcast Live
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* MODAL 2: Add Verified Worker */}
            {showCreateModal && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <form
                  onSubmit={handleCreateWorker}
                  className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                        MASTER WORKER REGISTRY
                      </span>
                      <h3 className="font-serif text-xl font-bold text-apex-navy">
                        Register New Verified Candidate
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="p-1 text-slate-400 hover:text-apex-navy"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newWorker.name}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, name: e.target.value })
                        }
                        placeholder="e.g. Janaka Silva"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Role / Trade Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={newWorker.roleTitle}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            roleTitle: e.target.value,
                          })
                        }
                        placeholder="e.g. Senior TIG Welder"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Job Category *
                      </label>
                      <select
                        value={newWorker.jobCategory}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            jobCategory: e.target.value,
                          })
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
                        WhatsApp Number (Private in CRM) *
                      </label>
                      <input
                        type="text"
                        required
                        value={newWorker.whatsappNumber}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            whatsappNumber: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Age *
                      </label>
                      <input
                        type="number"
                        required
                        value={newWorker.age}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, age: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Experience (Years) *
                      </label>
                      <input
                        type="number"
                        required
                        value={newWorker.experienceYears}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            experienceYears: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Agency Star Rating (1.0 - 5.0)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min={1}
                        max={5}
                        value={newWorker.overallRating}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            overallRating: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Preferred Countries (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={newWorker.countryPreference}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            countryPreference: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  {/* Skill Proficiency Matrix Inputs */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                      SKILL PROFICIENCY MATRIX SCORES (0 - 100%)
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          Technical (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={newWorker.technicalExpertise}
                          onChange={(e) =>
                            setNewWorker({
                              ...newWorker,
                              technicalExpertise: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          English (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={newWorker.englishCommunication}
                          onChange={(e) =>
                            setNewWorker({
                              ...newWorker,
                              englishCommunication: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          Readiness (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={newWorker.workReadiness}
                          onChange={(e) =>
                            setNewWorker({
                              ...newWorker,
                              workReadiness: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-apex-cobalt text-white text-xs font-bold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Register &amp; Publish to Talent Pool</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
            {/* MODAL 3: Client Portal Login & Live Timeline Modal */}
            {portalWorker && (
              <AdminClientPortalModal
                recordType="Worker"
                record={portalWorker}
                onClose={() => setPortalWorker(null)}
                onUpdated={reloadAdmin}
                notify={notify}
              />
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
