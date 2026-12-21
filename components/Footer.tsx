'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
  Lock,
  Globe2,
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';
import { buildWhatsAppLink } from '@/lib/whatsapp';

type CountryFlagItem = {
  code: string;
  name: string;
};

function CountryFlagSvg({ code }: { code: string }) {
  switch (code) {
    case 'AE':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#00732F" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#000000" />
          <rect width="6.5" height="16" x="0" y="0" fill="#FF0000" />
        </svg>
      );
    case 'QA':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#8D1B3D" />
          <polygon points="0,0 7,0 9,1.6 7,3.2 9,4.8 7,6.4 9,8 7,9.6 9,11.2 7,12.8 9,14.4 7,16 0,16" fill="#FFFFFF" />
        </svg>
      );
    case 'SA':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#006C35" />
          <rect x="6" y="5.5" width="12" height="2" rx="1" fill="#FFFFFF" opacity="0.9" />
          <rect x="5" y="10" width="14" height="1.4" rx="0.7" fill="#FFFFFF" />
        </svg>
      );
    case 'KW':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#007A3D" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#CE1126" />
          <polygon points="0,0 7,5.33 7,10.67 0,16" fill="#000000" />
        </svg>
      );
    case 'OM':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#FFFFFF" />
          <rect width="24" height="5.34" y="5.33" fill="#DB161B" />
          <rect width="24" height="5.33" y="10.67" fill="#008000" />
          <rect width="6.5" height="16" fill="#DB161B" />
        </svg>
      );
    case 'BH':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#CE1126" />
          <polygon points="0,0 6.5,0 9,2 6.5,4 9,6 6.5,8 9,10 6.5,12 9,14 6.5,16 0,16" fill="#FFFFFF" />
        </svg>
      );
    case 'RO':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="8" height="16" x="0" fill="#002B7F" />
          <rect width="8" height="16" x="8" fill="#FCD116" />
          <rect width="8" height="16" x="16" fill="#CE1126" />
        </svg>
      );
    case 'JP':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.5" fill="#BC002D" />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="8" y="0" fill="#FFFFFF" />
          <rect width="24" height="8" y="8" fill="#DC143C" />
        </svg>
      );
    case 'HR':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#FF0000" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#171796" />
          <rect x="10" y="5" width="4" height="5" fill="#FF0000" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#000000" />
          <rect width="24" height="5.34" y="5.33" fill="#DD0000" />
          <rect width="24" height="5.33" y="10.67" fill="#FFCE00" />
        </svg>
      );
    case 'MT':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="12" height="16" x="0" fill="#FFFFFF" />
          <rect width="12" height="16" x="12" fill="#CF142B" />
          <rect x="2" y="2" width="3" height="3" fill="#94A3B8" />
        </svg>
      );
    case 'SG':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="8" y="0" fill="#EF3340" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF" />
          <circle cx="6.3" cy="4" r="1.8" fill="#EF3340" />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="3.8" fill="#CD2E3A" />
          <path d="M12,8 A3.8,3.8 0 0,1 12,11.8 A3.8,3.8 0 0,1 8.2,8 Z" fill="#0047A0" />
        </svg>
      );
    case 'MY':
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="2.3" y="0" fill="#CC0001" />
          <rect width="24" height="2.3" y="4.6" fill="#CC0001" />
          <rect width="24" height="2.3" y="9.2" fill="#CC0001" />
          <rect width="24" height="2.3" y="13.7" fill="#CC0001" />
          <rect width="12" height="9.2" fill="#010066" />
          <circle cx="5.5" cy="4.6" r="2.3" fill="#FFCC00" />
        </svg>
      );
    case 'LK':
    default:
      return (
        <svg viewBox="0 0 24 16" className="w-4 h-2.5 rounded-[2px] shrink-0 shadow-sm" aria-hidden="true">
          <rect width="24" height="16" fill="#FFBE29" />
          <rect x="1.2" y="1.2" width="2.8" height="13.6" fill="#00534E" />
          <rect x="4" y="1.2" width="2.8" height="13.6" fill="#EB7400" />
          <rect x="8" y="1.2" width="14.8" height="13.6" fill="#8D153A" />
          {/* Four corner Bo leaves */}
          <circle cx="9.2" cy="2.4" r="0.65" fill="#FFBE29" />
          <circle cx="21.6" cy="2.4" r="0.65" fill="#FFBE29" />
          <circle cx="9.2" cy="13.6" r="0.65" fill="#FFBE29" />
          <circle cx="21.6" cy="13.6" r="0.65" fill="#FFBE29" />
          {/* Golden Lion with sword */}
          <path
            d="M12.2 4.4 L12.8 4.4 L12.8 7.5 L12.2 7.5 Z M13.1 6.2 C14.1 5.6 15.8 5.5 17.3 6.2 C18.2 6.6 18.8 7.4 18.7 8.4 C18.6 9.3 18.1 10.1 18.6 11.4 L17.6 11.4 L17.3 9.7 L15.5 9.7 L15.1 11.4 L14.1 11.4 L14.4 9.5 C13.7 9.1 13.3 8.4 13.1 7.6 Z"
            fill="#FFBE29"
          />
          <circle cx="14.2" cy="5.7" r="1.05" fill="#FFBE29" />
          <path d="M18.6 7.4 C19.8 6.4 20.1 5.0 19.3 4.4" stroke="#FFBE29" strokeWidth="0.9" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}

