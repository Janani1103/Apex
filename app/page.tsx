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
} from 'lucide-react';
import AviationScrollytellingHero from '@/components/AviationScrollytellingHero';
import { useRealtimeData } from '@/components/RealtimeProvider';

export default function HomePage() {
  const { data } = useRealtimeData();

  const jobs = (data?.jobs || []).slice(0, 4);
  const workers = (data?.workers || []).slice(0, 3);
  const placed = (data?.placedCandidates || []).slice(0, 3);

  return (
    <div className="bg-white">
      {/* 1. Photorealistic Aviation & World Map Scrollytelling Experience */}
      <AviationScrollytellingHero />

      {/* 2. Featured Active Overseas Job Vacancies (Uniform Cohesive Brand Highlights) */}
      <section className="py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                PORTAL 01 • LIVE OVERSEAS JOB BOARD
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-apex-navy mt-1.5">
                Featured Active Overseas Vacancies
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Published live from our Admin CRM. All positions carry verified employment contracts.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-sm font-semibold transition-all shrink-0 shadow-sm"
            >
              <span>View All Open Vacancies</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job: any) => (
              <div
                key={job.jobId}
                className="rounded-[24px] bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 sm:p-7 shadow-sm hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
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

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(job.benefits || []).slice(0, 3).map((b: string, i: number) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-bold">
                      Monthly Salary Package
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
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Top-Rated Verified Sri Lankan Talent Pool */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                PORTAL 02 • FOR FOREIGN EMPLOYERS
              </span>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-apex-navy mt-1.5">
                Verified Sri Lankan Talent Pool
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Pre-screened candidates with Agency Verified Star Ratings and Skill Proficiency Matrices.
              </p>
            </div>
            <Link
              href="/employers"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-sm font-semibold transition-all shrink-0 shadow-sm"
            >
              <span>Browse Full Talent Pool ({data?.workers?.length || 0})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {workers.map((worker: any) => (
              <div
                key={worker.workerId}
                className="rounded-[24px] bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 shadow-sm hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={worker.photoUrl}
                        alt={worker.publicDisplayName}
                        className="w-14 h-14 rounded-2xl object-cover border border-sky-200"
                      />
                      <div>
                        <span className="text-xs font-mono text-apex-cobalt font-bold">
                          {worker.workerId}
                        </span>
                        <h3 className="font-bold text-base sm:text-lg text-apex-navy">
                          {worker.publicDisplayName}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Age {worker.age} • {worker.experienceYears} Yrs Exp
                        </p>
                      </div>
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{Number(worker.overallRating).toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="text-sm font-bold text-apex-navy">
                      {worker.roleTitle}
                    </div>
                    <div className="text-xs text-apex-cobalt font-semibold mt-0.5">
                      {worker.jobCategory}
                    </div>
                  </div>

                  {/* Skill Proficiency Matrix */}
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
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
                        label: 'Physical Work Readiness',
                        val: worker.skillMatrix?.workReadiness || 96,
                      },
                    ].map((bar) => (
                      <div key={bar.label}>
                        <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                          <span>{bar.label}</span>
                          <span className="font-bold text-apex-navy">
                            {bar.val}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{ width: `${bar.val}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-apex-navy via-apex-cobalt to-apex-blue"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Available Now
                  </span>
                  <Link
                    href={`/employers?highlight=${encodeURIComponent(worker.workerId)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-semibold transition-all shadow-sm"
                  >
                    <span>Request Worker</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Previously Placed Candidates / Success Stories */}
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
    </div>
  );
}
