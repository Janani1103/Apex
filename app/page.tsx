'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  Star,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Quote,
  Plane,
  Search,
} from 'lucide-react';
import AviationScrollytellingHero from '@/components/AviationScrollytellingHero';
import { useRealtimeData } from '@/components/RealtimeProvider';

export default function HomePage() {
  const { data } = useRealtimeData();

  const jobs = (data?.jobs || []).slice(0, 2);
  const placed = (data?.placedCandidates || []).slice(0, 3);
  const workers = data?.workers || [];

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    workers.forEach((w: any) => {
      const cat = w.jobCategory || w.roleTitle || 'Skilled Trades';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [workers]);

  return (
    <div className="bg-white">
      {/* 1. Photorealistic Aviation & World Map Scrollytelling Experience */}
      <AviationScrollytellingHero />

      {/* 2. Featured Overseas Jobs (2 Vacancies + Big View More CTA) */}
      <section className="py-16 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                LIVE OVERSEAS JOB BOARD
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium tracking-tight text-apex-navy mt-1">
                Featured Overseas Vacancies
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job: any) => (
              <div
                key={job.jobId}
                className="rounded-[24px] bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 sm:p-7 shadow-sm hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200/80 text-apex-navy text-xs font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-apex-cobalt" />
                      {job.country} {job.city ? `• ${job.city}` : ''}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold">
                      {job.headcount} Positions
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-apex-navy tracking-tight">
                    {job.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-apex-cobalt font-semibold mt-1">
                    {job.employerCompany} • {job.category}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-slate-400 block font-bold">
                      Monthly Salary
                    </span>
                    <strong className="text-base text-apex-cobalt font-bold">
                      {job.salaryRange}
                    </strong>
                  </div>
                  <Link
                    href={`/apply?jobId=${encodeURIComponent(
                      job.jobId
                    )}&jobTitle=${encodeURIComponent(
                      job.title
                    )}&category=${encodeURIComponent(
                      job.category
                    )}&country=${encodeURIComponent(job.country)}`}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-apex-cobalt to-apex-blue hover:from-apex-navy hover:to-apex-cobalt text-white text-sm font-bold transition-all shadow-md"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-apex-navy via-apex-cobalt to-apex-blue hover:opacity-95 text-white text-base sm:text-lg font-bold transition-all shadow-luxury hover:scale-[1.02]"
            >
              <span>View More Overseas Jobs ({data?.jobs?.length || 0})</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Already Applied? Status Tracking Section */}
      <section className="py-10 bg-gradient-to-r from-apex-navy to-apex-cobalt">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Already Applied Through Us?
                </h3>
                <p className="text-sm text-white/80">
                  Track your application & visa status instantly
                </p>
              </div>
            </div>
            <Link
              href="/help"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-apex-navy text-sm font-bold transition-all shadow-lg"
            >
              <span>Track Your Status</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Previously Placed Candidates / Success Stories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                VERIFIED OVERSEAS DEPLOYMENTS
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-apex-navy mt-1.5">
                Previously Placed Candidates
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Authentic testimonials from Sri Lankan professionals deployed overseas through Apex World.
              </p>
            </div>
            <Link
              href="/placed-candidates"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-slate-300 hover:border-apex-navy text-apex-navy text-sm font-semibold transition-all"
            >
              <span>View All Placed Stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {placed.map((person: any) => (
              <div
                key={person.workerId}
                className="rounded-[24px] bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 shadow-sm hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold">
                      <Plane className="w-3.5 h-3.5 text-emerald-600" />
                      {person.deployedCountry}
                    </span>
                    <Quote className="w-4 h-4 text-sky-400" />
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{person.testimonial}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3.5">
                  <img
                    src={person.photoUrl}
                    alt={person.name}
                    className="w-12 h-12 rounded-xl object-cover border border-sky-200"
                  />
                  <div>
                    <div className="font-bold text-sm sm:text-base text-apex-navy">
                      {person.name}
                    </div>
                    <div className="text-xs text-apex-cobalt font-semibold">
                      {person.roleTitle}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {person.deployedCompany} • {person.salarySecured}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Live Talent Pool Summary by Trade (No individual profiles exposed) */}
      <section className="py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                LIVE TALENT POOL SUMMARY
              </span>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-apex-navy mt-1">
                Ready-to-Deploy Sri Lankan Workforce
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Live headcount of SLBFE-verified candidates across key trades. Access full profiles through our Hire Talent gateway.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categoryCounts.map(([category, count]) => (
              <Link
                key={category}
                href="/employers"
                className="group relative rounded-2xl bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 shadow-sm hover:shadow-luxury hover:-translate-y-1 transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-apex-navy via-apex-cobalt to-apex-blue opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Ready
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-apex-cobalt group-hover:translate-x-0.5 transition-all" />
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-extrabold text-apex-cobalt tracking-tight">
                    {count}
                  </div>
                  <div className="text-sm sm:text-base font-bold text-apex-navy mt-1.5">
                    {category}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
