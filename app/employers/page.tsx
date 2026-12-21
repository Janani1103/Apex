'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Building2,
  Star,
  ShieldCheck,
  Search,
  FileText,
  X,
  CheckCircle2,
  Send,
  PlusCircle,
  Award,
  MessageCircle,
} from 'lucide-react';
import { useRealtimeData } from '@/components/RealtimeProvider';
import { validateContactPhone } from '@/lib/phoneValidation';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function ForeignEmployersTalentPoolPage() {
  const { data } = useRealtimeData();
  // Already strictly projected by /api/public/bootstrap & /api/public/workers
  // ONLY visibleOnWebsite === true AND availabilityStatus === 'Available'
  const availableWorkers = data?.workers || [];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [countryPref, setCountryPref] = useState('All');
  const [minExp, setMinExp] = useState(0);

  // Detail / Sanitized CV Modal State
  const [cvModalWorker, setCvModalWorker] = useState<any | null>(null);

  // Request Worker Inquiry Modal State
  const [requestWorker, setRequestWorker] = useState<any | null>(null);
  const [reqForm, setReqForm] = useState({
    companyName: '',
    country: 'United Arab Emirates',
    contactPerson: '',
    email: '',
    whatsappNumber: '',
    requiredCount: '1',
    offeredSalary: '',
    notes: '',
    _honeypot: '',
  });
  const [submittingReq, setSubmittingReq] = useState(false);
  const [reqSuccess, setReqSuccess] = useState<any | null>(null);
  const [reqError, setReqError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    availableWorkers.forEach((w: any) => {
      if (w.jobCategory) set.add(w.jobCategory);
    });
    return Array.from(set);
  }, [availableWorkers]);

  const filteredWorkers = useMemo(() => {
    return availableWorkers.filter((w: any) => {
      if (category !== 'All' && w.jobCategory !== category) return false;
      if (
        countryPref !== 'All' &&
        !(w.countryPreference || []).some((c: string) =>
          c.toLowerCase().includes(countryPref.toLowerCase())
        )
      ) {
        return false;
      }
      if (minExp > 0 && Number(w.experienceYears || 0) < minExp) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          w.workerId?.toLowerCase().includes(q) ||
          w.publicDisplayName?.toLowerCase().includes(q) ||
          w.roleTitle?.toLowerCase().includes(q) ||
          w.jobCategory?.toLowerCase().includes(q) ||
          (w.skills || []).some((s: any) => s.name?.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [availableWorkers, category, countryPref, minExp, search]);

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!requestWorker) return;
    setReqError('');

    if (reqForm.companyName.trim().length < 2 || reqForm.country.trim().length < 2 || reqForm.contactPerson.trim().length < 2) {
      setReqError('Company name, country, and contact person are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reqForm.email.trim())) {
      setReqError('Please enter a valid corporate email address.');
      return;
    }
    const phoneCheck = validateContactPhone(reqForm.whatsappNumber);
    if (!phoneCheck.valid) {
      setReqError(phoneCheck.message);
      return;
    }

    setSubmittingReq(true);

    try {
      const res = await fetch('/api/public/employer-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...reqForm,
          workerId: requestWorker.workerId,
          workerName: requestWorker.name || requestWorker.publicDisplayName,
          workerCategory: requestWorker.jobCategory,
          turnstileToken,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReqError(json.error || 'Could not submit inquiry.');
      } else {
        setReqSuccess(json);
      }
    } catch {
      setReqError('Network error submitting request.');
    } finally {
      setSubmittingReq(false);
    }
  }

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Employer Portal Photorealistic Header */}
        <div className="rounded-[28px] bg-slate-950 text-white p-8 sm:p-10 mb-8 relative overflow-hidden">
          <img
            src="/images/feature-airport.jpg"
            alt="Global Workforce Hub"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5" />
                Portal 02 • Foreign Employer Talent Acquisition
              </span>
              <h1 className="text-3xl sm:text-5xl font-normal tracking-tight mt-3">
                Live Verified Sri Lankan Talent Pool
              </h1>
              <p className="text-sm text-white/80 mt-2 leading-relaxed">
                Every candidate below has been trade-tested and verified by Apex World recruitment officers. Whenever an admin toggles a candidate’s visibility or availability in our CRM, this portal updates in real time.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/employers/post-job"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-slate-950 font-semibold text-xs hover:bg-slate-100 transition-all shadow-md"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Bulk Manpower Demand</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Instant Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-4">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Search Skill, Role or Worker ID
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. AW-2026-001, 6G Welder, HVAC, PLC, JLPT..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Manpower Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Trade Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Country Preference
              </label>
              <select
                value={countryPref}
                onChange={(e) => setCountryPref(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value="All">Any Destination Preference</option>
                <option value="UAE">UAE</option>
                <option value="Qatar">Qatar</option>
                <option value="Romania">Romania / Europe</option>
                <option value="Japan">Japan</option>
                <option value="Saudi Arabia">Saudi Arabia</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Min Experience
              </label>
              <select
                value={minExp}
                onChange={(e) => setMinExp(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value={0}>Any Experience</option>
                <option value={3}>3+ Years</option>
                <option value={5}>5+ Years</option>
                <option value={7}>7+ Years</option>
              </select>
            </div>
          </div>
        </div>

        {/* Verified Worker Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkers.map((worker: any) => (
            <div
              key={worker.workerId}
              className="rounded-2xl bg-white border border-slate-200 hover:border-apex-cobalt p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={worker.photoUrl}
                      alt={worker.publicDisplayName}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-apex-blue/50"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-bold text-apex-cobalt">
                          {worker.workerId}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                          ● Available
                        </span>
                      </div>
                      <h2 className="font-serif text-lg font-bold text-apex-navy mt-0.5">
                        {worker.publicDisplayName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Age {worker.age} •{' '}
                        <strong className="text-apex-navy">
                          {worker.experienceYears} Years Verified Exp
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Agency Verified Star Rating */}
                  <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-right shrink-0">
                    <div className="flex items-center gap-1 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{Number(worker.overallRating).toFixed(1)} / 5.0</span>
                    </div>
                    <span className="block text-[9px] font-mono uppercase text-amber-700">
                      Agency Verified
                    </span>
                  </div>
                </div>

                {/* Role & Summary */}
                <div className="mt-4">
                  <div className="text-sm font-bold text-apex-navy">
                    {worker.roleTitle}
                  </div>
                  <div className="text-xs text-apex-cobalt font-medium">
                    {worker.jobCategory}
                  </div>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {worker.summary}
                  </p>
                </div>

                {/* Skill Proficiency Matrix (CRITICAL FEATURE) */}
                <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                    <span>SKILL PROFICIENCY MATRIX</span>
                    <span>TRADE TESTED</span>
                  </div>

                  {[
                    {
                      label: 'Technical Expertise',
                      val: worker.skillMatrix?.technicalExpertise || 94,
                    },
                    {
                      label: 'English Communication',
                      val: worker.skillMatrix?.englishCommunication || 88,
                    },
                    {
                      label: 'Physical Fitness / Readiness',
                      val: worker.skillMatrix?.workReadiness || 96,
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                        <span>{item.label}</span>
                        <span className="font-mono text-apex-navy">
                          {item.val}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          style={{ width: `${item.val}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-apex-cobalt to-apex-blue"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Specific Trade Skills Badges */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {(worker.skills || []).map((sk: any, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md bg-blue-50 text-apex-cobalt text-[11px] font-semibold"
                    >
                      {sk.name} ({sk.score}%)
                    </span>
                  ))}
                </div>

                {/* Preferred Destinations */}
                <div className="mt-3 text-[11px] text-slate-500">
                  <strong>Preferred Destinations:</strong>{' '}
                  {(worker.countryPreference || []).join(' • ')}
                </div>
              </div>

              {/* Action Buttons: Sanitized CV Preview + Request Worker */}
              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCvModalWorker(worker)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-300 hover:border-apex-navy text-apex-navy text-xs font-semibold transition-all"
                >
                  <FileText className="w-3.5 h-3.5 text-apex-cobalt" />
                  <span>CV Dossier</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRequestWorker(worker);
                    setReqSuccess(null);
                    setReqError('');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold transition-all shadow-sm"
                >
                  <Send className="w-3.5 h-3.5 text-apex-blue" />
                  <span>Request Worker</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          MODAL 1: PRIVACY-SAFE SANITIZED CV PREVIEW DOSSIER
         ===================================================================== */}
      {cvModalWorker && (
        <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-4">
                <img
                  src={cvModalWorker.photoUrl}
                  alt={cvModalWorker.publicDisplayName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-apex-blue"
                />
                <div>
                  <span className="text-xs font-mono font-bold text-apex-cobalt">
                    SANITIZED CANDIDATE DOSSIER • {cvModalWorker.workerId}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-apex-navy">
                    {cvModalWorker.publicDisplayName}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {cvModalWorker.roleTitle} • {cvModalWorker.experienceYears} Years Experience
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCvModalWorker(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-apex-navy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 leading-relaxed">
              <strong className="text-apex-navy block mb-1">
                Executive Screening Summary:
              </strong>
              {cvModalWorker.summary}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-mono uppercase text-slate-500 font-bold mb-2">
                  VERIFIED CERTIFICATIONS
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(cvModalWorker.certifications || []).map(
                    (c: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-apex-cobalt shrink-0" />
                        <span>{c}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-mono uppercase text-slate-500 font-bold mb-2">
                  LANGUAGES &amp; READINESS
                </div>
                <p className="text-xs text-slate-700">
                  <strong>Languages:</strong>{' '}
                  {(cvModalWorker.languages || []).join(', ')}
                </p>
                <p className="text-xs text-slate-700 mt-1.5">
                  <strong>Age:</strong> {cvModalWorker.age} Years
                </p>
                <p className="text-xs text-emerald-700 font-semibold mt-1.5">
                  ✓ Direct personal contact masked per SLBFE privacy policy
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setCvModalWorker(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  const w = cvModalWorker;
                  setCvModalWorker(null);
                  setRequestWorker(w);
                  setReqSuccess(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold"
              >
                Request Interview with {cvModalWorker.workerId}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: REQUEST WORKER EMPLOYER INQUIRY MODAL
         ===================================================================== */}
      {requestWorker && (
        <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 mb-5">
              <div>
                <span className="text-[11px] font-mono uppercase text-apex-cobalt font-bold">
                  FOREIGN EMPLOYER REQUISITION
                </span>
                <h3 className="font-serif text-xl font-bold text-apex-navy">
                  Request Candidate: {requestWorker.publicDisplayName} (
                  {requestWorker.workerId})
                </h3>
                <p className="text-xs text-slate-500">
                  {requestWorker.roleTitle} • ★{' '}
                  {Number(requestWorker.overallRating).toFixed(1)} Verified
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestWorker(null)}
                className="p-1 text-slate-400 hover:text-apex-navy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reqSuccess ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="text-xs font-mono font-bold text-emerald-700">
                  REQUISITION ID: {reqSuccess.request?.requestId}
                </div>
                <h4 className="font-serif text-xl font-bold text-apex-navy">
                  Worker Request Received by Apex World Corporate Desk
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our International Employer Relations Director has been notified via Email &amp; WhatsApp and will send you the full unmasked dossier and Zoom interview schedule for{' '}
                  <strong>{requestWorker.workerId}</strong>.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  {reqSuccess.officeWhatsAppLink && (
                    <a
                      href={reqSuccess.officeWhatsAppLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Connect via WhatsApp Now</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setRequestWorker(null)}
                    className="py-3 px-4 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="portal-form space-y-4">
                {reqError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                    {reqError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqForm.companyName}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, companyName: e.target.value })
                      }
                      placeholder="e.g. Al-Futtaim Engineering LLC"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Country *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqForm.country}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, country: e.target.value })
                      }
                      placeholder="e.g. UAE / Romania / Qatar"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Contact Person &amp; Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqForm.contactPerson}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, contactPerson: e.target.value })
                      }
                      placeholder="e.g. Hassan Al-Mazrouei (HR Director)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Corporate Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={reqForm.email}
                      onChange={(e) =>
                        setReqForm({ ...reqForm, email: e.target.value })
                      }
                      placeholder="hr@company.com"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      WhatsApp / Direct Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={reqForm.whatsappNumber}
                      onChange={(e) =>
                        setReqForm({
                          ...reqForm,
                          whatsappNumber: e.target.value,
                        })
                      }
                      placeholder="+971 50 123 4567 or 077 123 4567"
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${
                        reqForm.whatsappNumber.trim()
                          ? validateContactPhone(reqForm.whatsappNumber).valid
                            ? 'border-emerald-400'
                            : 'border-amber-400'
                          : 'border-slate-300'
                      }`}
                    />
                    {reqForm.whatsappNumber.trim() && (
                      <p
                        className={`mt-1 text-[11px] font-medium ${
                          validateContactPhone(reqForm.whatsappNumber).valid
                            ? 'text-emerald-600'
                            : 'text-amber-700'
                        }`}
                      >
                        {validateContactPhone(reqForm.whatsappNumber).message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-apex-navy mb-1">
                      Similar Headcount Needed
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={reqForm.requiredCount}
                      onChange={(e) =>
                        setReqForm({
                          ...reqForm,
                          requiredCount: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Offered Salary / Interview Notes
                  </label>
                  <textarea
                    rows={3}
                    value={reqForm.notes}
                    onChange={(e) =>
                      setReqForm({ ...reqForm, notes: e.target.value })
                    }
                    placeholder="Specify proposed monthly salary package, accommodation benefits, and preferred Zoom interview date..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <TurnstileWidget onVerify={setTurnstileToken} />

                <button
                  type="submit"
                  disabled={submittingReq}
                  className="w-full py-3 px-5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-md transition-all"
                >
                  {submittingReq
                    ? 'Dispatching Requisition...'
                    : `Submit Official Request for ${requestWorker.workerId}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
