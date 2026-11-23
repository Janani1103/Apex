'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Plane,
  Quote,
  Star,
  ShieldCheck,
  Calendar,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';
import { useRealtimeData } from '@/components/RealtimeProvider';

export default function PlacedCandidatesPage() {
  const { data } = useRealtimeData();
  const placed = data?.placedCandidates || [];
  const [privacyMasked, setPrivacyMasked] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('All');

  const filtered = placed.filter((p: any) => {
    if (selectedCountry === 'All') return true;
    return (p.deployedCountry || '')
      .toLowerCase()
      .includes(selectedCountry.toLowerCase());
  });

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="rounded-[28px] bg-slate-950 text-white p-8 sm:p-10 mb-8 relative overflow-hidden">
          <img
            src="/images/pill-wing.jpg"
            alt="Overseas Flights"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                Verified Deployment Showcase
              </span>
              <h1 className="text-3xl sm:text-5xl font-normal tracking-tight mt-3">
                Previously Placed Candidates &amp; Success Stories
              </h1>
              <p className="text-sm text-white/80 mt-2 leading-relaxed">
                Explore real Sri Lankan professionals who applied through{' '}
                <strong>Apex World Foreign Employment Agencies (Pvt) Ltd</strong> and successfully deployed to leading employers across Dubai, Japan, Romania, and Qatar.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => setPrivacyMasked(!privacyMasked)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold text-white transition-all"
              >
                {privacyMasked ? (
                  <>
                    <Eye className="w-4 h-4 text-apex-blue" />
                    <span>Show Full Candidate Names</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4 text-apex-blue" />
                    <span>Enable Privacy Initials Mode</span>
                  </>
                )}
              </button>

              <Link
                href="/apply"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-apex-blue text-apex-navy font-bold text-xs hover:bg-sky-300 transition-all"
              >
                <span>Start Your Application</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Country Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {['All', 'United Arab Emirates', 'Japan', 'Romania', 'Qatar'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCountry(c)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedCountry === c
                  ? 'bg-apex-navy text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-apex-navy'
              }`}
            >
              {c === 'All' ? 'All Deployed Destinations' : c}
            </button>
          ))}
        </div>

        {/* Placed Candidates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((candidate: any) => (
            <div
              key={candidate.workerId}
              className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                {/* Top Metadata Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    <Plane className="w-3.5 h-3.5 text-emerald-600" />
                    Deployed to {candidate.deployedCountry || 'Overseas Hub'}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    ID: {candidate.workerId}
                  </span>
                </div>

                {/* Candidate Identity & Role */}
                <div className="flex items-center gap-4 mt-5">
                  <img
                    src={candidate.photoUrl}
                    alt={candidate.name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-apex-blue/40"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-xl font-bold text-apex-navy">
                        {privacyMasked ? candidate.publicDisplayName : candidate.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        {Number(candidate.overallRating || 4.9).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-apex-cobalt mt-0.5">
                      {candidate.roleTitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {candidate.deployedCompany || 'Verified Foreign Employer'}
                      </span>
                      {candidate.deploymentDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(candidate.deploymentDate).toLocaleDateString(
                            'en-US',
                            { month: 'short', year: 'numeric' }
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Testimonial Box */}
                <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative">
                  <Quote className="w-6 h-6 text-apex-blue/30 absolute top-3 right-3" />
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed pr-6">
                    &ldquo;
                    {candidate.testimonial ||
                      'Successfully placed overseas with full SLBFE registration and direct employer visa sponsorship through Apex World Foreign Employment Agencies.'}
                    &rdquo;
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  SLBFE Bureau Registered Departure
                </span>
                {candidate.salarySecured && (
                  <span className="px-3 py-1 rounded-lg bg-blue-50 text-apex-cobalt font-bold">
                    Package: {candidate.salarySecured}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
