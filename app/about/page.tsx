'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ShieldCheck,
  Plane,
  Globe2,
  Award,
  CheckCircle2,
  Users,
  Briefcase,
  Building2,
  ArrowRight,
  Sparkles,
  FileCheck2,
  Compass,
  Quote,
  ZoomIn,
  X,
  MapPin,
  CalendarCheck,
  UserCheck,
  BadgeCheck,
} from 'lucide-react';

const IMPACT_STATS = [
  {
    value: '3,400+',
    label: 'Verified Placements',
    sub: 'Across GCC, Europe & East Asia',
    icon: Users,
  },
  {
    value: '16+',
    label: 'Partner Nations',
    sub: 'Direct employer corridors',
    icon: Globe2,
  },
  {
    value: '100%',
    label: 'SLBFE Compliant',
    sub: 'Licensed & audited operations',
    icon: ShieldCheck,
  },
  {
    value: '48 hrs',
    label: 'Trade-Test Turnaround',
    sub: 'Certified technical screening',
    icon: Award,
  },
];

const FOUNDERS = [
  {
    name: 'Jayapamthi',
    role: 'Chief Executive Officer & Managing Director',
    badge: 'Executive Leadership • Strategy & Governance',
    verifiedTag: 'SLBFE Authorized Principal',
    image: '/images/team/ceo-jayapamthi.jpg',
    quote:
      'Every Sri Lankan professional deserves a safe, transparent, and dignified pathway to a global career—backed by verified contracts and zero ambiguity.',
    bio: 'With over 15 years spearheading international workforce mobilization across the Middle East, Europe, and Japan, Jayapamthi leads Apex World Foreign Employment Agencies with an unwavering commitment to ethical recruitment, government compliance, and long-term employer trust.',
    highlights: [
      'Architect of Apex’s zero-hidden-fee & transparent contract standard',
      'Direct diplomatic & corporate partnerships across 16+ destination nations',
      'Oversees SLBFE regulatory compliance & candidate welfare charters',
    ],
  },
  {
    name: 'Gawrawa',
    role: 'Co-Founder & Director of Global Operations',
    badge: 'Co-Founder • Mobility & Trade Testing',
    verifiedTag: 'Global Operations Lead',
    image: '/images/team/cofounder-gawrawa.jpg',
    quote:
      'Precision screening and real-time visibility transform overseas hiring—giving employers ready-to-deploy talent and families complete peace of mind.',
    bio: 'Co-Founding Apex with a vision to modernize Sri Lankan manpower exports, Gawrawa directs end-to-end candidate trade testing, embassy visa pipelines, and our real-time digital tracking platform connecting Colombo headquarters with international HR desks.',
    highlights: [
      'Leads technical trade-testing centers for HVAC, Welding, Hospitality & Care',
      'Built Apex’s real-time CRM & Client Live Tracking Portal architecture',
      'Manages rapid 48-hour mobilization & departure logistics from CMB',
    ],
  },
];

const DEPARTMENT_LEADS = [
  {
    name: 'Dinesh Wickramasinghe',
    initials: 'DW',
    title: 'Head of SLBFE & Visa Compliance',
    department: 'Regulatory & Embassy Desk',
    experience: '11+ Years Experience',
    focus: 'Final Exit Approvals, Contract Attestation & Embassy Stamping',
  },
  {
    name: 'Nadeesha Perera',
    initials: 'NP',
    title: 'Director of Trade Testing & Skills',
    department: 'Technical Assessment',
    experience: '9+ Years Experience',
    focus: '6G Welding, HVAC, NVQ Verification & Japan SSW Language Prep',
  },
  {
    name: 'Ruwan Senanayake',
    initials: 'RS',
    title: 'Middle East Employer Relations',
    department: 'GCC Corporate Accounts',
    experience: '12+ Years Experience',
    focus: 'UAE, Qatar, Saudi Arabia & Kuwait Bulk Workforce Demands',
  },
  {
    name: 'Kasuni Jayawardena',
    initials: 'KJ',
    title: 'Europe & Japan Mobility Lead',
    department: 'EU & East Asia Desk',
    experience: '8+ Years Experience',
    focus: 'Romania, Poland, Croatia Work Permits & Caregiver Mobilization',
  },
];

