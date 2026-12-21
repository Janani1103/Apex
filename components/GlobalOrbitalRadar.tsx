'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Plane,
  Globe2,
  ArrowUpRight,
  Users,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';

interface OrbitalDestination {
  id: string;
  country: string;
  hub: string;
  angleDeg: number;
  ring: 1 | 2 | 3;
  deployedCount: string;
  topSectors: string;
  salaryAvg: string;
}

const DESTINATIONS: OrbitalDestination[] = [
  {
    id: 'uae',
    country: 'United Arab Emirates',
    hub: 'Dubai & Abu Dhabi',
    angleDeg: 25,
    ring: 1,
    deployedCount: '1,840+ Deployed',
    topSectors: 'HVAC, Facility Mgmt, Hospitality, Aviation',
    salaryAvg: '$1,100 – $1,600 Tax-Free',
  },
  {
    id: 'qatar',
    country: 'Qatar',
    hub: 'Doha & Lusail',
    angleDeg: 145,
    ring: 1,
    deployedCount: '920+ Deployed',
    topSectors: '5-Star Culinary, MEP Engineering, Logistics',
    salaryAvg: '$1,000 – $1,550 + Benefits',
  },
  {
    id: 'romania',
    country: 'Romania (EU)',
    hub: 'Bucharest & Constanța',
    angleDeg: 215,
    ring: 2,
    deployedCount: '640+ Deployed',
    topSectors: '6G Structural Welding, Civil Construction, Manufacturing',
    salaryAvg: '€1,150 – €1,450 Net',
  },
  {
    id: 'japan',
    country: 'Japan',
    hub: 'Osaka, Tokyo & Nagoya',
    angleDeg: 325,
    ring: 2,
    deployedCount: '410+ Deployed',
    topSectors: 'SSW Elderly Caregiving, Food Processing, Automotive',
    salaryAvg: '¥225,000 – ¥260,000 / Mo',
  },
  {
    id: 'ksa',
    country: 'Saudi Arabia',
    hub: 'Riyadh, NEOM & Jeddah',
    angleDeg: 80,
    ring: 2,
    deployedCount: '580+ Deployed',
    topSectors: 'Air Cargo Logistics, Heavy Fleet, Civil Infrastructure',
    salaryAvg: '$950 – $1,400 + Overtime',
  },
  {
    id: 'maldives',
    country: 'Maldives',
    hub: 'Malé Atoll Luxury Resorts',
    angleDeg: 265,
    ring: 1,
    deployedCount: '310+ Deployed',
    topSectors: 'Executive Chefs, F&B Supervisors, Villa Engineering',
    salaryAvg: '$900 – $1,500 + Service Charge',
  },
  {
    id: 'kuwait',
    country: 'Kuwait',
    hub: 'Kuwait City',
    angleDeg: 185,
    ring: 3,
    deployedCount: '290+ Deployed',
    topSectors: 'Oil & Gas Shutdown Technicians, Heavy Drivers',
    salaryAvg: 'KWD 280 – 420 / Mo',
  },
  {
    id: 'poland',
    country: 'Poland & Central EU',
    hub: 'Warsaw & Gdańsk',
    angleDeg: 355,
    ring: 3,
    deployedCount: '190+ Deployed',
    topSectors: 'Industrial PLC Electricians, Shipyard Welders',
    salaryAvg: '€1,200 – €1,550 Net',
  },
];

/**
 * Matches 00:09 - 00:11 of the Nauta reference video:
 * Deep Cobalt/Navy Orbital Radar Map with the Apex Agencies Emblem in the center,
 * concentric orbital rings, sweeping radar beam, and clickable destination nodes.
 */
