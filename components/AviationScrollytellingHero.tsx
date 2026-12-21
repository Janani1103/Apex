'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  Plane,
  Briefcase,
  Building2,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Search,
  Users,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';

const DESTINATION_CORRIDORS = [
  {
    code: 'DXB',
    city: 'Dubai & Abu Dhabi',
    country: 'United Arab Emirates',
    distanceKm: '3,290 km',
    deploymentTime: '4h 15m Nonstop',
    mobilization: '14–21 Days',
    salary: '$1,100 – $1,600 Tax-Free',
    openSeats: '40+ HVAC & Eng.',
  },
  {
    code: 'OTP',
    city: 'Bucharest & Constanța',
    country: 'Romania (EU)',
    distanceKm: '6,180 km',
    deploymentTime: '8h 40m Corridor',
    mobilization: '25–35 Days',
    salary: '€1,150 – €1,450 Net',
    openSeats: '40 EU Work Permits',
  },
  {
    code: 'KIX',
    city: 'Osaka & Nagoya',
    country: 'Japan',
    distanceKm: '6,420 km',
    deploymentTime: '8h 20m Direct',
    mobilization: '21–30 Days',
    salary: '¥225,000 – ¥260,000',
    openSeats: '18 SSW Visas',
  },
  {
    code: 'DOH',
    city: 'Doha & Lusail',
    country: 'Qatar',
    distanceKm: '3,610 km',
    deploymentTime: '4h 45m Nonstop',
    mobilization: '14–21 Days',
    salary: '$1,000 – $1,550 + Perks',
    openSeats: '30 Resort Chefs',
  },
  {
    code: 'RUH',
    city: 'Riyadh & Jeddah',
    country: 'Saudi Arabia',
    distanceKm: '4,120 km',
    deploymentTime: '5h 15m Nonstop',
    mobilization: '14–25 Days',
    salary: '$950 – $1,400 + OT',
    openSeats: '50 Airside Roles',
  },
];

