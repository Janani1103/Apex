'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  ArrowLeft,
  Send,
  ShieldCheck,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { validateContactPhone } from '@/lib/phoneValidation';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function EmployerPostJobPage() {
  const [form, setForm] = useState({
    title: '',
    country: 'United Arab Emirates',
    city: 'Dubai',
    category: 'Engineering & Technical',
    headcount: '15',
    salaryRange: '$1,200 – $1,500 / Month (Tax-Free)',
    currency: 'USD',
    contractDuration: '2 Years (Renewable)',
    description: '',
    requirements:
      'Minimum 3+ years practical experience\nValid passport & clean police record\nGood English communication',
    benefits:
      'Free Accommodation, Medical Insurance, Joining & Return Air Ticket, Food Allowance',
    employerCompany: '',
    employerContactPerson: '',
    employerEmail: '',
    employerWhatsapp: '',
    _honeypot: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Please enter a valid job title (at least 3 characters).');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please enter a job description of at least 10 characters.');
      return;
    }
    if (form.employerCompany.trim().length < 2 || form.employerContactPerson.trim().length < 2) {
      setError('Employer company name and authorized contact person are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.employerEmail.trim())) {
      setError('Please enter a valid corporate email address.');
      return;
    }
    const phoneCheck = validateContactPhone(form.employerWhatsapp);
    if (!phoneCheck.valid) {
      setError(phoneCheck.message);
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/public/post-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Validation failed.');
      } else {
        setResult(json);
      }
    } catch {
      setError('Network error submitting manpower demand.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/employers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-apex-cobalt hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Verified Sri Lankan Talent Pool</span>
          </Link>
        </div>

        {result ? (
          <div className="rounded-3xl bg-white border-2 border-emerald-300 p-8 sm:p-10 shadow-xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-mono font-bold">
              JOB DEMAND ID: {result.job?.jobId} • STATUS: PENDING CRM APPROVAL
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
              Manpower Demand Submitted to Apex World Corporate Desk
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              Thank you, <strong>{result.job?.employerContactPerson}</strong>. Your vacancy for{' '}
              <strong>
                {result.job?.headcount}x {result.job?.title}
              </strong>{' '}
              has been saved to our Admin CRM with status{' '}
              <code>Pending Approval</code>. Once our director clicks{' '}
              <strong>Approve &amp; Publish</strong> in the CRM, it will appear live on our Job Seekers portal immediately.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {result.officeWhatsAppLink && (
                <a
                  href={result.officeWhatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message Corporate Desk on WhatsApp</span>
                </a>
              )}
              <Link
                href="/employers"
                className="px-5 py-3 rounded-xl border border-slate-300 text-apex-navy text-xs font-semibold"
              >
                Return to Talent Pool
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="portal-form rounded-3xl bg-white border border-slate-200 p-6 sm:p-9 shadow-sm space-y-6"
          >
            <div className="border-b border-slate-200 pb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-apex-cobalt font-bold">
                <Building2 className="w-3.5 h-3.5" />
                FOREIGN EMPLOYER MANPOWER REQUISITION
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy mt-1">
                Post a Job / Submit Overseas Manpower Demand
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Submit your company’s open vacancies. Upon 1-click verification by our Admin CRM, your job order publishes in real time to thousands of Sri Lankan job seekers.
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Job Title / Position *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Senior Industrial HVAC Technicians"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Industry Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="Engineering & Technical">Engineering &amp; Technical</option>
                  <option value="Construction & Civil">Construction &amp; Civil</option>
                  <option value="Healthcare & Caregiving">Healthcare &amp; Caregiving</option>
                  <option value="Hospitality & Culinary">Hospitality &amp; Culinary</option>
                  <option value="Aviation & Logistics">Aviation &amp; Logistics</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Destination Country *
                </label>
                <input
                  type="text"
                  required
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  placeholder="e.g. United Arab Emirates / Romania"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  City / Project Location
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Dubai / Bucharest / Doha"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Required Headcount (Workers Needed) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={2000}
                  value={form.headcount}
                  onChange={(e) =>
                    setForm({ ...form, headcount: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Monthly Salary Package *
                </label>
                <input
                  type="text"
                  required
                  value={form.salaryRange}
                  onChange={(e) =>
                    setForm({ ...form, salaryRange: e.target.value })
                  }
                  placeholder="e.g. $1,200 – $1,500 / Month + Overtime"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Job Description &amp; Scope of Work *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe project scope, daily duties, and working hours..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Required Skills (One per line)
                </label>
                <textarea
                  rows={3}
                  value={form.requirements}
                  onChange={(e) =>
                    setForm({ ...form, requirements: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-apex-navy mb-1">
                  Accommodation &amp; Benefits (Comma separated)
                </label>
                <textarea
                  rows={3}
                  value={form.benefits}
                  onChange={(e) =>
                    setForm({ ...form, benefits: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Employer Company Details */}
            <div className="pt-4 border-t border-slate-200">
              <div className="text-xs font-mono uppercase text-apex-cobalt font-bold mb-3">
                EMPLOYER CORPORATE CONTACT (KEPT CONFIDENTIAL IN CRM)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Employer Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.employerCompany}
                    onChange={(e) =>
                      setForm({ ...form, employerCompany: e.target.value })
                    }
                    placeholder="e.g. Gulf Cooling & Facilities LLC"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Authorized Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.employerContactPerson}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        employerContactPerson: e.target.value,
                      })
                    }
                    placeholder="e.g. Eng. Khalid Al-Mansoor"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Corporate Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.employerEmail}
                    onChange={(e) =>
                      setForm({ ...form, employerEmail: e.target.value })
                    }
                    placeholder="recruitment@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-apex-navy mb-1">
                    Direct WhatsApp / Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.employerWhatsapp}
                    onChange={(e) =>
                      setForm({ ...form, employerWhatsapp: e.target.value })
                    }
                    placeholder="+971 50 123 4567 or 077 123 4567"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                      form.employerWhatsapp.trim()
                        ? validateContactPhone(form.employerWhatsapp).valid
                          ? 'border-emerald-400'
                          : 'border-amber-400'
                        : 'border-slate-300'
                    }`}
                  />
                  {form.employerWhatsapp.trim() && (
                    <p
                      className={`mt-1 text-[11px] font-medium ${
                        validateContactPhone(form.employerWhatsapp).valid
                          ? 'text-emerald-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {validateContactPhone(form.employerWhatsapp).message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <TurnstileWidget onVerify={setTurnstileToken} />

            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Confidential contact info is never exposed publicly
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold shadow-lg transition-all"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Submitting Manpower Demand...'
                    : 'Submit Vacancy for CRM Approval'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
