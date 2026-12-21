'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Inbox,
  ShieldAlert,
  Settings,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Radio,
  FileCheck2,
  Share2,
  Menu,
  X,
  KeyRound,
  UserCog,
} from 'lucide-react';
import { useRealtimeData } from './RealtimeProvider';

export interface AdminOverviewData {
  session: {
    userId: string;
    name: string;
    email: string;
    role: 'SUPER_ADMIN' | 'STAFF';
  };
  kpis: {
    totalWorkers: number;
    availableTalent: number;
    deployedWorkers: number;
    pendingApplications: number;
    employerRequests: number;
    pendingJobApprovals: number;
    missingDocsCount: number;
  };
  charts: {
    workersByCountry: Array<{ country: string; count: number }>;
    workersByStatus: Array<{ status: string; count: number }>;
    visaPipeline: Array<{ stage: string; count: number }>;
    workersByCategory: Array<{ category: string; count: number }>;
  };
  workers: any[];
  jobs: any[];
  applications: any[];
  employerRequests: any[];
  auditLogs: any[];
  settings: any;
  visaInquiries: any[];
}

// Persistent client memory cache so navigating between /admin/* tabs takes 0ms!
let cachedAdminOverview: AdminOverviewData | null = null;

export default function AdminShell({
  children,
}: {
  children: (props: {
    adminData: AdminOverviewData;
    reloadAdmin: () => Promise<void>;
    mutateAdmin: (updater: (prev: AdminOverviewData) => AdminOverviewData) => void;
    notify: (msg: string) => void;
  }) => React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { refreshData: refreshPublicData } = useRealtimeData();

  const [adminData, setAdminData] = useState<AdminOverviewData | null>(
    cachedAdminOverview
  );
  const [loading, setLoading] = useState(!cachedAdminOverview);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const mutateAdmin = useCallback(
    (updater: (prev: AdminOverviewData) => AdminOverviewData) => {
      setAdminData((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        cachedAdminOverview = next;
        return next;
      });
    },
    []
  );

  const reloadAdmin = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401) {
        cachedAdminOverview = null;
        router.push('/admin/login');
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as AdminOverviewData;
        cachedAdminOverview = json;
        setAdminData(json);
      }
    } catch (e) {
      console.error('Admin reload error:', e);
    } finally {
      setLoading(false);
    }
    // Sync public store in background without blocking UI
    refreshPublicData();
    try {
      const bc = new BroadcastChannel('apex-realtime');
      bc.postMessage('sync');
      bc.close();
      localStorage.setItem('apex_realtime_ping', String(Date.now()));
    } catch {
      // Ignore if BroadcastChannel/localStorage unavailable
    }
  }, [router, refreshPublicData]);

  useEffect(() => {
    reloadAdmin();
  }, [reloadAdmin]);

  async function handleLogout() {
    cachedAdminOverview = null;
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  if (loading && !adminData) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white p-1.5 mx-auto animate-pulse">
            <img
              src="/logo.jpg"
              alt="Apex"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="text-xs font-mono uppercase tracking-widest text-apex-blue">
            Loading Admin CRM...
          </div>
        </div>
      </div>
    );
  }

  if (!adminData) return null;

  const navItems = [
    { href: '/admin', label: 'Executive Dashboard', icon: LayoutDashboard },
    {
      href: '/admin/workers',
      label: 'Master Worker Registry',
      icon: Users,
      badge: adminData.workers.length,
    },
    {
      href: '/admin/visa-inquiries',
      label: 'Visa Inquiries & Portal 4',
      icon: FileCheck2,
      badge: (adminData.visaInquiries || []).length,
    },
    {
      href: '/admin/jobs',
      label: 'Jobs & Employer Demands',
      icon: Briefcase,
      badge:
        adminData.jobs.filter((j) => j.status === 'Pending Approval').length > 0
          ? `${
              adminData.jobs.filter((j) => j.status === 'Pending Approval')
                .length
            } Pending`
          : undefined,
      alert:
        adminData.jobs.filter((j) => j.status === 'Pending Approval').length >
        0,
    },
    {
      href: '/admin/requests',
      label: 'Applications & Inquiries',
      icon: Inbox,
      badge:
        adminData.applications.filter((a) => a.status !== 'Converted').length +
        adminData.employerRequests.length,
    },
    {
      href: '/admin/social-analytics',
      label: 'Social Media Analytics',
      icon: Share2,
    },
    {
      href: '/admin/audit-logs',
      label: 'Security Audit Trail',
      icon: ShieldAlert,
    },
    ...(adminData.session.role === 'SUPER_ADMIN'
      ? [
          {
            href: '/admin/users',
            label: 'Users & Session Control',
            icon: UserCog,
          },
        ]
      : []),
    {
      href: '/admin/settings/security',
      label: '2FA & Account Security',
      icon: KeyRound,
    },
    {
      href: '/admin/settings',
      label: 'Dynamic Site Settings',
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Mobile Top Bar for iOS & Android Officers */}
      <div className="lg:hidden bg-apex-navy text-white px-4 py-3 flex items-center justify-between border-b border-white/10 sticky top-0 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
            <img
              src="/logo.jpg"
              alt="Apex Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-serif font-bold text-sm tracking-wider text-white truncate">
              APEX WORLD CRM
            </div>
            <div className="text-[11px] text-apex-blue truncate">
              {adminData.session.name}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle CRM Menu"
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Left Enterprise Sidebar (Collapsible on Mobile, Permanent on Desktop) */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex lg:w-72 bg-apex-navy text-white flex-col justify-between shrink-0 border-r border-white/10`}
      >
        <div>
          <div className="hidden lg:flex p-5 border-b border-white/10 items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
              <img
                src="/logo.jpg"
                alt="Apex Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-serif font-bold text-sm tracking-wider text-white">
                APEX WORLD CRM
              </div>
              <div className="text-[11px] text-apex-blue font-mono flex items-center gap-1">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                <span>Live Sync Active</span>
              </div>
            </div>
          </div>

          <div className="p-4 mx-4 mt-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-slate-400">
                AUTHENTICATED OFFICER
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  adminData.session.role === 'SUPER_ADMIN'
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    : 'bg-apex-blue/20 text-apex-blue border border-apex-blue/40'
                }`}
              >
                {adminData.session.role}
              </span>
            </div>
            <div className="font-bold text-xs text-white mt-1 truncate">
              {adminData.session.name}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {adminData.session.email}
            </div>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-apex-blue text-apex-navy font-bold shadow-md'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        item.alert
                          ? 'bg-amber-400 text-apex-navy'
                          : active
                          ? 'bg-apex-navy text-white'
                          : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-all"
          >
            <span>Open Live Public Website</span>
            <ExternalLink className="w-3.5 h-3.5 text-apex-blue" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-semibold transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">
              <strong>
                {adminData.settings?.companyName ||
                  'Apex World Foreign Employment Agencies (Pvt) Ltd'}
              </strong>{' '}
              • Office WhatsApp:{' '}
              <strong className="text-apex-cobalt">
                {adminData.settings?.whatsappNumber || '+94 76 943 3869'}
              </strong>
            </span>
          </div>

          {toast && (
            <div className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-md">
              {toast}
            </div>
          )}
        </header>

        <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
          {children({ adminData, reloadAdmin, mutateAdmin, notify })}
        </div>
      </div>
    </div>
  );
}