export default function AviationScrollytellingHero() {
  const router = useRouter();
  const { data } = useRealtimeData();

  const [gatewayTab, setGatewayTab] = useState<'seeker' | 'employer' | 'apply'>('seeker');
  const [selectedCountry, setSelectedCountry] = useState('United Arab Emirates');
  const [selectedCategory, setSelectedCategory] = useState('Engineering & Technical');
  const [selectedExperience, setSelectedExperience] = useState('3+ Years Verified');
  const [activeCorridor, setActiveCorridor] = useState(DESTINATION_CORRIDORS[0]);

  // =========================================================================
  // 1. CAREER JOURNEY SCROLLYTELLING SEQUENCE (Matches Red Wing Video 00:00 -> 00:05)
  //    Stage A (0.00 - 0.36): Career Launch (Front Jetliner + Gateway)
  //    Stage B (0.30 - 0.68): Dynamic Progress Through Journey
  //    Stage C (0.62 - 1.00): Career Arrival & Success
  // =========================================================================
  const landingSeqRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawLandingScroll } = useScroll({
    target: landingSeqRef,
    offset: ['start start', 'end end'],
  });
  const landingScroll = useSpring(rawLandingScroll, {
    stiffness: 65,
    damping: 24,
    mass: 0.45,
    restDelta: 0.0005,
  });

  // Stage A: Career Launch (Front-on jetliner zooms forward into clouds)
  const stage1Opacity = useTransform(landingScroll, [0, 0.28, 0.38], [1, 1, 0]);
  const stage1Scale = useTransform(landingScroll, [0, 0.38], [1.0, 1.22]);
  const stage1UiOpacity = useTransform(landingScroll, [0, 0.2, 0.3], [1, 0.9, 0]);
  const stage1UiY = useTransform(landingScroll, [0, 0.3], [0, -45]);

  // Stage B: Progressing Through Journey
  const stage2Opacity = useTransform(
    landingScroll,
    [0.26, 0.38, 0.62, 0.74],
    [0, 1, 1, 0]
  );
  const stage2Scale = useTransform(landingScroll, [0.26, 0.74], [1.16, 1.0]);
  const stage2X = useTransform(landingScroll, [0.26, 0.74], ['3%', '-2%']);
  const stage2TextOpacity = useTransform(
    landingScroll,
    [0.34, 0.43, 0.58, 0.68],
    [0, 1, 1, 0]
  );
  const stage2TextY = useTransform(landingScroll, [0.34, 0.45], [28, 0]);

  // Stage C: Career Arrival & Success
  const stage3Opacity = useTransform(landingScroll, [0.62, 0.75, 1], [0, 1, 1]);
  const stage3Scale = useTransform(landingScroll, [0.62, 1], [1.12, 1.0]);
  const stage3Y = useTransform(landingScroll, [0.62, 0.88, 1], ['-4%', '0%', '0%']);
  const stage3TextOpacity = useTransform(landingScroll, [0.72, 0.82, 1], [0, 1, 1]);
  const stage3TextY = useTransform(landingScroll, [0.72, 0.84], [28, 0]);

  // Career Journey Progress Bar
  const telemetryProgress = useTransform(landingScroll, [0, 1], [0.08, 1]);

  // =========================================================================
  // 2. EDITORIAL SIDE-PROFILE AIRCRAFT GLIDE (Matches Video 00:06 - 00:07)
  // =========================================================================
  const profileSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawProfileScroll } = useScroll({
    target: profileSectionRef,
    offset: ['start 85%', 'end 25%'],
  });
  const profileScroll = useSpring(rawProfileScroll, {
    stiffness: 65,
    damping: 22,
    mass: 0.45,
  });
  const sideJetX = useTransform(profileScroll, [0, 0.65, 1], ['18%', '0%', '-3%']);
  const sideJetScale = useTransform(profileScroll, [0, 0.65], [0.94, 1.03]);

  // =========================================================================
  // 3. PINNED OVERHEAD WORLD MAP FLIGHT (Right-to-Left Global Corridor)
  // =========================================================================
  const skyFlightRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawFlightScroll } = useScroll({
    target: skyFlightRef,
    offset: ['start start', 'end end'],
  });
  const flightScroll = useSpring(rawFlightScroll, {
    stiffness: 50,
    damping: 22,
    mass: 0.5,
    restDelta: 0.0005,
  });

  const topPlaneX = useTransform(flightScroll, [0, 0.5, 1], ['90vw', '0vw', '-92vw']);
  const topPlaneY = useTransform(flightScroll, [0, 0.5, 1], ['18px', '0px', '-14px']);
  const topPlaneScale = useTransform(flightScroll, [0, 0.5, 1], [0.92, 1.04, 0.96]);
  const skyBgX = useTransform(flightScroll, [0, 1], ['-3%', '3%']);
  const skyBgScale = useTransform(flightScroll, [0, 0.5, 1], [1.06, 1.1, 1.14]);

  // =========================================================================
  // 4. EXPANDING INLINE PHOTO CAPSULES SCROLL PHYSICS
  // =========================================================================
  const pillSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawPillScroll } = useScroll({
    target: pillSectionRef,
    offset: ['start 88%', 'end 22%'],
  });
  const pillScroll = useSpring(rawPillScroll, {
    stiffness: 65,
    damping: 22,
    mass: 0.45,
    restDelta: 0.0005,
  });

  const pill1Width = useTransform(pillScroll, [0, 0.6, 1], [100, 225, 275]);
  const pill2Width = useTransform(pillScroll, [0, 0.6, 1], [100, 240, 290]);
  const pillImgScale = useTransform(pillScroll, [0, 1], [1.15, 1]);

  const stats = data?.liveStats || {
    totalDeployedWorkers: 4854,
    partnerCountries: 18,
    activeVacanciesCount: 163,
    availableVerifiedTalent: 6,
    approvalRatePercent: 99.4,
  };

  function handleGatewaySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (gatewayTab === 'seeker') {
      router.push('/jobs');
    } else if (gatewayTab === 'employer') {
      router.push('/employers');
    } else {
      router.push(
        `/apply?country=${encodeURIComponent(
          selectedCountry
        )}&category=${encodeURIComponent(selectedCategory)}`
      );
    }
  }

  const destinations = [
    {
      country: 'United Arab Emirates',
      subtitle: 'Dubai & Abu Dhabi • Engineering, HVAC & Hospitality',
      vacancies: '40+ Active Positions',
      image: '/images/dest-uae.jpg',
      span: 'lg:col-span-5',
      height: 'h-[300px] sm:h-[340px]',
    },
    {
      country: 'Japan',
      subtitle: 'Osaka, Tokyo & Nagoya • SSW Caregiving & Technical',
      vacancies: '18 SSW Visa Quotas',
      image: '/images/dest-japan.jpg',
      span: 'lg:col-span-7',
      height: 'h-[300px] sm:h-[340px]',
    },
    {
      country: 'Romania & European Union',
      subtitle: 'Bucharest & Constanța • EU Work Permit 6G Welding & Civil Construction',
      vacancies: '40 EU Work Permits',
      image: '/images/dest-romania.jpg',
      span: 'lg:col-span-12',
      height: 'h-[320px] sm:h-[380px]',
    },
    {
      country: 'Qatar',
      subtitle: 'Doha & Lusail Marina • 5-Star Culinary & Resort Operations',
      vacancies: '30 Hospitality Roles',
      image: '/images/dest-qatar.jpg',
      span: 'lg:col-span-7',
      height: 'h-[290px] sm:h-[330px]',
    },
    {
      country: 'Saudi Arabia',
      subtitle: 'Riyadh & Jeddah • Aviation Cargo Logistics & Heavy Fleet',
      vacancies: '50 Airside Positions',
      image: '/images/dest-saudi.jpg',
      span: 'lg:col-span-5',
      height: 'h-[290px] sm:h-[330px]',
    },
  ];

  return (
    <div className="bg-white">
      {/* =====================================================================
          SCENE 1: PINNED 3-STAGE CAREER LAUNCH -> JOURNEY PROGRESS -> CAREER ARRIVAL
                   (Matches Red Wing Reference Video 00:00 -> 00:05)
         ===================================================================== */}
      <section
        ref={landingSeqRef}
        className="relative h-[320svh] sm:h-[350vh] w-full bg-slate-950"
      >
        <div className="sticky top-0 h-[100svh] sm:h-screen w-full overflow-hidden flex flex-col justify-between">
          {/* STAGE A BACKGROUND: Front-On Jetliner Career Launch (00:00) */}
          <motion.div
            style={{ opacity: stage1Opacity, scale: stage1Scale }}
            className="absolute inset-0 z-0 will-change-transform"
          >
            <img
              src="/images/flight-sky-front.jpg"
              alt="Apex World Career Launch - Your Global Journey Begins"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/65 via-slate-950/25 to-slate-950/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/25" />
          </motion.div>

          {/* STAGE B BACKGROUND: Dynamic Career Progress Through Journey (00:03) */}
          <motion.div
            style={{ opacity: stage2Opacity, scale: stage2Scale, x: stage2X }}
            className="absolute inset-0 z-10 pointer-events-none will-change-transform"
          >
            <img
              src="/images/flight-descent-clouds.jpg"
              alt="Apex World Career Progress - Moving Toward Your Destination"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/30" />
          </motion.div>

          {/* STAGE C BACKGROUND: Career Arrival & Success (00:04 - 00:05) */}
          <motion.div
            style={{ opacity: stage3Opacity, scale: stage3Scale, y: stage3Y }}
            className="absolute inset-0 z-20 pointer-events-none will-change-transform"
          >
            <img
              src="/images/flight-landed-runway.jpg"
              alt="Apex World Career Arrival - Your International Success Awaits"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/25" />
          </motion.div>

          {/* STAGE A FOREGROUND UI: Hero Headline + Quick Search Gateway */}
          <motion.div
            style={{ opacity: stage1UiOpacity, y: stage1UiY }}
            className="relative z-30 flex-1 flex items-center pt-24 sm:pt-28 pb-10"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                {/* Left Editorial Column (7 cols) */}
                <div className="lg:col-span-7 text-white space-y-4 sm:space-y-5">
                  <div className="inline-flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2 rounded-2xl sm:rounded-full bg-slate-950/75 backdrop-blur-md border border-white/25 max-w-full">
                    <div className="w-7 h-7 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
                      <img
                        src="/logo.jpg"
                        alt="Apex Agencies Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-xs sm:text-[13px] leading-snug min-w-0">
                      <span className="font-semibold text-white">
                        {data?.settings?.companyName ||
                          'Apex World Foreign Employment Agencies (Pvt) Ltd'}
                      </span>
                      <span className="hidden sm:inline text-white/50 mx-2">|</span>
                      <span className="block sm:inline text-[11px] sm:text-[13px] text-sky-200 sm:text-white/85">
                        {data?.settings?.slbfeLicenseNumber || 'SLBFE Lic. #3831'}
                      </span>
                    </div>
                  </div>

                  <h1 className="text-[34px] sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08] text-white drop-shadow-md">
                    Let&rsquo;s build your
                    <br />
                    next global career
                  </h1>

                  <p className="text-[15px] sm:text-base lg:text-[17px] text-white/95 max-w-xl leading-relaxed font-normal drop-shadow">
                    Connecting Sri Lanka&rsquo;s finest trade-tested professionals with verified international employers—scroll down to journey from career launch to international success.
                  </p>

                  <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5">
                    <Link
                      href="/jobs"
                      className="group inline-flex items-center justify-between sm:justify-start gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-sm shadow-xl hover:bg-slate-100 transition-all"
                    >
                      <span>Explore Overseas Jobs</span>
                      <span className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </Link>

                    <Link
                      href="/employers"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-3 rounded-full bg-slate-950/70 hover:bg-slate-950/90 backdrop-blur-md border border-white/30 text-white font-semibold text-sm transition-all"
                    >
                      <span>Hire Verified Talent</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Right Interactive Floating Card (5 cols) */}
                <div className="lg:col-span-5">
                  <div className="rounded-[26px] bg-white/95 backdrop-blur-xl text-slate-900 p-5 sm:p-6 shadow-2xl border border-white/70">
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 mb-4">
                      {[
                        { id: 'seeker' as const, label: 'Find Job', icon: Plane },
                        { id: 'employer' as const, label: 'Hire Talent', icon: Building2 },
                        { id: 'apply' as const, label: 'Quick Apply', icon: Briefcase },
                      ].map((t) => {
                        const Icon = t.icon;
                        const active = gatewayTab === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setGatewayTab(t.id)}
                            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all ${
                              active
                                ? 'bg-white text-slate-950 shadow-sm'
                                : 'text-slate-600 hover:text-slate-950'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <form onSubmit={handleGatewaySubmit} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                          {gatewayTab === 'employer'
                            ? 'Target Recruitment Corridor'
                            : 'Destination Country'}
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <select
                            value={selectedCountry}
                            onChange={(e) => setSelectedCountry(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-medium text-slate-900 focus:outline-none focus:border-slate-950"
                          >
                            <option value="United Arab Emirates">
                              United Arab Emirates (Dubai &amp; Abu Dhabi)
                            </option>
                            <option value="Romania">
                              Romania (Bucharest &amp; EU Work Permit)
                            </option>
                            <option value="Japan">
                              Japan (Osaka &amp; Nagoya — SSW Visa)
                            </option>
                            <option value="Qatar">
                              Qatar (Doha &amp; Lusail Marina)
                            </option>
                            <option value="Saudi Arabia">
                              Saudi Arabia (Riyadh &amp; Jeddah)
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                            Industry Sector
                          </label>
                          <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-medium text-slate-900 focus:outline-none focus:border-slate-950"
                          >
                            <option value="Engineering & Technical">
                              Engineering &amp; HVAC
                            </option>
                            <option value="Construction & Civil">
                              6G Welding &amp; Civil
                            </option>
                            <option value="Healthcare & Caregiving">
                              Healthcare &amp; Nursing
                            </option>
                            <option value="Hospitality & Culinary">
                              5-Star Hospitality
                            </option>
                            <option value="Aviation & Logistics">
                              Aviation &amp; Logistics
                            </option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                            {gatewayTab === 'employer'
                              ? 'Verification Tier'
                              : 'Experience Level'}
                          </label>
                          <select
                            value={selectedExperience}
                            onChange={(e) => setSelectedExperience(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-medium text-slate-900 focus:outline-none focus:border-slate-950"
                          >
                            <option value="3+ Years Verified">
                              3+ Years Verified
                            </option>
                            <option value="5+ Years Senior">
                              5+ Years Senior
                            </option>
                            <option value="NVQ / Diploma Certified">
                              NVQ / Diploma Pass
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-0.5 flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          SLBFE Lic. #3831 Verified
                        </span>
                        <span className="font-bold text-slate-950">
                          {gatewayTab === 'employer'
                            ? `${stats.availableVerifiedTalent} Ready Now`
                            : `${stats.activeVacanciesCount} Open Seats`}
                        </span>
                      </div>

                      <button
                        type="submit"
                        className="w-full group flex items-center justify-between pl-6 pr-2 py-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-[13.5px] font-semibold transition-all shadow-lg"
                      >
                        <span>
                          {gatewayTab === 'seeker' && 'Search Verified Overseas Jobs'}
                          {gatewayTab === 'employer' && 'Inspect Verified Talent Pool'}
                          {gatewayTab === 'apply' && 'Proceed to Online Application'}
                        </span>
                        <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                          <Search className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* STAGE B OVERLAY CAPTION: Progressing Through Journey (Matches 00:03) */}
          <motion.div
            style={{ opacity: stage2TextOpacity, y: stage2TextY }}
            className="pointer-events-none absolute inset-x-0 bottom-16 sm:bottom-20 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-apex-navy/80 border border-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-widest text-apex-blue">
                <Plane className="w-3.5 h-3.5" />
                Career Progress • Global Opportunity Corridor
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal text-white tracking-tight leading-[1.08] drop-shadow-lg">
                Nonstop from Colombo,
                <br />
                to 18+ partner nations.
              </h2>
              <p className="text-sm sm:text-base text-white/90 max-w-lg drop-shadow">
                Full embassy visa clearance, SLBFE legal protection, and direct airside mobilization for trade-tested Sri Lankan talent.
              </p>
            </div>
          </motion.div>

          {/* STAGE C OVERLAY CAPTION: Career Arrival & Success (Matches 00:04 - 00:05) */}
          <motion.div
            style={{ opacity: stage3TextOpacity, y: stage3TextY }}
            className="absolute inset-x-0 bottom-16 sm:bottom-20 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-md text-xs font-bold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Career Arrival • Opportunity Confirmed
                </span>
                <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal text-white tracking-tight leading-[1.08] drop-shadow-lg">
                  The door opens where
                  <br />
                  your global career begins.
                </h2>
                <p className="text-sm sm:text-base text-white/90 max-w-lg drop-shadow">
                  Airport reception, verified accommodation, and tax-free international contracts waiting on arrival across Dubai, Europe, Japan, and Doha.
                </p>
              </div>

              <Link
                href="/apply"
                className="self-start sm:self-auto inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-sky-50 text-apex-navy font-bold text-sm shadow-2xl transition-all"
              >
                <span>Start Your Career Journey</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Bottom Scroll Career Journey Progress Strip */}
          <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 w-full">
            <div className="flex items-center gap-4 text-[11px] font-mono uppercase tracking-wider text-white/80">
              <span>01 Career Launch</span>
              <div className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  style={{ scaleX: telemetryProgress }}
                  className="h-full bg-gradient-to-r from-apex-blue via-sky-300 to-emerald-400 origin-left rounded-full"
                />
              </div>
              <span>03 Career Arrival</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 2: CLEAN EDITORIAL SIDE-PROFILE CAREER SHOWCASE (Matches 00:06 - 00:07)
         ===================================================================== */}
      <section
        ref={profileSectionRef}
        className="py-20 sm:py-28 bg-white border-b border-slate-200/80 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                The Deployment Fleet • SLBFE #3831
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-apex-navy leading-[1.12]">
                {stats.totalDeployedWorkers.toLocaleString()}+ careers launched,{' '}
                <span className="text-slate-400">
                  {stats.approvalRatePercent}% visa clearance, and seamless arrival.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                From practical trade testing in Sri Lanka to embassy stamping and boarding at Bandaranaike International Airport (CMB), every stage is tracked live for both candidates and employers.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/portal/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
                >
                  <Compass className="w-4 h-4 text-apex-blue" />
                  <span>Track Live Visa Status</span>
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-slate-300 hover:border-apex-navy text-apex-navy text-xs sm:text-sm font-semibold transition-all"
                >
                  <span>Inspect Licence #3831</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative flex items-center justify-center">
              <div className="w-full overflow-hidden rounded-3xl shadow-luxury border border-slate-200/80">
                <img
                  src="/images/deployment-workforce.jpg"
                  alt="Apex World Deployed International Workforce"
                  className="w-full h-auto object-cover select-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 5: EDITORIAL STATEMENT WITH SCROLL-EXPANDING INLINE PHOTO PILLS
         ===================================================================== */}
      <section
        ref={pillSectionRef}
        className="py-24 sm:py-28 bg-white border-b border-slate-100"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5">
            APEX WORLD FOREIGN EMPLOYMENT AGENCIES (PVT) LTD
          </div>

          <h2 className="text-[28px] sm:text-5xl lg:text-[52px] font-normal tracking-tight text-slate-950 leading-[1.24] flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5">
            <span>Take the step and explore</span>

            <motion.span
              style={{ width: pill1Width }}
              className="inline-flex h-10 sm:h-16 max-w-[36vw] sm:max-w-none rounded-full overflow-hidden align-middle shadow-md border border-slate-200 shrink-0 will-change-transform"
            >
              <motion.img
                style={{ scale: pillImgScale }}
                src="/images/hero-world-map.jpg"
                alt="Global Career Network"
                className="w-full h-full object-cover will-change-transform"
              />
            </motion.span>

            <span>the</span>
            <span>world</span>

            <motion.span
              style={{ width: pill2Width }}
              className="inline-flex h-10 sm:h-16 max-w-[36vw] sm:max-w-none rounded-full overflow-hidden align-middle shadow-md border border-slate-200 shrink-0 will-change-transform"
            >
              <motion.img
                style={{ scale: pillImgScale }}
                src="/images/pill-skyline.jpg"
                alt="Global Career Destination"
                className="w-full h-full object-cover will-change-transform"
              />
            </motion.span>

            <span>waiting for you</span>
          </h2>

          <p className="mt-7 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Every candidate placement and foreign employer demand is verified by our technical screening desk, ensuring legal contract transparency, embassy visa compliance, and rapid airside mobilization.
          </p>
        </div>
      </section>

      {/* =====================================================================
          SCENE 6: "EXPERIENCE OUR DESTINATIONS" STAGGERED COUNTRY BENTO GRID
         ===================================================================== */}
      <section className="py-20 sm:py-24 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              INTERNATIONAL RECRUITMENT CORRIDORS
            </span>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-slate-950 mt-2">
              Experience Our Destinations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5">
              Select a partner destination below to explore active job orders, salary packages, and direct visa sponsorship pathways.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {destinations.map((dest, idx) => (
              <motion.div
                key={dest.country}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: 'easeOut' }}
                className={`${dest.span} ${dest.height} group relative rounded-[24px] overflow-hidden shadow-md border border-slate-200 will-change-transform`}
              >
                <Link href="/jobs" className="block w-full h-full relative">
                  <img
                    src={dest.image}
                    alt={dest.country}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                  <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-slate-950 text-xs font-bold shadow-sm">
                    {dest.vacancies}
                  </div>

                  <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                        {dest.country}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/85 mt-0.5">
                        {dest.subtitle}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-md border border-white/40 text-white flex items-center justify-center group-hover:bg-white group-hover:text-slate-950 transition-all shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 7: DUAL-GATEWAY PORTAL CARDS (WITH SPRING HOVER ZOOM)
         ===================================================================== */}
      <section className="py-20 bg-gradient-to-b from-slate-50 via-sky-50/35 to-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-[11px] font-bold uppercase tracking-widest text-apex-cobalt">
              Choose Your Portal • Start Here
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-apex-navy mt-3">
              Direct Gateways for Candidates &amp; Employers
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Portal 01 Card */}
            <motion.div
              whileHover={{ y: -6, scale: 1.018 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="group relative overflow-hidden rounded-[26px] bg-white border-2 border-sky-200/90 hover:border-apex-cobalt/80 p-7 sm:p-9 shadow-md hover:shadow-2xl hover:shadow-apex-cobalt/15 transition-shadow duration-300 flex flex-col justify-between"
            >
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-apex-navy via-apex-cobalt to-apex-blue" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-sky-100/40 to-transparent"
              />
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200/80 text-apex-cobalt text-xs font-bold">
                    <Briefcase className="w-3.5 h-3.5" />
                    Portal 01 • For Sri Lankan Job Seekers
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold">
                    {stats.activeVacanciesCount} Active Vacancies
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-apex-navy">
                  Find Verified Overseas Careers
                </h3>
                <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
                  Browse SLBFE-registered job vacancies across Dubai, Bucharest, Osaka, Doha, and Riyadh. Submit your CV online and receive immediate follow-up from our recruitment officers.
                </p>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-semibold text-slate-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Direct Employer Visa Quotas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Placed Candidate Stories</span>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-apex-navy hover:bg-apex-cobalt text-white text-xs sm:text-sm font-semibold shadow-md transition-all"
                >
                  <span>Browse Live Job Board</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
                <Link
                  href="/apply"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-apex-cobalt/40 hover:border-apex-cobalt hover:bg-sky-50 text-apex-cobalt text-xs sm:text-sm font-semibold transition-all"
                >
                  <span>Online Application</span>
                </Link>
              </div>
            </motion.div>

            {/* Portal 02 Card */}
            <motion.div
              whileHover={{ y: -6, scale: 1.018 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="group relative overflow-hidden rounded-[26px] bg-apex-navy text-white border-2 border-apex-blue/35 hover:border-apex-blue/85 p-7 sm:p-9 shadow-xl hover:shadow-2xl hover:shadow-apex-blue/20 transition-shadow duration-300 flex flex-col justify-between"
            >
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-apex-blue via-sky-300 to-emerald-400" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
              />
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-apex-blue/15 border border-apex-blue/35 text-sky-200 text-xs font-bold">
                    <Users className="w-3.5 h-3.5 text-apex-blue" />
                    Portal 02 • For Foreign Employers
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                    4.8+ Verified Rating Pool
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Hire Trade-Tested Sri Lankan Talent
                </h3>
                <p className="text-sm sm:text-base text-slate-200/90 mt-2.5 leading-relaxed">
                  Inspect pre-screened candidates with Agency Verified Star Ratings, Skill Proficiency Matrices (Technical Expertise, English Communication, Work Readiness), and request interviews in one click.
                </p>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-semibold text-white/95">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Skill Proficiency Breakdown</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>14–30 Day Fast Mobilization</span>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-white/15 flex flex-wrap items-center gap-3">
                <Link
                  href="/employers"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-apex-blue hover:bg-sky-300 text-apex-navy text-xs sm:text-sm font-bold shadow-md transition-all"
                >
                  <span>Explore Verified Talent Pool</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>
                <Link
                  href="/employers/post-job"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/30 hover:border-apex-blue hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-all"
                >
                  <span>Submit Manpower Demand</span>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