const FLAG_ROW_LEFT: CountryFlagItem[] = [
  { code: 'AE', name: 'UAE' },
  { code: 'QA', name: 'Qatar' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'OM', name: 'Oman' },
  { code: 'BH', name: 'Bahrain' },
  { code: 'SG', name: 'Singapore' },
  { code: 'LK', name: 'Sri Lanka' },
];

const FLAG_ROW_RIGHT: CountryFlagItem[] = [
  { code: 'RO', name: 'Romania' },
  { code: 'JP', name: 'Japan' },
  { code: 'PL', name: 'Poland' },
  { code: 'DE', name: 'Germany' },
  { code: 'HR', name: 'Croatia' },
  { code: 'MT', name: 'Malta' },
  { code: 'KR', name: 'South Korea' },
  { code: 'MY', name: 'Malaysia' },
];

export default function Footer() {
  const pathname = usePathname();
  const { data } = useRealtimeData();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const settings = data?.settings;
  const whatsappNumber = settings?.whatsappNumber || '+94 76 943 3869';

  return (
    <footer className="bg-apex-navy text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Column 1: Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-white p-1.5 flex items-center justify-center shrink-0">
                <img
                  src="/logo.jpg"
                  alt="Apex Agencies Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-serif font-bold text-base tracking-wide text-white">
                  {settings?.brandShortName || 'APEX AGENCIES'}
                </div>
                <div className="text-[11px] text-apex-blue font-medium leading-tight">
                  {settings?.companyName ||
                    'Apex World Foreign Employment Agencies (Pvt) Ltd'}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              SLBFE-licensed international recruitment agency connecting trade-tested Sri Lankan professionals with verified employers across the Middle East, Europe, and East Asia.
            </p>

            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-[11px] text-apex-blue font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {settings?.slbfeLicenseNumber || 'SLBFE Lic. #3831'}
              </span>
            </div>
          </div>

          {/* Column 2: Job Seekers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-apex-blue">
              Job Seekers
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Browse Overseas Jobs
                </Link>
              </li>
              <li>
                <Link href="/apply" className="hover:text-white transition-colors">
                  Apply Online
                </Link>
              </li>
              <li>
                <Link href="/placed-candidates" className="hover:text-white transition-colors">
                  Success Stories
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-white transition-colors">
                  Visa & Application Help
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Employers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-apex-blue">
              Employers
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/employers" className="hover:text-white transition-colors">
                  Browse Talent Pool
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Partner With Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-apex-blue">
              Contact Us
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-apex-blue shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {settings?.officeAddress ||
                    'No. 412, Galle Road, Colombo 03, Sri Lanka'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <a
                  href={buildWhatsAppLink(
                    whatsappNumber,
                    'Hello Apex World Foreign Employment Agencies!'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white font-medium hover:text-apex-blue transition-colors"
                >
                  {whatsappNumber}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-apex-blue shrink-0" />
                <span>{settings?.officeEmail || 'careers@apexworldagencies.com'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {settings?.workingHours || 'Mon – Sat: 8:30 AM – 5:30 PM'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Destination Corridor */}
        <div className="py-6 border-b border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Globe2 className="w-4 h-4 text-apex-blue" />
            <span className="text-xs font-bold uppercase tracking-widest text-apex-blue">
              We Deploy To
            </span>
          </div>
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-apex-navy to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-apex-navy to-transparent z-10" />
            <div className="animate-marquee-left">
              {[...FLAG_ROW_LEFT, ...FLAG_ROW_LEFT, ...FLAG_ROW_LEFT, ...FLAG_ROW_LEFT].map((item, idx) => (
                <span
                  key={`left-${item.code}-${idx}`}
                  className="mr-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-medium text-slate-300 shrink-0"
                >
                  <CountryFlagSvg code={item.code} />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()}{' '}
            <strong className="text-white">
              {settings?.companyName ||
                'Apex World Foreign Employment Agencies (Pvt) Ltd'}
            </strong>
            . All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/login"
              className="text-apex-blue hover:text-white transition-colors inline-flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Staff Login</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