const JOURNEY_MILESTONES = [
  {
    year: '2018',
    tag: 'Foundation • Colombo 03',
    title: 'Apex World Established in Sri Lanka',
    description:
      'Founded by Jayapamthi and Gawrawa with a clear mandate: elevate Sri Lankan overseas recruitment through licensed, transparent, and candidate-first operations.',
  },
  {
    year: '2020',
    tag: 'GCC Corridor Expansion',
    title: 'Direct Enterprise Partnerships in UAE, Qatar & KSA',
    description:
      'Secured direct manpower agreements with Tier-1 facilities management, hospitality, and logistics enterprises across Dubai, Doha, and Riyadh.',
  },
  {
    year: '2022',
    tag: 'Technical Excellence',
    title: 'Dedicated Trade-Testing & SSW Readiness Center',
    description:
      'Launched hands-on practical trade evaluations and Japanese SSW caregiver preparation so every deployed worker arrives job-ready on day one.',
  },
  {
    year: '2024',
    tag: 'European Work Permits',
    title: 'Opening Romania, Poland & Croatia Mobility',
    description:
      'Expanded verified European Union work-permit pipelines for 6G welders, civil technicians, and industrial specialists with full legal protection.',
  },
  {
    year: '2026',
    tag: 'Digital Transformation',
    title: 'Real-Time CRM & Client Live Tracking Portal',
    description:
      'Introduced live passport, medical, and visa milestone tracking so employers and families monitor every step from trade test to boarding.',
  },
];

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    tag: 'Compliance First',
    title: '100% SLBFE & Legal Protection',
    description:
      'Every job order, employment contract, and departure clearance is strictly registered and audited under Sri Lanka Bureau of Foreign Employment regulations.',
  },
  {
    icon: FileCheck2,
    tag: 'Zero Ambiguity',
    title: 'Verified Contracts & Fair Terms',
    description:
      'Salary packages, accommodation, duty meals, medical coverage, and overtime terms are disclosed clearly in writing before any commitment.',
  },
  {
    icon: Compass,
    tag: 'Precision Matching',
    title: 'Trade-Tested Sri Lankan Talent',
    description:
      'From 6G structural welders to 5-star culinary teams and SSW caregivers, candidates undergo practical verification tailored to employer standards.',
  },
  {
    icon: Sparkles,
    tag: 'Live Visibility',
    title: 'End-to-End Mobilization Support',
    description:
      'From initial CV screening and GAMCA medicals to embassy stamping and airport departure, our Colombo desk stays connected at every milestone.',
  },
];