export default function GlobalOrbitalRadar() {
  const [selected, setSelected] = useState<OrbitalDestination>(DESTINATIONS[0]);

  return (
    <section className="relative bg-[#05122C] text-white py-20 overflow-hidden border-y border-white/10">
      {/* Subtle Radar Grid Background */}
      <div className="absolute inset-0 bg-radar-grid opacity-50 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(0,174,239,0.22),transparent_65%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Editorial Lead-In (Matches "The data you own, supercharged with AI" transition at 00:09) */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-apex-blue text-xs font-mono uppercase tracking-widest mb-3">
            <Globe2 className="w-3.5 h-3.5" />
            Global Deployment &amp; Flight Network
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-white font-normal">
            The workforce you trust,{' '}
            <span className="italic text-apex-blue">
              connected across 18+ partner nations
            </span>
          </h2>
          <p className="text-sm text-slate-300 mt-3">
            Click any orbital destination node below to inspect live deployment corridors, active salary benchmarks, and high-demand manpower categories managed from our Colombo headquarters.
          </p>
        </div>

        {/* Radar Interactive Viewport + Telemetry Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left / Center: Concentric Orbital Radar Map (8 cols) */}
          <div className="lg:col-span-8 relative flex items-center justify-center">
            <div className="relative w-full max-w-[600px] aspect-square flex items-center justify-center">
              {/* Concentric Radar Rings SVG */}
              <svg viewBox="0 0 600 600" className="w-full h-full">
                <defs>
                  <radialGradient id="radarSweep" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00AEEF" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#00AEEF" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Crosshairs */}
                <line
                  x1="300"
                  y1="20"
                  x2="300"
                  y2="580"
                  stroke="rgba(0,174,239,0.14)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="20"
                  y1="300"
                  x2="580"
                  y2="300"
                  stroke="rgba(0,174,239,0.14)"
                  strokeDasharray="4 4"
                />

                {/* 3 Concentric Orbital Rings */}
                <circle
                  cx="300"
                  cy="300"
                  r="115"
                  fill="none"
                  stroke="rgba(0,174,239,0.32)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="190"
                  fill="none"
                  stroke="rgba(0,174,239,0.24)"
                  strokeWidth="1.2"
                  strokeDasharray="6 4"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="260"
                  fill="none"
                  stroke="rgba(0,174,239,0.18)"
                  strokeWidth="1.2"
                />

                {/* Connector Vectors from Center Hub to Each Node */}
                {DESTINATIONS.map((dest) => {
                  const radius =
                    dest.ring === 1 ? 115 : dest.ring === 2 ? 190 : 260;
                  const rad = (dest.angleDeg * Math.PI) / 180;
                  const x = 300 + radius * Math.cos(rad);
                  const y = 300 + radius * Math.sin(rad);
                  const isActive = selected.id === dest.id;
                  return (
                    <line
                      key={dest.id}
                      x1="300"
                      y1="300"
                      x2={x}
                      y2={y}
                      stroke={
                        isActive
                          ? 'rgba(0, 174, 239, 0.85)'
                          : 'rgba(255, 255, 255, 0.12)'
                      }
                      strokeWidth={isActive ? '2' : '1'}
                    />
                  );
                })}
              </svg>

              {/* Center Hub Emblem (Apex Agencies Logo Mark) */}
              <div className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-2 shadow-[0_0_50px_rgba(0,174,239,0.6)] border-2 border-apex-blue flex flex-col items-center justify-center z-20">
                <img
                  src="/logo.jpg"
                  alt="Apex Agencies Hub"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Orbital Destination Nodes */}
              {DESTINATIONS.map((dest) => {
                const radiusPct =
                  dest.ring === 1 ? 19.1 : dest.ring === 2 ? 31.6 : 43.3;
                const rad = (dest.angleDeg * Math.PI) / 180;
                const leftPct = 50 + radiusPct * Math.cos(rad);
                const topPct = 50 + radiusPct * Math.sin(rad);
                const isActive = selected.id === dest.id;

                return (
                  <motion.button
                    key={dest.id}
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    onClick={() => setSelected(dest)}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute z-20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10.5px] sm:text-xs font-medium transition-all flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'bg-apex-blue text-apex-navy font-bold shadow-[0_0_25px_rgba(0,174,239,0.8)] scale-105'
                        : 'bg-[#091E46]/90 text-slate-200 border border-apex-blue/40 hover:border-apex-blue'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isActive ? 'bg-apex-navy animate-ping' : 'bg-apex-blue'
                      }`}
                    />
                    <span>{dest.country}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Orbital Node Telemetry Card (4 cols) */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-[#091E46]/90 backdrop-blur-xl border border-apex-blue/40 p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-apex-blue">
                    ACTIVE CORRIDOR OVERVIEW
                  </span>
                  <h3 className="font-serif text-2xl text-white font-bold mt-0.5">
                    {selected.country}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Primary Hubs: {selected.hub}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-apex-blue/20 border border-apex-blue/40 flex items-center justify-center text-apex-blue">
                  <Plane className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-slate-400 font-mono text-[10px] uppercase">
                    DEPLOYED WORKFORCE VOLUME
                  </div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>{selected.deployedCount}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-slate-400 font-mono text-[10px] uppercase">
                    KEY RECRUITMENT SECTORS
                  </div>
                  <div className="text-sm font-medium text-white mt-0.5">
                    {selected.topSectors}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-slate-400 font-mono text-[10px] uppercase">
                    VERIFIED SALARY BENCHMARK
                  </div>
                  <div className="text-sm font-bold text-apex-blue mt-0.5">
                    {selected.salaryAvg}
                  </div>
                </div>
              </div>

              <div className="pt-2 grid grid-cols-2 gap-2.5">
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-apex-blue text-apex-navy font-bold text-xs hover:bg-sky-300 transition-colors"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>View Vacancies</span>
                </Link>
                <Link
                  href="/employers"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-white/25 text-white font-semibold text-xs hover:bg-white/10 transition-colors"
                >
                  <span>Hire Talent</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Direct embassy &amp; SLBFE compliant deployment pipeline</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
