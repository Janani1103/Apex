'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Award,
  FileCheck2,
  PlaneTakeoff,
  ArrowUpRight,
  Star,
  CheckCircle2,
} from 'lucide-react';

/**
 * Matches 00:12 - 00:16 of the Nauta reference video:
 * Clean editorial blueprint grid cards + Unified Talent & Deployment Layer
 * with interactive vertical tabs on the left and a live telemetry preview card on the right.
 */
export default function UnifiedTalentBlueprint() {
  const [activeTab, setActiveTab] = useState(0);

  const layers = [
    {
      code: 'LAYER 01',
      title: 'Trade Testing & Skill Proficiency Matrix',
      subtitle: 'Every worker is practical-tested and scored across 4 core dimensions.',
      sku: 'VERIFICATION REF: AW-SKILL-95',
      origin: 'Colombo Technical Center',
      destination: 'Dubai / Bucharest / Osaka',
      metrics: [
        { label: 'Technical Trade Expertise', score: 96 },
        { label: 'English / Workplace Communication', score: 89 },
        { label: 'Physical Fitness & Work Readiness', score: 97 },
        { label: 'International HSE Safety Compliance', score: 95 },
      ],
      statusBadge: '4.9 ★ Agency Verified Rating',
    },
    {
      code: 'LAYER 02',
      title: 'SLBFE & Embassy Visa Compliance Pipeline',
      subtitle: 'End-to-end document authentication, GAMCA medicals, and work permit tracking.',
      sku: 'LICENCE REF: SLBFE-3831',
      origin: 'Ministry & Embassy Consular Desk',
      destination: 'Direct Employer Sponsorship',
      metrics: [
        { label: 'Passport & Police Clearance Verification', score: 100 },
        { label: 'GAMCA Approved Medical Fitness', score: 99 },
        { label: 'Embassy Visa Stamping Efficiency', score: 98 },
        { label: 'SLBFE Final Bureau Registration', score: 100 },
      ],
      statusBadge: '99.4% Visa Approval Rate',
    },
    {
      code: 'LAYER 03',
      title: 'Real-Time CRM to Public Portal Synchronization',
      subtitle: 'Instant visibility updates from our Officer Portal reflect on the Employer Portal in real time.',
      sku: 'LIVE PORTAL: INSTANT UPDATES',
      origin: 'Apex Officer Portal',
      destination: 'Global Employer Portal',
      metrics: [
        { label: 'Strict Privacy Protection (Zero Leaks)', score: 100 },
        { label: 'Instant Availability Updates', score: 100 },
        { label: '1-Click Job Demand Approval', score: 99 },
        { label: 'Automated Email & WhatsApp Alerts', score: 100 },
      ],
      statusBadge: 'Instant Real-Time Updates',
    },
    {
      code: 'LAYER 04',
      title: 'Pre-Departure Briefing & Airside Dispatch',
      subtitle: 'Cultural orientation, employment contract signing, and airport departure coordination.',
      sku: 'DEPARTURE HUB: CMB AIRPORT',
      origin: 'Bandaranaike Int’l Airport (CMB)',
      destination: '18+ Partner Countries Worldwide',
      metrics: [
        { label: 'Bilateral Contract Transparency', score: 100 },
        { label: 'Pre-Departure Orientation Completion', score: 98 },
        { label: 'On-Time Flight Boarding & Arrival', score: 99 },
        { label: 'Post-Arrival Welfare Monitoring', score: 97 },
      ],
      statusBadge: '4,850+ Successful Deployments',
    },
  ];

  const current = layers[activeTab];

  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Blueprint Editorial Header (Matches 00:12 of video) */}
        <div className="border border-blue-200/90 rounded-2xl p-6 sm:p-10 bg-[#F8FAFF] bg-blueprint-grid mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8">
              <span className="text-xs font-mono uppercase tracking-widest text-apex-cobalt font-bold">
                ● ARCHITECTURAL RECRUITMENT OPERATING SYSTEM
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-apex-navy mt-2 leading-snug">
                Apex World structures trade testing, SLBFE legal clearance, medicals, and employer demands into a single real-time talent deployment layer.
              </h2>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/employers"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-apex-cobalt hover:bg-apex-navy text-white text-xs font-bold transition-all shadow-sm"
              >
                <span>Inspect Verified Talent Pool</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 4 Blueprint Pillar Columns (Matches 00:13 4-column blueprint strip) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-blue-200/80">
            {[
              {
                icon: Award,
                num: '01',
                title: 'Certified Trade Screening',
                desc: 'NVQ, CGTTI & SLITHM practical evaluations before listing in the public talent pool.',
              },
              {
                icon: ShieldCheck,
                num: '02',
                title: 'Zero-Leak Data Privacy',
                desc: 'Strict privacy controls keep candidate phone numbers and personal records confidential.',
              },
              {
                icon: FileCheck2,
                num: '03',
                title: 'Accelerated Visa Pipeline',
                desc: 'Dedicated embassy & consular documentation officers for Gulf, EU, and Japan visas.',
              },
              {
                icon: PlaneTakeoff,
                num: '04',
                title: 'Rapid Career Deployment',
                desc: 'Rapid mobilization within 14–30 days of visa issuance with airport reception.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white/90 border border-blue-200/80 rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-apex-cobalt mb-2">
                    <span>MODULE // {item.num}</span>
                    <Icon className="w-4 h-4 text-apex-blue" />
                  </div>
                  <h3 className="font-bold text-sm text-apex-navy">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Unified Talent Layer Inspector (Matches 00:14 - 00:16 of video) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Vertical Tabs (5 cols) */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-widest text-apex-cobalt font-bold mb-2">
              UNIFIED TALENT &amp; DEPLOYMENT LAYER
            </div>
            {layers.map((layer, idx) => {
              const active = activeTab === idx;
              return (
                <button
                  key={layer.code}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    active
                      ? 'bg-apex-navy text-white border-apex-navy shadow-lg'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={active ? 'text-apex-blue' : 'text-slate-400'}>
                      {layer.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] ${
                        active
                          ? 'bg-apex-blue/20 text-apex-blue'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {layer.statusBadge}
                    </span>
                  </div>
                  <div className="font-bold text-sm mt-1">{layer.title}</div>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {layer.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Animated Telemetry Inspection Card (7 cols — Matches the SKU/Origin/Destination card at 00:15) */}
          <div className="lg:col-span-7">
            <motion.div
              key={current.code}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-[#0B2559] text-white p-6 sm:p-8 border border-apex-blue/40 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-radar-grid opacity-30 pointer-events-none" />

              <div className="relative z-10 bg-white text-apex-navy rounded-xl p-5 sm:p-6 shadow-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-[11px] font-mono text-apex-cobalt font-bold">
                      {current.sku}
                    </div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-apex-navy mt-0.5">
                      {current.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                    {current.statusBadge}
                  </span>
                </div>

                {/* Progress Bars Breakdown */}
                <div className="py-5 space-y-3.5">
                  {current.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-apex-cobalt" />
                          {m.label}
                        </span>
                        <span className="font-mono font-bold text-apex-navy">
                          {m.score}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${m.score}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-full bg-gradient-to-r from-apex-cobalt to-apex-blue"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Origin -> Destination Telemetry Footer (Just like 00:15 in video) */}
                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      ORIGIN AUTHORITY
                    </span>
                    <strong className="text-apex-navy">{current.origin}</strong>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      DEPLOYMENT TARGET
                    </span>
                    <strong className="text-apex-cobalt">{current.destination}</strong>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