export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [certModalOpen, setCertModalOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothHeroScroll = useSpring(heroScroll, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });
  const heroBgY = useTransform(smoothHeroScroll, [0, 1], ['0%', '10%']);
  const heroBgScale = useTransform(smoothHeroScroll, [0, 1], [1.02, 1.14]);
  const heroContentY = useTransform(smoothHeroScroll, [0, 1], [0, -14]);
  const panelOneY = useTransform(smoothHeroScroll, [0, 1], [24, -48]);
  const panelOneRotate = useTransform(smoothHeroScroll, [0, 1], [-8, 2]);
  const panelTwoY = useTransform(smoothHeroScroll, [0, 1], [48, -32]);
  const panelTwoRotate = useTransform(smoothHeroScroll, [0, 1], [10, -3]);
  const panelThreeY = useTransform(smoothHeroScroll, [0, 1], [10, -56]);
  const beamScaleX = useTransform(smoothHeroScroll, [0, 0.85], [0.25, 1]);
  const beamScaleY = useTransform(smoothHeroScroll, [0, 0.85], [0.3, 1]);

  const { scrollYProgress: timelineScroll } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const timelineLineScale = useSpring(timelineScroll, {
    stiffness: 120,
    damping: 24,
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 pt-[96px]">
      {/* Scroll-Driven Top Flight Progress Bar */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-apex-navy via-apex-cobalt to-apex-blue origin-left z-[60]"
      />

      {/* 1. PARALLAX EXECUTIVE HERO */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-apex-navy text-white border-b border-white/10"
      >
        <motion.div
          style={{ y: heroBgY, scale: heroBgScale }}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src="/images/about-construction-skyline.jpg"
            alt="Modern Construction Skyline & Infrastructure"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-apex-navy/80 via-apex-navy/65 to-apex-navy" />
        </motion.div>

        {/* Scroll-Driven Photorealistic 3D Construction & Infrastructure Parallax Layers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden [perspective:1200px]"
        >
          {/* Animated Structural Elevation Grid Lines */}
          <motion.div
            style={{ scaleX: beamScaleX }}
            className="hidden md:block absolute top-20 right-0 w-1/2 h-px bg-gradient-to-r from-transparent via-apex-blue/40 to-transparent origin-right"
          />
          <motion.div
            style={{ scaleY: beamScaleY }}
            className="hidden lg:block absolute top-12 right-[18%] w-px h-72 bg-gradient-to-b from-apex-blue/40 via-sky-300/20 to-transparent origin-top"
          />

          {/* Floating Photorealistic Architectural Depth Panels */}
          <motion.div
            style={{ y: panelOneY, rotateY: panelOneRotate }}
            className="hidden lg:block absolute top-12 right-12 w-56 h-36 rounded-2xl overflow-hidden border border-white/15 shadow-2xl opacity-35"
          >
            <img
              src="/images/dest-uae.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-apex-navy/35" />
          </motion.div>

          <motion.div
            style={{ y: panelTwoY, rotateY: panelTwoRotate }}
            className="hidden lg:block absolute top-44 right-44 w-48 h-32 rounded-2xl overflow-hidden border border-apex-blue/25 shadow-2xl opacity-30"
          >
            <img
              src="/images/dest-qatar.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-apex-navy/35" />
          </motion.div>

          <motion.div
            style={{ y: panelThreeY }}
            className="hidden xl:block absolute top-28 right-[24rem] w-40 h-28 rounded-2xl overflow-hidden border border-white/10 shadow-xl opacity-25"
          >
            <img
              src="/images/dest-romania.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-apex-navy/40" />
          </motion.div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            style={{ y: heroContentY }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200 backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>SLBFE Lic. #3831 • About Apex World Foreign Employment Agencies</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
              Bridging Sri Lankan Excellence With Global Enterprises.
            </h1>

            <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl">
              Founded by <strong className="text-white">Jayapamthi</strong> and{' '}
              <strong className="text-white">Gawrawa</strong>, Apex World Foreign Employment Agencies (Pvt) Ltd is Sri Lanka’s trusted international recruitment &amp; workforce deployment partner—connecting trade-tested professionals with verified employers across the Middle East, Europe, and East Asia.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-apex-navy font-semibold text-sm hover:bg-sky-50 transition-all shadow-lg"
              >
                <span>Explore Open Vacancies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/employers/post-job"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 text-white border border-white/25 font-semibold text-sm hover:bg-white/20 transition-all backdrop-blur-sm"
              >
                <Building2 className="w-4 h-4 text-apex-blue" />
                <span>Partner With Us</span>
              </Link>
            </div>
          </motion.div>

          {/* Animated Impact Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
            {IMPACT_STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.15 + idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl bg-white/[0.07] border border-white/15 backdrop-blur-md p-5 hover:border-apex-blue/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-9 h-9 rounded-xl bg-apex-blue/15 border border-apex-blue/30 flex items-center justify-center text-apex-blue">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      Verified
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold text-sky-100 mt-0.5">
                    {stat.label}
                  </div>
                  <div className="text-xs text-slate-300/80 mt-0.5">{stat.sub}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. EXECUTIVE LEADERSHIP SPOTLIGHT (CEO JAYAPAMTHI & CO-FOUNDER GAWRAWA) */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mb-12"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
              Executive Leadership
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-apex-navy mt-2">
              The People Guiding Every Global Departure
            </h2>
            <p className="text-slate-600 mt-3 text-base leading-relaxed">
              Our leadership combines diplomatic recruitment governance, hands-on technical trade evaluation, and modern digital tracking to protect every candidate and employer.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {FOUNDERS.map((person, idx) => (
              <motion.article
                key={person.name}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group rounded-3xl bg-white border border-slate-200/90 hover:border-apex-cobalt/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                  {/* Portrait Column */}
                  <div className="sm:col-span-5 relative min-h-[290px] sm:min-h-full bg-slate-100 overflow-hidden">
                    <img
                      src={person.image}
                      alt={`${person.name} — ${person.role}`}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-apex-navy/70 to-transparent sm:hidden" />
                  </div>

                  {/* Bio Column */}
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-apex-cobalt text-[11px] font-semibold">
                          {person.badge}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold">
                          {person.verifiedTag}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-serif text-2xl font-bold text-apex-navy">
                          {person.name}
                        </h3>
                        <p className="text-sm font-semibold text-apex-cobalt mt-0.5">
                          {person.role}
                        </p>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {person.bio}
                      </p>

                      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 relative">
                        <Quote className="w-4 h-4 text-apex-cobalt/40 mb-1" />
                        <p className="text-xs sm:text-[13px] italic text-slate-700 leading-relaxed">
                          &ldquo;{person.quote}&rdquo;
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-slate-100">
                      {person.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Core Operations & Compliance Leadership */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="mt-14 pt-12 border-t border-slate-200/80"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                  Colombo Headquarters Desk
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy mt-1">
                  Specialist Operations &amp; Compliance Leads
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold self-start sm:self-auto">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Dedicated Country &amp; Trade Desks
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {DEPARTMENT_LEADS.map((member, idx) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-apex-navy via-apex-cobalt to-apex-blue text-white font-bold text-sm flex items-center justify-center shadow-sm">
                        {member.initials}
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-apex-cobalt text-[11px] font-semibold">
                        {member.department}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-serif text-lg font-bold text-apex-navy">
                        {member.name}
                      </h4>
                      <p className="text-xs font-semibold text-apex-cobalt mt-0.5">
                        {member.title}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {member.focus}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                      {member.experience}
                    </span>
                    <span className="text-slate-400">Colombo 03</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2.5 GOVERNMENT-ISSUED SLBFE LICENCE & LEGAL VERIFICATION */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-12"
          >
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                Official Government Authorization
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-apex-navy mt-2">
                SLBFE Licensed Foreign Employment Agency
              </h2>
              <p className="text-slate-600 mt-3 text-base leading-relaxed">
                Verify our statutory credentials directly. Apex World Foreign Employment Agencies (Pvt) Ltd operates under full government authorization granted pursuant to the Sri Lanka Bureau of Foreign Employment Act No. 21 of 1985.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold self-start lg:self-auto shadow-sm">
              <BadgeCheck className="w-4 h-4 text-emerald-600" />
              Form &lsquo;A&rsquo; • Active Licence No. 3831
            </span>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Framed Government Certificate Preview */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <button
                type="button"
                onClick={() => setCertModalOpen(true)}
                className="group relative w-full text-left rounded-3xl bg-white p-3 sm:p-4 border-2 border-amber-200/80 hover:border-apex-cobalt/60 shadow-lg hover:shadow-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-apex-cobalt"
                aria-label="Inspect full-size SLBFE Government Licence Certificate No. 3831"
              >
                <div
                  className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 aspect-[1.42/1] select-none"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <img
                    src="/images/slbfe-licence-3831.jpg"
                    alt="Official SLBFE Licence No. 3831 Certificate - Apex World Foreign Employment Agencies (Pvt) Ltd"
                    draggable={false}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  {/* Anti-Tamper Brand Watermark Overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
                  >
                    <div className="grid grid-cols-3 gap-x-10 gap-y-8 -rotate-24 scale-125 opacity-25">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span
                          key={i}
                          className="text-[11px] sm:text-xs font-extrabold tracking-[0.22em] text-apex-navy whitespace-nowrap uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]"
                        >
                          APEX WORLD • #3831
                        </span>
                      ))}
                    </div>
                    <div className="absolute px-5 py-2 rounded-full border border-apex-navy/25 bg-white/20 backdrop-blur-[1px] -rotate-12">
                      <span className="font-serif text-base sm:text-lg font-bold tracking-[0.25em] text-apex-navy/45 uppercase whitespace-nowrap">
                        APEX WORLD VERIFIED
                      </span>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-apex-navy/0 group-hover:bg-apex-navy/20 transition-colors flex items-end justify-end p-4">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-apex-navy/90 text-white text-xs font-semibold shadow-lg backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-3.5 h-3.5 text-apex-blue" />
                      Click to Inspect Full Certificate
                    </span>
                  </div>
                </div>
              </button>
            </motion.div>

            {/* Statutory Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-apex-cobalt">
                    Statutory Registry
                  </span>
                  <h3 className="font-serif text-xl font-bold text-apex-navy mt-0.5">
                    Verified Licence Details
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-apex-cobalt text-xs font-bold">
                  SLBFE #3831
                </span>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-apex-cobalt shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Registered Legal Entity
                    </div>
                    <div className="font-bold text-apex-navy">
                      Apex World Foreign Employment Agencies (Pvt) Ltd
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-apex-cobalt shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Person In-Charge of Business
                    </div>
                    <div className="font-bold text-apex-navy">
                      Mr. Gawrawa Anuradhanayake
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-apex-cobalt shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Licensed Premises
                    </div>
                    <div className="font-medium text-slate-800">
                      No. 521/22, Maithripala Senanayake Avenue, New Town, Anuradhapura
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
                    <CalendarCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Authorization &amp; Validity
                    </div>
                    <div className="font-medium text-slate-800">
                      In force for 12 months from 15th October 2026 (Issued 19th October 2026)
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  SLBFE Act No. 21 of 1985 • Form &lsquo;A&rsquo;
                </span>
                <button
                  type="button"
                  onClick={() => setCertModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-semibold transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>View Certificate</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. SCROLL-DRIVEN FLIGHT-PATH TIMELINE */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
              Our Flight Path
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-apex-navy mt-2">
              Milestones Across Continents
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              Scroll through how Apex World evolved from a boutique Colombo recruitment house into a real-time international mobility network.
            </p>
          </motion.div>

          <div ref={timelineRef} className="relative pl-8 sm:pl-12 space-y-8">
            {/* Static Background Track */}
            <div className="absolute left-3.5 sm:left-5 top-2 bottom-2 w-0.5 bg-slate-200 rounded-full" />

            {/* Scroll-Animated Cobalt Flight Line */}
            <motion.div
              style={{ scaleY: timelineLineScale }}
              className="absolute left-3.5 sm:left-5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-apex-navy via-apex-cobalt to-apex-blue origin-top rounded-full"
            />

            {JOURNEY_MILESTONES.map((milestone, idx) => (
              <motion.div
                key={milestone.year}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                {/* Waypoint Node */}
                <div className="absolute -left-8 sm:-left-12 top-5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-apex-cobalt shadow-sm flex items-center justify-center z-10">
                  <Plane className="w-3.5 h-3.5 text-apex-cobalt" />
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/90 hover:border-apex-cobalt/50 p-6 shadow-sm hover:shadow-md transition-all">
                  <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                    <span className="px-3 py-1 rounded-full bg-apex-navy text-white text-xs font-bold tracking-wide">
                      {milestone.year}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-apex-cobalt text-[11px] font-semibold">
                      {milestone.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-apex-navy">
                    {milestone.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                    {milestone.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CORE VALUES & ETHICAL STANDARDS */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mb-12"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
              Why Global Employers &amp; Candidates Trust Us
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-apex-navy mt-2">
              Built on Compliance, Precision &amp; Care
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="rounded-2xl bg-slate-50/70 border border-slate-200/90 hover:border-apex-cobalt/50 p-6 hover:bg-white hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/80 flex items-center justify-center text-apex-cobalt">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold">
                      {val.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-apex-navy">
                    {val.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {val.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. CTA BANNER */}
      <section className="py-16 bg-apex-navy text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-15">
          <img
            src="/images/hero-world-map.jpg"
            alt="Global Aviation Network"
            className="w-full h-full object-cover"
          />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200">
            <Briefcase className="w-3.5 h-3.5 text-apex-blue" />
            <span>Ready For Your Next Global Step?</span>
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Connect With Our Colombo Desk Today
          </h2>
          <p className="text-slate-200 max-w-2xl mx-auto text-sm sm:text-base">
            Whether you are a Sri Lankan professional seeking a verified overseas contract or an international employer hiring trade-tested talent, our leadership and compliance team is ready to assist.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-apex-navy font-semibold text-sm hover:bg-sky-50 transition-all shadow-lg"
            >
              <span>Apply Online Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/employers"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-apex-cobalt text-white font-semibold text-sm hover:bg-apex-blue transition-all shadow-lg"
            >
              <span>Browse Verified Talent</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Full-Size Certificate Inspection Modal */}
      <AnimatePresence>
        {certModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCertModalOpen(false)}
            className="fixed inset-0 z-[70] bg-apex-navy/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl bg-white p-3 sm:p-4 shadow-2xl border border-white/20"
            >
              <div className="flex items-center justify-between px-2 pb-3">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-sm font-bold text-apex-navy">
                    SLBFE Licence No. 3831 — Form &lsquo;A&rsquo; Official Certificate
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCertModalOpen(false)}
                  aria-label="Close certificate preview"
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div
                className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                <img
                  src="/images/slbfe-licence-3831.jpg"
                  alt="Official SLBFE Licence No. 3831 Certificate"
                  draggable={false}
                  className="w-full h-auto max-h-[80vh] object-contain mx-auto"
                />
                {/* Anti-Tamper Brand Watermark Overlay in Modal */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
                >
                  <div className="grid grid-cols-3 gap-x-14 gap-y-12 -rotate-24 scale-125 opacity-25">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <span
                        key={i}
                        className="text-xs sm:text-sm font-extrabold tracking-[0.24em] text-apex-navy whitespace-nowrap uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]"
                      >
                        APEX WORLD • #3831
                      </span>
                    ))}
                  </div>
                  <div className="absolute px-6 py-2.5 rounded-full border border-apex-navy/25 bg-white/20 backdrop-blur-[1px] -rotate-12">
                    <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.26em] text-apex-navy/45 uppercase whitespace-nowrap">
                      APEX WORLD VERIFIED
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
