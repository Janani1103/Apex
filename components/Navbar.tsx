'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Menu,
  X,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';

export default function Navbar() {
  const pathname = usePathname();
  const { data } = useRealtimeData();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);

    if (latest > 80 && latest > previous) {
      setHidden(true);
      setMobileOpen(false);
    } else if (latest < previous || latest <= 80) {
      setHidden(false);
    }
  });

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const brandShort = data?.settings?.brandShortName || 'APEX AGENCIES';
  const licenseBadge = data?.settings?.slbfeLicenseNumber || 'SLBFE Lic. #3831';

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/jobs', label: 'Overseas Jobs' },
    { href: '/employers', label: 'Hire Talent' },
    { href: '/placed-candidates', label: 'Placed Stories' },
    { href: '/portal/login', label: 'Track Status' },
    { href: '/apply', label: 'Online Apply' },
    { href: '/help', label: 'Help' },
  ];

  return (
    <motion.header
      variants={{
        visible: { y: '0%' },
        hidden: { y: '-100%' },
      }}
      initial="visible"
      animate={hidden ? 'hidden' : 'visible'}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-sm'
          : 'bg-white/95 backdrop-blur-md border-b border-slate-200/60'
      }`}
    >
      {/* Top Corporate Bar */}
      <div className="bg-slate-950 text-white text-xs py-1.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-white font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
              {licenseBadge}
            </span>
            <span className="hidden md:inline text-white/30">|</span>
            <span className="hidden md:inline text-white/85">
              {data?.settings?.companyName ||
                'Apex World Foreign Employment Agencies (Pvt) Ltd'}
            </span>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="text-white/85 hidden sm:inline">
              Direct Desk:{' '}
              <strong className="text-white font-semibold">
                {data?.settings?.whatsappNumber || '+94 76 943 3869'}
              </strong>
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-white hover:text-sky-300 transition-colors font-medium"
            >
              <Lock className="w-3 h-3" />
              <span>Admin CRM</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden flex items-center justify-center p-1">
            <img
              src="/logo.jpg"
              alt="Apex Agencies Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-wider text-base sm:text-lg text-slate-950 leading-none">
              {brandShort}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-0.5">
              Apex World Foreign Employment Agencies (Pvt) Ltd
            </span>
          </div>
        </Link>

        {/* Center Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Pills */}
        <div className="hidden sm:flex items-center gap-2.5">
          <Link
            href="/employers/post-job"
            className="px-4 py-2 rounded-full text-[13px] font-semibold text-slate-900 border border-slate-300 hover:border-slate-950 transition-all"
          >
            Post Job Demand
          </Link>
          <Link
            href="/apply"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold text-white bg-slate-950 hover:bg-slate-800 transition-all"
          >
            <span>Apply Now</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="lg:hidden p-2 rounded-lg text-slate-800 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 space-y-2 shadow-xl"
          >
            {navLinks.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    active
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
