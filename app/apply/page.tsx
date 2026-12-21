'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Plane,
  Upload,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  FileText,
  UserCheck,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { useRealtimeData } from '@/components/RealtimeProvider';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { validateSriLankanPhone } from '@/lib/phoneValidation';
import TurnstileWidget from '@/components/TurnstileWidget';

function ApplyFormContent() {
  const searchParams = useSearchParams();
  const { data, refreshData } = useRealtimeData();
  const officeWhatsApp = data?.settings?.whatsappNumber || '+94 76 943 3869';

  const [form, setForm] = useState({
    fullName: '',
    age: '28',
    whatsappNumber: '+94 7',
    email: '',
    jobCategory: 'Engineering & Technical',
    jobId: '',
    jobTitle: '',
    skills: '',
    experienceYears: '4',
    preferredCountry: 'United Arab Emirates',
    passportStatus: 'Valid Passport',
    medicalStatus: 'GAMCA / Fit',
    cvUrl: '',
    photoUrl: '',
    coverNote: '',
    _honeypot: '',
  });

  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [cvFileName, setCvFileName] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<any | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');

  useEffect(() => {
    const jId = searchParams.get('jobId') || '';
    const jTitle = searchParams.get('jobTitle') || '';
    const cat = searchParams.get('category') || '';
    const ctry = searchParams.get('country') || '';

    setForm((prev) => ({
      ...prev,
      jobId: jId || prev.jobId,
      jobTitle: jTitle || prev.jobTitle,
      jobCategory: cat || prev.jobCategory,
      preferredCountry: ctry || prev.preferredCountry,
    }));
  }, [searchParams]);

  async function handleFileUpload(file: File, type: 'cv' | 'photo') {
    setError('');
    if (type === 'cv') setUploadingCv(true);
    else setUploadingPhoto(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('purpose', type === 'photo' ? 'public-photo' : 'private-doc');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'File upload failed.');
      } else {
        if (type === 'cv') {
          setForm((prev) => ({ ...prev, cvUrl: json.url }));
          setCvFileName(file.name);
        } else {
          setForm((prev) => ({ ...prev, photoUrl: json.url }));
          setPhotoFileName(file.name);
        }
      }
    } catch {
      setError('Error uploading file. Please verify format (PDF/JPG/PNG under 5MB).');
    } finally {
      if (type === 'cv') setUploadingCv(false);
      else setUploadingPhoto(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name as shown in your passport.');
      return;
    }
    const ageNum = Number(form.age);
    if (!Number.isInteger(ageNum) || ageNum < 18 || ageNum > 62) {
      setError('Applicant age must be between 18 and 62 years.');
      return;
    }
    const phoneCheck = validateSriLankanPhone(form.whatsappNumber);
    if (!phoneCheck.valid) {
      setError(phoneCheck.message);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address for application confirmation.');
      return;
    }
    const skillList = form.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length === 0) {
      setError('Please enter at least one key trade skill (comma separated).');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/public/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstileToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Submission failed. Please check all required fields.');
      } else {
        setSubmittedResult(json);
        await refreshData();
      }
    } catch {
      setError('Network error submitting application.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-emerald-300 p-8 sm:p-10 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold">
          APPLICATION REFERENCE: {submittedResult.application?.applicationId}
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy leading-snug">
          &ldquo;Thank you for applying with Apex World Foreign Employment Agencies (Pvt) Ltd. Our recruitment officer will contact you as soon as possible.&rdquo;
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          An automated HTML confirmation email has been dispatched to{' '}
          <strong>{submittedResult.application?.email}</strong>, and our Colombo Recruitment Desk has been notified immediately.
        </p>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5">
          <div>
            <strong>Candidate Name:</strong> {submittedResult.application?.fullName}
          </div>
          <div>
            <strong>Applied Sector:</strong> {submittedResult.application?.jobCategory}{' '}
            {submittedResult.application?.jobTitle
              ? `(${submittedResult.application.jobTitle})`
              : ''}
          </div>
          <div>
            <strong>Destination Country:</strong>{' '}
            {submittedResult.application?.preferredCountry}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={
              submittedResult.officeWhatsAppLink ||
              buildWhatsAppLink(
                officeWhatsApp,
                `Hello Apex World! I just submitted my online application (Ref: ${submittedResult.application?.applicationId}).`
              )
            }
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Instant WhatsApp Confirmation to Officer</span>
          </a>
          <Link
            href="/jobs"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 text-apex-navy text-xs font-semibold hover:bg-slate-50"
          >
            <span>Return to Job Board</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Form (8 cols) */}
      <div className="lg:col-span-8">
        <form
          onSubmit={handleSubmit}
          className="portal-form rounded-3xl bg-white border border-slate-200 p-6 sm:p-9 shadow-sm space-y-6"
        >
          <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono uppercase text-apex-cobalt font-bold">
                SLBFE COMPLIANT CANDIDATE REGISTRATION
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy mt-1">
                Online Overseas Job Application
              </h2>
            </div>
            {form.jobTitle && (
              <span className="px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-apex-cobalt text-sm font-semibold">
                Applying for: {form.jobTitle} ({form.jobId})
              </span>
            )}
          </div>

          {/* Honeypot anti-spam trap */}
          <input
            type="text"
            name="_honeypot"
            value={form._honeypot}
            onChange={(e) => setForm({ ...form, _honeypot: e.target.value })}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Full Name (As in Passport) *
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Kasun Pradeep Dissanayake"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Age (Years) *
              </label>
              <input
                type="number"
                required
                min={18}
                max={62}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                WhatsApp Number (Sri Lanka 10 Digits) *
              </label>
              <input
                type="tel"
                required
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm({ ...form, whatsappNumber: e.target.value })
                }
                placeholder="077 123 4567 or +94 77 123 4567"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none ${
                  form.whatsappNumber.trim()
                    ? validateSriLankanPhone(form.whatsappNumber).valid
                      ? 'border-emerald-400 focus:border-emerald-600'
                      : 'border-amber-400 focus:border-amber-600'
                    : 'border-slate-300 focus:border-apex-cobalt'
                }`}
              />
              {form.whatsappNumber.trim() && (
                <p
                  className={`mt-1 text-[11px] font-medium ${
                    validateSriLankanPhone(form.whatsappNumber).valid
                      ? 'text-emerald-600'
                      : 'text-amber-700'
                  }`}
                >
                  {validateSriLankanPhone(form.whatsappNumber).message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Email Address (For Confirmation) *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Job Category / Sector *
              </label>
              <select
                value={form.jobCategory}
                onChange={(e) =>
                  setForm({ ...form, jobCategory: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value="Engineering & Technical">Engineering &amp; Technical</option>
                <option value="Construction & Civil">Construction &amp; Civil</option>
                <option value="Healthcare & Caregiving">Healthcare &amp; Caregiving</option>
                <option value="Hospitality & Culinary">Hospitality &amp; Culinary</option>
                <option value="Aviation & Logistics">Aviation &amp; Logistics</option>
                <option value="Manufacturing & Factory">Manufacturing &amp; Factory</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Preferred Destination Country *
              </label>
              <select
                value={form.preferredCountry}
                onChange={(e) =>
                  setForm({ ...form, preferredCountry: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value="United Arab Emirates">United Arab Emirates (Dubai / Abu Dhabi)</option>
                <option value="Qatar">Qatar (Doha)</option>
                <option value="Romania">Romania (EU Work Permit)</option>
                <option value="Japan">Japan (SSW Visa)</option>
                <option value="Saudi Arabia">Saudi Arabia</option>
                <option value="Kuwait">Kuwait</option>
                <option value="Maldives">Maldives</option>
                <option value="Poland">Poland / Europe</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Years of Relevant Experience *
              </label>
              <input
                type="number"
                required
                min={0}
                max={40}
                value={form.experienceYears}
                onChange={(e) =>
                  setForm({ ...form, experienceYears: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Key Trade Skills (Comma Separated) *
              </label>
              <input
                type="text"
                required
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="e.g. Chiller Maintenance, 6G TIG Welding, JLPT N4..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                Passport Status *
              </label>
              <select
                value={form.passportStatus}
                onChange={(e) =>
                  setForm({ ...form, passportStatus: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value="Valid Passport">Valid Passport (1+ Year Validity)</option>
                <option value="In Process">Passport Renewal / Application In Process</option>
                <option value="Not Available">Not Available Yet</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-apex-navy mb-1">
                GAMCA / Medical Status *
              </label>
              <select
                value={form.medicalStatus}
                onChange={(e) =>
                  setForm({ ...form, medicalStatus: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value="GAMCA / Fit">GAMCA / Medical Fit Certified</option>
                <option value="Pending">Medical Pending</option>
                <option value="Not Taken">Not Taken Yet</option>
              </select>
            </div>
          </div>

          {/* Secure File Uploads (CV PDF + Passport Size Photo) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
              <div className="flex items-center gap-2 text-xs font-bold text-apex-navy mb-1">
                <FileText className="w-4 h-4 text-apex-cobalt" />
                <span>Upload CV / Resume (PDF or Image, max 5MB)</span>
              </div>
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'cv');
                }}
                className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-apex-navy file:text-white hover:file:bg-apex-cobalt"
              />
              {uploadingCv && (
                <p className="text-[11px] text-apex-cobalt mt-1">
                  Validating &amp; uploading CV...
                </p>
              )}
              {cvFileName && (
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  ✓ Attached: {cvFileName}
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
              <div className="flex items-center gap-2 text-xs font-bold text-apex-navy mb-1">
                <Upload className="w-4 h-4 text-apex-cobalt" />
                <span>Passport Photo (JPG / PNG / WEBP, max 5MB)</span>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'photo');
                }}
                className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-apex-navy file:text-white hover:file:bg-apex-cobalt"
              />
              {uploadingPhoto && (
                <p className="text-[11px] text-apex-cobalt mt-1">
                  Validating &amp; uploading photo...
                </p>
              )}
              {photoFileName && (
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  ✓ Attached: {photoFileName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-apex-navy mb-1">
              Additional Qualifications / Trade Certificates (Optional)
            </label>
            <textarea
              rows={3}
              value={form.coverNote}
              onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
              placeholder="Mention NVQ levels, CGTTI / SLITHM diplomas, GCC driving licenses, or previous overseas experience..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
            />
          </div>

          <TurnstileWidget onVerify={setTurnstileToken} />

          <button
            type="submit"
            disabled={submitting || uploadingCv || uploadingPhoto}
            className="w-full py-3.5 px-6 rounded-xl bg-apex-cobalt hover:bg-apex-navy disabled:opacity-50 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Plane className="w-4 h-4" />
            <span>
              {submitting
                ? 'Encrypting & Submitting Application...'
                : 'Submit Official Application to Apex World CRM'}
            </span>
          </button>
        </form>
      </div>

      {/* Right Trust Sidebar (4 cols) */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-2xl bg-apex-navy text-white p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center">
              <img
                src="/logo.jpg"
                alt="Apex Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-bold text-sm">Instant CRM Routing</div>
              <div className="text-xs text-apex-blue">
                Direct Officer Notification
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            When you submit this form, your application is immediately stored in our Master CRM and triggers an automated email and WhatsApp alert to our recruitment officers at{' '}
            <strong className="text-white">{officeWhatsApp}</strong>.
          </p>

          <div className="space-y-2.5 pt-2 border-t border-white/10 text-sm">
            <div className="flex items-center gap-2 text-emerald-300">
              <UserCheck className="w-4 h-4 shrink-0" />
              <span>1-Click Officer Screening &amp; Shortlisting</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Strict Data Privacy &amp; Encrypted Uploads</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-apex-cobalt hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Live Overseas Job Board</span>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="p-12 text-center text-sm text-slate-500">
              Loading application form...
            </div>
          }
        >
          <ApplyFormContent />
        </Suspense>
      </div>
    </div>
  );
}
