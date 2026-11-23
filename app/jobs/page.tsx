'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  MapPin,
  Search,
  Filter,
  CheckCircle2,
  ArrowRight,
  Building2,
  Clock,
  DollarSign,
  Users,
  Sparkles,
} from 'lucide-react';
import { useRealtimeData } from '@/components/RealtimeProvider';

export default function LiveJobBoardPage() {
  const { data } = useRealtimeData();
  const allJobs = data?.jobs || [];

  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('All');
  const [category, setCategory] = useState('All');
  const [minSalary, setMinSalary] = useState(0);

  const countries = useMemo(() => {
    const set = new Set<string>(['All']);
    allJobs.forEach((j: any) => {
      if (j.country) set.add(j.country);
    });
    return Array.from(set);
  }, [allJobs]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    allJobs.forEach((j: any) => {
      if (j.category) set.add(j.category);
    });
    return Array.from(set);
  }, [allJobs]);

  const filteredJobs = useMemo(() => {
    return allJobs.filter((job: any) => {
      if (country !== 'All' && job.country !== country) return false;
      if (category !== 'All' && job.category !== category) return false;
      if (minSalary > 0 && Number(job.salaryMax || 1000) < minSalary) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          job.title?.toLowerCase().includes(q) ||
          job.country?.toLowerCase().includes(q) ||
          job.category?.toLowerCase().includes(q) ||
          job.description?.toLowerCase().includes(q) ||
          job.employerCompany?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [allJobs, country, category, minSalary, search]);

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Photorealistic Header Banner */}
        <div className="rounded-[28px] bg-slate-950 text-white p-8 sm:p-10 mb-8 relative overflow-hidden border border-slate-800">
          <img
            src="/images/hero-aviation.jpg"
            alt="International Career Corridors"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Live SLBFE-Approved Overseas Job Board
              </span>
              <h1 className="text-3xl sm:text-5xl font-normal tracking-tight mt-3">
                Verified Overseas Career Vacancies
              </h1>
              <p className="text-sm text-white/80 mt-2 leading-relaxed">
                Every job vacancy listed below is actively recruiting and synchronized in real time with our Colombo Admin CRM. Click <strong>Apply for This Job</strong> on any position to submit your CV directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/apply"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-slate-950 font-semibold text-xs hover:bg-slate-100 transition-all"
              >
                <span>General Online Application</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/placed-candidates"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
              >
                <span>View Placed Candidates</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Real-Time Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-4">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Search Keyword / Job Title
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. HVAC, Welder, Caregiver, Chef, Dubai..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-apex-cobalt"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Destination Country
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Destination Countries' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Job Sector / Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Career Sectors' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-slate-500 font-bold mb-1">
                Min Salary (USD/EUR)
              </label>
              <select
                value={minSalary}
                onChange={(e) => setMinSalary(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:border-apex-cobalt"
              >
                <option value={0}>Any Salary Package</option>
                <option value={900}>$900+ / Month</option>
                <option value={1200}>$1,200+ / Month</option>
                <option value={1400}>$1,400+ / Month</option>
              </select>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-apex-cobalt" />
              Showing <strong>{filteredJobs.length}</strong> active verified overseas job orders
            </span>
            {(search || country !== 'All' || category !== 'All' || minSalary > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCountry('All');
                  setCategory('All');
                  setMinSalary(0);
                }}
                className="text-apex-cobalt font-semibold hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Job Cards Grid */}
        <div className="space-y-5">
          {filteredJobs.map((job: any) => (
            <div
              key={job.jobId}
              className="rounded-2xl bg-white border border-slate-200 hover:border-apex-cobalt p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-apex-navy text-white text-xs font-bold flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-apex-blue" />
                      {job.country} {job.city ? `(${job.city})` : ''}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-apex-cobalt text-xs font-semibold">
                      {job.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-mono">
                      REF: {job.jobId}
                    </span>
                    {job.urgent && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        Immediate Departure Quota
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-2xl font-bold text-apex-navy">
                    {job.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Building2 className="w-4 h-4 text-apex-cobalt" />
                      Employer: <strong>{job.employerCompany}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Users className="w-4 h-4 text-emerald-600" />
                      Required Quota: <strong>{job.headcount} Vacancies</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="w-4 h-4 text-slate-400" />
                      Contract: <strong>{job.contractDuration}</strong>
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed pt-1">
                    {job.description}
                  </p>

                  {/* Requirements & Benefits */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                      <div className="text-[11px] font-mono uppercase text-slate-500 font-bold mb-2">
                        CANDIDATE REQUIREMENTS
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {(job.requirements || []).map((req: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-apex-cobalt mt-1.5 shrink-0" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/70">
                      <div className="text-[11px] font-mono uppercase text-emerald-800 font-bold mb-2">
                        INCLUDED BENEFITS &amp; PERKS
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(job.benefits || []).map((ben: string, i: number) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 text-xs font-medium"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            {ben}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Salary & Apply Column */}
                <div className="lg:w-64 shrink-0 rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                      VERIFIED SALARY PACKAGE
                    </div>
                    <div className="text-lg font-bold text-apex-cobalt mt-1 flex items-center gap-1">
                      <DollarSign className="w-4 h-4 shrink-0" />
                      <span>{job.salaryRange}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Includes SLBFE contract registration &amp; embassy visa guidance.
                    </p>
                  </div>

                  <Link
                    href={`/apply?jobId=${encodeURIComponent(
                      job.jobId
                    )}&jobTitle=${encodeURIComponent(
                      job.title
                    )}&category=${encodeURIComponent(
                      job.category
                    )}&country=${encodeURIComponent(job.country)}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold transition-all shadow-sm"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Apply for This Job</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
