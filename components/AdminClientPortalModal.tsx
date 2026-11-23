'use client';

import React, { useState } from 'react';
import {
  KeyRound,
  MessageCircle,
  Mail,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  X,
  RefreshCw,
  Save,
  Copy,
} from 'lucide-react';
import {
  DEFAULT_TRACKING_STAGES,
  type TrackingTimelineItem,
  type TimelineStageStatus,
} from '@/lib/trackingTimeline';

interface AdminClientPortalModalProps {
  recordType: 'Worker' | 'VisaInquiry';
  record: any;
  onClose: () => void;
  onUpdated: () => Promise<void>;
  notify: (msg: string) => void;
}

export default function AdminClientPortalModal({
  recordType,
  record,
  onClose,
  onUpdated,
  notify,
}: AdminClientPortalModalProps) {
  const recordId = recordType === 'Worker' ? record.workerId : record.inquiryId;
  const displayName = record.name || record.fullName;

  const initialTimeline: TrackingTimelineItem[] =
    Array.isArray(record.trackingTimeline) && record.trackingTimeline.length > 0
      ? record.trackingTimeline
      : DEFAULT_TRACKING_STAGES.map((stage, idx) => ({
          stage,
          status: idx === 0 ? 'Completed' : idx === 1 ? 'In Progress' : 'Pending',
          updatedAt: new Date().toISOString(),
          publicNote: idx === 0 ? 'Application registered in Apex World CRM.' : '',
          updatedBy: 'Apex Officer',
        }));

  const [timeline, setTimeline] = useState<TrackingTimelineItem[]>(initialTimeline);
  const [receivedDocsText, setReceivedDocsText] = useState(
    (record.receivedDocuments || ['Valid Sri Lankan Passport']).join(', ')
  );
  const [missingDocsText, setMissingDocsText] = useState(
    (record.missingDocuments || []).join(', ')
  );
  const [visaStatus, setVisaStatus] = useState(record.visaStatus || 'In Progress');
  const [notifyClient, setNotifyClient] = useState(true);

  const [provisioning, setProvisioning] = useState(false);
  const [savingTimeline, setSavingTimeline] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState<{
    clientCode: string;
    tempPassword: string;
    email: string;
    whatsappLink: string;
  } | null>(null);
  const [clientAlertLink, setClientAlertLink] = useState('');
  const [isSuspended, setIsSuspended] = useState(
    Boolean(record.clientAccessSuspended)
  );
  const [currentClientCode, setCurrentClientCode] = useState(
    record.clientCode || ''
  );

  async function handleProvision(
    action: 'GENERATE_LOGIN' | 'RESET_PASSWORD',
    sendEmail = false
  ) {
    setProvisioning(true);
    try {
      const res = await fetch('/api/admin/client-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          recordType,
          recordId,
          sendEmail,
        }),
      });
      const json = await res.json();
      if (res.ok && json.credentials) {
        setCurrentClientCode(json.credentials.clientCode);
        setIsSuspended(false);
        setGeneratedCreds({
          clientCode: json.credentials.clientCode,
          tempPassword: json.credentials.tempPassword,
          email: json.credentials.email,
          whatsappLink: json.whatsappLink,
        });
        notify(
          action === 'RESET_PASSWORD'
            ? `Password reset for ${json.credentials.clientCode}`
            : `Generated Client Portal login: ${json.credentials.clientCode}`
        );
        onUpdated();
      }
    } finally {
      setProvisioning(false);
    }
  }

  async function handleToggleSuspend() {
    const nextSuspend = !isSuspended;
    setIsSuspended(nextSuspend);
    const res = await fetch('/api/admin/client-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'TOGGLE_SUSPEND',
        recordType,
        recordId,
        suspend: nextSuspend,
      }),
    });
    if (res.ok) {
      notify(
        nextSuspend
          ? `Suspended Client Portal access for ${recordId}`
          : `Restored Client Portal access for ${recordId}`
      );
      onUpdated();
    }
  }

  async function handleSaveTimeline(e: React.FormEvent) {
    e.preventDefault();
    setSavingTimeline(true);
    try {
      const receivedDocuments = receivedDocsText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      const missingDocuments = missingDocsText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/client-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_TIMELINE',
          recordType,
          recordId,
          trackingTimeline: timeline,
          receivedDocuments,
          missingDocuments,
          visaStatus,
          notifyClient,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        if (json.clientAlertLink) {
          setClientAlertLink(json.clientAlertLink);
        }
        notify(`Saved live tracking timeline for ${recordId} (Synced to /portal)`);
        await onUpdated();
      }
    } finally {
      setSavingTimeline(false);
    }
  }

  function updateStage(
    index: number,
    field: 'status' | 'publicNote',
    value: string
  ) {
    setTimeline((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? {
              ...item,
              [field]: value,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-mono uppercase text-apex-cobalt font-bold">
              PORTAL 4 • CLIENT TRACKING CREDENTIALS &amp; LIVE TIMELINE
            </span>
            <h2 className="font-serif text-2xl font-bold text-apex-navy mt-0.5">
              {displayName} ({recordId})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              WhatsApp: {record.whatsappNumber} •{' '}
              {record.targetCountry || (record.countryPreference || []).join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-apex-navy hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Admin-Provisioned Client Portal Login Controls */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono uppercase text-slate-500 font-bold">
                CLIENT PORTAL ACCESS STATUS
              </div>
              <div className="flex items-center gap-2 mt-1">
                {currentClientCode ? (
                  <>
                    <span className="px-3 py-1 rounded-lg bg-apex-navy text-white font-mono text-xs font-bold">
                      {currentClientCode}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        isSuspended
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isSuspended ? 'Access Suspended' : 'Active Client Access'}
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-amber-700">
                    Not provisioned yet — click Generate Client Portal Login
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!currentClientCode ? (
                <button
                  type="button"
                  disabled={provisioning}
                  onClick={() => handleProvision('GENERATE_LOGIN', true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-sm transition-all"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {provisioning
                      ? 'Generating...'
                      : 'Generate Client Portal Login'}
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={provisioning}
                    onClick={() => handleProvision('RESET_PASSWORD', true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-apex-navy text-apex-navy text-xs font-bold transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSuspend}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      isSuspended
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                    }`}
                  >
                    {isSuspended ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Restore Access</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Suspend Access</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Newly Generated Temporary Credentials Box */}
          {generatedCreds && (
            <div className="rounded-xl bg-emerald-50 border-2 border-emerald-300 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    Temporary Credentials Ready (Client will be prompted to change password on first login)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `Portal: /portal/login | Client ID: ${generatedCreds.clientCode} | Temp Password: ${generatedCreds.tempPassword}`
                    );
                    notify('Copied credentials to clipboard');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-bold"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-white p-3 rounded-lg border border-emerald-200">
                <div>
                  <span className="text-slate-400 block text-[10px]">CLIENT ID</span>
                  <strong className="font-mono text-apex-navy">
                    {generatedCreds.clientCode}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">TEMP PASSWORD</span>
                  <strong className="font-mono text-emerald-700">
                    {generatedCreds.tempPassword}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">LOGIN EMAIL</span>
                  <strong className="text-slate-700 truncate block">
                    {generatedCreds.email}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={generatedCreds.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Login Credentials via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleProvision('RESET_PASSWORD', true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold"
                >
                  <Mail className="w-4 h-4 text-apex-cobalt" />
                  <span>Email Credentials Dispatched</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Live 7-Stage Tracking Timeline & Document Checklist Editor */}
        <form onSubmit={handleSaveTimeline} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-apex-navy">
                Live Visa &amp; Processing Timeline (Public Client View)
              </h3>
              <p className="text-xs text-slate-500">
                Only <strong>Public Notes</strong> and Document Checklist items below are shown to the client on <code>/portal/dashboard</code>. Internal staff remarks remain strictly private.
              </p>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 font-bold mb-1">
                Overall Visa Status
              </label>
              <select
                value={visaStatus}
                onChange={(e) => setVisaStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Submitted to Embassy">Submitted to Embassy</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* 7-Stage Rows */}
          <div className="space-y-2.5">
            {timeline.map((step, idx) => (
              <div
                key={step.stage}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-4">
                  <div className="text-[10px] font-mono text-slate-400 font-bold">
                    STAGE 0{idx + 1}
                  </div>
                  <div className="text-xs font-bold text-apex-navy">
                    {step.stage}
                  </div>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={step.status}
                    onChange={(e) =>
                      updateStage(
                        idx,
                        'status',
                        e.target.value as TimelineStageStatus
                      )
                    }
                    className={`w-full px-3 py-2 rounded-lg border text-xs font-bold ${
                      step.status === 'Completed'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : step.status === 'In Progress'
                        ? 'bg-blue-50 border-blue-300 text-apex-cobalt'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={step.publicNote}
                    onChange={(e) =>
                      updateStage(idx, 'publicNote', e.target.value)
                    }
                    placeholder="Public note visible to client (e.g. Submitted to Embassy on Nov 21)..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Document Checklist Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1">
                Received &amp; Verified Documents (Comma separated)
              </label>
              <textarea
                rows={2}
                value={receivedDocsText}
                onChange={(e) => setReceivedDocsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-800 mb-1">
                Missing / Pending Documents Alert (Comma separated)
              </label>
              <textarea
                rows={2}
                value={missingDocsText}
                onChange={(e) => setMissingDocsText(e.target.value)}
                placeholder="Leave blank if all documents are received..."
                className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyClient}
                onChange={(e) => setNotifyClient(e.target.checked)}
                className="w-4 h-4"
              />
              <span>Trigger automated Email &amp; WhatsApp status alert to client</span>
            </label>

            <div className="flex items-center gap-2.5">
              {clientAlertLink && (
                <a
                  href={clientAlertLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send WhatsApp Update</span>
                </a>
              )}
              <button
                type="submit"
                disabled={savingTimeline}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold shadow-md transition-all"
              >
                <Save className="w-4 h-4" />
                <span>
                  {savingTimeline ? 'Saving...' : 'Save & Broadcast Live Update'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
