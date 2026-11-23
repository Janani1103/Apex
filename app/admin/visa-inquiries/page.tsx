'use client';

import React, { useState } from 'react';
import {
  Plus,
  Search,
  KeyRound,
  MessageCircle,
  X,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import AdminShell from '@/components/AdminShell';
import AdminClientPortalModal from '@/components/AdminClientPortalModal';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function AdminVisaInquiriesPage() {
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [portalModalRecord, setPortalModalRecord] = useState<any | null>(null);

  const [newInquiry, setNewInquiry] = useState({
    fullName: '',
    email: '',
    whatsappNumber: '+94 77 ',
    passportNumber: '',
    targetCountry: 'Romania (European Union)',
    visaCategory: 'EU Work Permit & D-Type Visa',
    missingDocuments: 'Travel Insurance Policy',
    staffNotes: '',
  });

  return (
    <AdminShell>
      {({ adminData, reloadAdmin, notify }) => {
        const inquiries = (adminData.visaInquiries || []).filter((v: any) => {
          if (!search.trim()) return true;
          const q = search.toLowerCase();
          return (
            v.inquiryId?.toLowerCase().includes(q) ||
            v.fullName?.toLowerCase().includes(q) ||
            v.targetCountry?.toLowerCase().includes(q) ||
            v.clientCode?.toLowerCase().includes(q)
          );
        });

        async function handleCreateInquiry(e: React.FormEvent) {
          e.preventDefault();
          const res = await fetch('/api/admin/visa-inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newInquiry),
          });
          if (res.ok) {
            notify('Registered new General Visa Inquiry in CRM');
            setShowCreateModal(false);
            await reloadAdmin();
          }
        }

        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  General Visa Inquiries &amp; Client Tracking Provisioning
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage general visa applicants, update their 7-stage embassy timeline, and generate Client Portal logins (<code>/portal</code>).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Register Visa Applicant</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Inquiry ID, Client Code, Name or Country..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Visa Inquiries Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono uppercase text-slate-500">
                    <th className="py-3.5 px-4">Applicant / ID</th>
                    <th className="py-3.5 px-4">Target Country &amp; Visa</th>
                    <th className="py-3.5 px-4">Visa Stage</th>
                    <th className="py-3.5 px-4">Documents</th>
                    <th className="py-3.5 px-4">Client Portal Login</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {inquiries.map((item: any) => (
                    <tr key={item.inquiryId} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-apex-cobalt text-[11px]">
                          {item.inquiryId}
                        </div>
                        <div className="font-bold text-apex-navy">
                          {item.fullName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Passport: {item.passportNumber || 'Pending'} • {item.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {item.targetCountry}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.visaCategory}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            item.visaStatus === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.visaStatus === 'Submitted to Embassy'
                              ? 'bg-blue-100 text-apex-cobalt'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.visaStatus}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {(item.missingDocuments || []).length === 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <FileCheck2 className="w-3.5 h-3.5" />
                            All Docs Complete
                          </span>
                        ) : (
                          <span className="text-amber-700 font-semibold">
                            {item.missingDocuments.length} Missing Doc(s)
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {item.clientCode ? (
                          <div>
                            <span className="font-mono font-bold text-apex-navy">
                              {item.clientCode}
                            </span>
                            <div className="text-[10px] text-slate-500">
                              {item.clientAccessSuspended ? 'Suspended' : 'Active Portal'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Not Provisioned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPortalModalRecord(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold transition-all"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-apex-blue" />
                            <span>
                              {item.clientCode
                                ? 'Manage Portal & Timeline'
                                : 'Generate Client Portal Login'}
                            </span>
                          </button>

                          <a
                            href={buildWhatsAppLink(
                              item.whatsappNumber,
                              `Hello ${item.fullName}, this is Apex World Foreign Employment Agencies regarding your visa inquiry (${item.inquiryId}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Client Portal & Live Timeline Modal */}
            {portalModalRecord && (
              <AdminClientPortalModal
                recordType="VisaInquiry"
                record={portalModalRecord}
                onClose={() => setPortalModalRecord(null)}
                onUpdated={reloadAdmin}
                notify={notify}
              />
            )}

            {/* Create Visa Inquiry Modal */}
            {showCreateModal && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <form
                  onSubmit={handleCreateInquiry}
                  className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-serif text-xl font-bold text-apex-navy">
                      Register General Visa Applicant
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
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newInquiry.fullName}
                        onChange={(e) =>
                          setNewInquiry({ ...newInquiry, fullName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={newInquiry.email}
                        onChange={(e) =>
                          setNewInquiry({ ...newInquiry, email: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        WhatsApp Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={newInquiry.whatsappNumber}
                        onChange={(e) =>
                          setNewInquiry({
                            ...newInquiry,
                            whatsappNumber: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Passport Number
                      </label>
                      <input
                        type="text"
                        value={newInquiry.passportNumber}
                        onChange={(e) =>
                          setNewInquiry({
                            ...newInquiry,
                            passportNumber: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Target Country *
                      </label>
                      <input
                        type="text"
                        required
                        value={newInquiry.targetCountry}
                        onChange={(e) =>
                          setNewInquiry({
                            ...newInquiry,
                            targetCountry: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-apex-navy mb-1">
                        Visa Category *
                      </label>
                      <input
                        type="text"
                        required
                        value={newInquiry.visaCategory}
                        onChange={(e) =>
                          setNewInquiry({
                            ...newInquiry,
                            visaCategory: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Missing Documents (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={newInquiry.missingDocuments}
                      onChange={(e) =>
                        setNewInquiry({
                          ...newInquiry,
                          missingDocuments: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Internal Staff Notes (Never shown on /portal)
                    </label>
                    <textarea
                      rows={2}
                      value={newInquiry.staffNotes}
                      onChange={(e) =>
                        setNewInquiry({
                          ...newInquiry,
                          staffNotes: e.target.value,
                        })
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
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-apex-cobalt text-white text-xs font-bold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Register Applicant</span>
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
