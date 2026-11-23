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
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';

export default function AviationScrollytellingHero() {
  const router = useRouter();
  const { data } = useRealtimeData();

  const [gatewayTab, setGatewayTab] = useState<'seeker' | 'employer' | 'apply'>('seeker');
  const [selectedCountry, setSelectedCountry] = useState('United Arab Emirates');
  const [selectedCategory, setSelectedCategory] = useState('Engineering & Technical');
  const [selectedExperience, setSelectedExperience] = useState('3+ Years Verified');

  // =========================================================================
  // 1. TOP 3D WORLD MAP HERO PARALLAX
  // =========================================================================
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawHeroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScroll = useSpring(rawHeroScroll, {
    stiffness: 65,
    damping: 22,
    mass: 0.45,
    restDelta: 0.0005,
  });
  const heroBgScale = useTransform(heroScroll, [0, 1], [1.0, 1.12]);
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '10%']);

  // =========================================================================
  // 2. PINNED OVERHEAD SKY FLIGHT SCROLLYTELLING (Matches Screen_Recording_2026-11-21_132701.mp4)
  //    Enters from far RIGHT edge -> flies smoothly across the sky -> exits LEFT edge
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

  // Aircraft travels smoothly right-to-left across the entire viewport width
  const topPlaneX = useTransform(flightScroll, [0, 0.5, 1], ['82vw', '0vw', '-85vw']);
  const topPlaneY = useTransform(flightScroll, [0, 0.5, 1], ['18px', '0px', '-14px']);
  const topPlaneScale = useTransform(flightScroll, [0, 0.5, 1], [0.92, 1.04, 0.96]);

  // Matching sky & cloud background drifts gently left-to-right for realistic airspeed
  const skyBgX = useTransform(flightScroll, [0, 1], ['-3%', '3%']);
  const skyBgScale = useTransform(flightScroll, [0, 0.5, 1], [1.06, 1.1, 1.14]);

  // =========================================================================
  // 3. EXPANDING INLINE PHOTO CAPSULES SCROLL PHYSICS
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

  // =========================================================================
  // 4. ASYMMETRIC EDITORIAL SHOWCASE SCROLL PHYSICS
  // =========================================================================
  const featureRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: rawFeatureScroll } = useScroll({
    target: featureRef,
    offset: ['start 88%', 'end 25%'],
  });
  const featureScroll = useSpring(rawFeatureScroll, {
    stiffness: 65,
    damping: 22,
    mass: 0.45,
    restDelta: 0.0005,
  });
  const featureImgY = useTransform(featureScroll, [0, 1], [24, -12]);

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
          SCENE 1: BRIGHT DAYLIGHT/GOLDEN-HOUR AIRPORT TERMINAL HERO
         ===================================================================== */}
      <section
        ref={heroRef}
        className="relative min-h-[94vh] w-full overflow-hidden flex items-center pt-28 pb-16 bg-slate-900"
      >
        <motion.div
          style={{ scale: heroBgScale, y: heroBgY }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <img
            src="/images/hero-terminal.jpg"
            alt="Apex World International Airport Departure Terminal & Global Skyline"
            className="w-full h-full object-cover object-center brightness-115"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-slate-900/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-slate-900/15" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Column (7 cols) */}
            <div className="lg:col-span-7 text-white space-y-5">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/25">
                <div className="w-7 h-7 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
                  <img
                    src="/logo.jpg"
                    alt="Apex Agencies Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-xs sm:text-[13px]">
                  <span className="font-semibold text-white">
                    {data?.settings?.companyName ||
                      'Apex World Foreign Employment Agencies (Pvt) Ltd'}
                  </span>
                  <span className="hidden sm:inline text-white/50 mx-2">|</span>
                  <span className="hidden sm:inline text-white/85">
                    {data?.settings?.slbfeLicenseNumber || 'SLBFE Lic. #3831'}
                  </span>
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08] text-white drop-shadow-sm">
                Let&rsquo;s build your
                <br />
                next global career
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-white/90 max-w-xl leading-relaxed font-normal drop-shadow-sm">
                Connecting Sri Lanka&rsquo;s finest trade-tested professionals with verified international employers across the United Arab Emirates, Europe, Japan, Qatar, and Saudi Arabia.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/jobs"
                  className="group inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-sm shadow-xl hover:bg-slate-100 transition-all"
                >
                  <span>Explore Overseas Jobs</span>
                  <span className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>

                <Link
                  href="/employers"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-950/65 hover:bg-slate-950/85 backdrop-blur-md border border-white/30 text-white font-semibold text-sm transition-all"
                >
                  <span>Hire Verified Talent</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Interactive Floating Card (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-[26px] bg-white/95 backdrop-blur-xl text-slate-900 p-5 sm:p-6 shadow-2xl border border-white/70">
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 mb-5">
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

                <form onSubmit={handleGatewaySubmit} className="space-y-3.5">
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
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-900" />
                      SLBFE Verified &amp; Real-Time CRM Synced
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
      </section>

      {/* =====================================================================
          SCENE 2: BRIGHT DAYLIGHT SATELLITE WORLD MAP + OVERHEAD FLIGHT
         ===================================================================== */}
      <section
        ref={skyFlightRef}
        className="relative h-[235vh] w-full bg-[#eef5fb] border-b border-slate-200"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-24 pb-8">
          {/* Crisp, Natural Daylight Satellite World Map Background (Zero Mist/Fog) */}
          <motion.div
            style={{ x: skyBgX, scale: skyBgScale }}
            className="absolute inset-0 z-0 will-change-transform"
          >
            <img
              src="/images/hero-world-map.jpg"
              alt="Photorealistic Satellite World Map Under Flight Corridor"
              className="w-full h-full object-cover object-center brightness-115 contrast-105 saturate-125"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-white/35" />
          </motion.div>

          {/* Top Clean Frosted-White Editorial Header */}
          <div className="relative z-10 max-w-3xl mx-auto px-4 pt-3 text-center">
            <div className="inline-block rounded-2xl bg-white/85 backdrop-blur-md border border-slate-200/90 px-8 py-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-widest text-apex-cobalt">
                Direct Mobilization • Global Aviation Corridor
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl text-slate-950 font-normal tracking-tight mt-1.5 leading-tight">
                Direct Flights Across Partner Nations.
              </h2>
            </div>
          </div>

          {/* Clean, Uncluttered Sky Corridor for the Overhead Jetliner */}
          <div className="relative z-10 flex-1 flex items-center justify-center pointer-events-none">
            {/* Overhead Top-Down Commercial Jetliner Flying Right-to-Left */}
            <motion.div
              style={{
                x: topPlaneX,
                y: topPlaneY,
                scale: topPlaneScale,
              }}
              className="relative z-20 w-[420px] sm:w-[700px] lg:w-[920px] will-change-transform select-none"
            >
              <img
                src="/images/plane-topdown-left.png"
                alt="Apex World Commercial Jetliner Flying Over Partner Countries"
                className="w-full h-auto object-contain drop-shadow-[0_28px_32px_rgba(15,23,42,0.28)]"
              />
            </motion.div>
          </div>

          {/* Sleek Photorealistic Airline Route Strip at Bottom */}
          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {[
                {
                  code: 'DXB',
                  country: 'United Arab Emirates',
                  role: '40+ Eng. & HVAC',
                  img: '/images/dest-uae.jpg',
                },
                {
                  code: 'OTP',
                  country: 'Romania (EU)',
                  role: '40 EU Permits',
                  img: '/images/dest-romania.jpg',
                },
                {
                  code: 'KIX',
                  country: 'Japan',
                  role: '18 SSW Visas',
                  img: '/images/dest-japan.jpg',
                },
                {
                  code: 'DOH',
                  country: 'Qatar',
                  role: '30 Resort Chefs',
                  img: '/images/dest-qatar.jpg',
                },
                {
                  code: 'RUH',
                  country: 'Saudi Arabia',
                  role: '50 Airside Roles',
                  img: '/images/dest-saudi.jpg',
                },
              ].map((hub) => (
                <Link
                  key={hub.code}
                  href="/jobs"
                  className="group flex items-center gap-3 p-2 pr-3.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-md border border-slate-200 shadow-md transition-all"
                >
                  <img
                    src={hub.img}
                    alt={hub.country}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-950 truncate">
                      {hub.country}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 truncate">
                      {hub.code} • {hub.role}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm text-xs font-medium text-slate-600">
              <span className="px-3 py-1.5 rounded-xl">01. Global Careers</span>
              <span className="px-3 py-1.5 rounded-xl">02. Destinations</span>
              <span className="px-3 py-1.5 rounded-xl">03. Verified Talent</span>
              <span className="px-3 py-1.5 rounded-xl bg-slate-950 text-white font-semibold">
                04. Direct Flights
              </span>
              <span className="px-3 py-1.5 rounded-xl">05. Placed Stories</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 3: EDITORIAL STATEMENT WITH SCROLL-EXPANDING INLINE PHOTO PILLS
         ===================================================================== */}
      <section
        ref={pillSectionRef}
        className="py-24 sm:py-28 bg-white border-b border-slate-100"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5">
            APEX WORLD FOREIGN EMPLOYMENT AGENCIES (PVT) LTD
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-[52px] font-normal tracking-tight text-slate-950 leading-[1.22] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-3">
            <span>Take the step and explore</span>

            <motion.span
              style={{ width: pill1Width }}
              className="inline-flex h-12 sm:h-16 max-w-[44vw] sm:max-w-none rounded-full overflow-hidden align-middle shadow-md border border-slate-200 shrink-0 will-change-transform"
            >
              <motion.img
                style={{ scale: pillImgScale }}
                src="/images/hero-world-map.jpg"
                alt="Global Aviation Network"
                className="w-full h-full object-cover will-change-transform"
              />
            </motion.span>

            <span>the</span>
            <span>world</span>

            <motion.span
              style={{ width: pill2Width }}
              className="inline-flex h-12 sm:h-16 max-w-[44vw] sm:max-w-none rounded-full overflow-hidden align-middle shadow-md border border-slate-200 shrink-0 will-change-transform"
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
            Every candidate placement and foreign employer demand is verified by our Colombo technical screening desk, ensuring legal contract transparency, embassy visa compliance, and rapid airside mobilization.
          </p>
        </div>
      </section>

      {/* =====================================================================
          SCENE 4: ASYMMETRIC PHOTOREALISTIC SHOWCASE + LARGE VERTICAL METRICS
         ===================================================================== */}
      <section
        ref={featureRef}
        className="py-20 sm:py-24 bg-white border-b border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <motion.div
                style={{ y: featureImgY }}
                className="relative rounded-[26px] overflow-hidden shadow-xl border border-slate-200 aspect-[4/3] will-change-transform"
              >
                <img
                  src="/images/feature-airport.jpg"
                  alt="International Aviation Terminal & Global Workforce"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 text-white">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-white/80 font-medium">
                      Direct Aviation &amp; Consular Corridor
                    </div>
                    <div className="text-sm sm:text-base font-semibold mt-0.5">
                      Colombo (CMB) to 18+ Global Employment Hubs
                    </div>
                  </div>
                  <Link
                    href="/placed-candidates"
                    className="w-10 h-10 rounded-full bg-white text-slate-950 flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6 space-y-7">
              <div>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-tight text-slate-950 leading-[1.16]">
                  Global recruitment brings you closer to new careers, enterprises, and prosperity
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Whether you are a skilled Sri Lankan professional seeking a tax-free overseas contract or an international HR director hiring trade-tested manpower, Apex World delivers end-to-end reliability.
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-5 flex items-baseline justify-between gap-4">
                  <span className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950">
                    {stats.approvalRatePercent}%
                  </span>
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-bold text-slate-900">
                      Visa Approval &amp; SLBFE Compliance
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Verified embassy &amp; consular documentation
                    </div>
                  </div>
                </div>

                <div className="py-5 flex items-baseline justify-between gap-4">
                  <span className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950">
                    {stats.partnerCountries}+
                  </span>
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-bold text-slate-900">
                      Partner Destination Nations
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Middle East, European Union &amp; East Asia
                    </div>
                  </div>
                </div>

                <div className="py-5 flex items-baseline justify-between gap-4">
                  <span className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-950">
                    {stats.totalDeployedWorkers.toLocaleString()}+
                  </span>
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-bold text-slate-900">
                      Deployed Sri Lankan Professionals
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Engineering, Welding, Healthcare, Culinary &amp; Aviation
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 5: "EXPERIENCE OUR DESTINATIONS" STAGGERED COUNTRY BENTO GRID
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
          SCENE 6: DUAL-GATEWAY PORTAL CARDS (FOR JOB SEEKERS & FOREIGN EMPLOYERS)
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
