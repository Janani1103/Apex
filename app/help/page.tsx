'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  HelpCircle,
  FileCheck2,
  MessageCircle,
  CheckCircle2,
  Phone,
  MapPin,
  Clock,
  Send,
  AlertCircle,
} from 'lucide-react';
import { useRealtimeData } from '@/components/RealtimeProvider';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function HelpAndStatusPage() {
  const { data } = useRealtimeData();
  const settings = data?.settings;
  const whatsappNumber = settings?.whatsappNumber || '+94 76 943 3869';

  const [refId, setRefId] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [passportNo, setPassportNo] = useState('');
  const [statusError, setStatusError] = useState('');

  const trimmedRef = refId.trim().toUpperCase();
  const trimmedName = applicantName.trim();
  const trimmedPassport = passportNo.trim().toUpperCase();

  const statusWhatsAppUrl = buildWhatsAppLink(
    whatsappNumber,
    `Hello Apex World Recruitment Officer! I would like to check my Application / Visa Status.\n• Application Ref: ${
      trimmedRef || 'N/A'
    }\n• Full Name: ${trimmedName || 'N/A'}\n• Passport Number: ${
      trimmedPassport || 'N/A'
    }`
  );

  function handleStatusCheck(e: React.FormEvent) {
    e.preventDefault();
    setStatusError('');

    if (!trimmedRef) {
      setStatusError('Application Reference / Worker ID is required (e.g. APP-2026-501 or AW-2026-001).');
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z0-9\-]{5,24}$/.test(trimmedRef)) {
      setStatusError(
        'Please enter a valid Application Reference or Worker ID containing letters and numbers (e.g. APP-2026-501 or AW-2026-001).'
      );
      return;
    }
    if (trimmedName.length < 2 || !/^[A-Za-z\s.'-]{2,80}$/.test(trimmedName)) {
      setStatusError('Please enter your valid full name (letters only, at least 2 characters).');
      return;
    }
    if (trimmedPassport && !/^[A-Z0-9]{6,12}$/.test(trimmedPassport)) {
      setStatusError('Passport Number must be 6 to 12 letters/numbers (e.g. N1234567).');
      return;
    }

    window.open(statusWhatsAppUrl, '_blank', 'noopener,noreferrer');
  }

  const checklist = [
    'Original Sri Lankan Passport with minimum 18 months validity',
    '8 Passport-size color photographs (white & blue background as per embassy)',
    'NVQ / CGTTI / SLITHM / Technical Trade Certificates & Service Letters',
    'Police Clearance Certificate (for Romania, Europe, Japan & Qatar visas)',
    'GAMCA Approved Medical Fitness Report (assisted by Apex World desk)',
    'SLBFE Pre-Departure Training & Bureau Registration Certificate',
  ];

  const faqs = [
    {
      q: 'How do I verify that a job vacancy at Apex World is SLBFE approved?',
      a: 'Every overseas job order published on our Live Job Board goes through SLBFE job order registration and consular attestation. You can inspect our official license details at our Colombo headquarters or verify via our recruitment officers.',
    },
    {
      q: 'How fast will a recruitment officer contact me after applying online?',
      a: 'The moment you submit your online application on /apply, our Admin CRM dispatches an instant email and WhatsApp alert to our recruitment officers (+94 76 943 3869). Shortlisted candidates are contacted within 24 working hours.',
    },
    {
      q: 'What is the Skill Proficiency Matrix shown to Foreign Employers?',
      a: 'During your interview and trade test, our technical officers evaluate your Technical Expertise, English Communication, Physical Work Readiness, and Safety Compliance on a 0–100% scale along with a 5-star verified rating so foreign employers can select you faster.',
    },
    {
      q: 'Is my personal WhatsApp number exposed on the public website?',
      a: 'Never. Our platform strictly protects your privacy by keeping your personal phone number, passport copy, and internal visa notes completely hidden from all public pages. Foreign employers must submit an official Worker Request through Apex World.',
    },
  ];

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Hero */}
        <div className="rounded-3xl bg-apex-navy text-white p-8 sm:p-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-radar-grid opacity-30 pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-apex-blue/20 text-apex-blue text-xs font-mono uppercase">
              <HelpCircle className="w-3.5 h-3.5" />
              Candidate Assistance &amp; Visa Status Center
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal mt-3">
              Help Desk, Documentation Checklist &amp; Status Inquiry
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Check your application or visa processing status directly via WhatsApp, review mandatory overseas travel documentation, and verify our SLBFE compliance credentials.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Direct WhatsApp Status Inquiry Card (5 cols) */}
          <div className="lg:col-span-5">
            <div className="portal-form rounded-2xl bg-white border-2 border-emerald-400 p-6 shadow-lg space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-700 font-bold">
                    INSTANT WHATSAPP INQUIRY
                  </span>
                  <h2 className="font-serif text-xl font-bold text-apex-navy">
                    Check Application &amp; Visa Status
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your reference details below to launch a pre-filled status inquiry directly to our officer desk at{' '}
                <strong>{whatsappNumber}</strong>:
              </p>

              <form onSubmit={handleStatusCheck} noValidate className="space-y-3">
                {statusError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{statusError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Application Reference / Worker ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={refId}
                    onChange={(e) => {
                      setRefId(e.target.value);
                      if (statusError) setStatusError('');
                    }}
                    placeholder="e.g. APP-2026-501 or AW-2026-001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => {
                      setApplicantName(e.target.value);
                      if (statusError) setStatusError('');
                    }}
                    placeholder="e.g. Kasun Dissanayake"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Passport Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={passportNo}
                    onChange={(e) => {
                      setPassportNo(e.target.value);
                      if (statusError) setStatusError('');
                    }}
                    placeholder="e.g. N1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Check Application Status via WhatsApp</span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Hotline / WhatsApp: {whatsappNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-apex-cobalt" />
                  <span>
                    {settings?.officeAddress ||
                      'No. 412, Galle Road, Colombo 03, Sri Lanka'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {settings?.workingHours || 'Mon – Sat: 8:30 AM – 5:30 PM'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Documentation Checklist & FAQs (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Mandatory Overseas Documentation Checklist */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-apex-cobalt font-bold mb-2">
                <FileCheck2 className="w-4 h-4" />
                <span>PRE-DEPARTURE DOCUMENT CHECKLIST</span>
              </div>
              <h3 className="font-serif text-xl font-bold text-apex-navy mb-4">
                Required Documents for Overseas Visa Processing
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {checklist.map((item, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-apex-cobalt font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>FREQUENTLY ASKED QUESTIONS</span>
              </div>
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                    <h4 className="font-bold text-sm text-apex-navy">{faq.q}</h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
