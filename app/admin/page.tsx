'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Plane,
  Inbox,
  Building2,
  FileWarning,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import AdminShell from '@/components/AdminShell';

const CHART_COLORS = ['#0052CC', '#00AEEF', '#10B981', '#F59E0B', '#6366F1'];

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      {({ adminData }) => {
        const { kpis, charts, workers, applications, employerRequests } = adminData;

        const kpiCards = [
          {
            label: 'Total Master Workers',
            value: kpis.totalWorkers,
            sub: 'Registered in CRM',
            icon: Users,
            color: 'bg-blue-50 text-apex-cobalt',
            href: '/admin/workers',
          },
          {
            label: 'Live Available Talent',
            value: kpis.availableTalent,
            sub: 'Visible on /employers',
            icon: UserCheck,
            color: 'bg-emerald-50 text-emerald-700',
            href: '/admin/workers',
          },
          {
            label: 'Deployed Workers',
            value: kpis.deployedWorkers,
            sub: 'Overseas placements',
            icon: Plane,
            color: 'bg-amber-50 text-amber-700',
            href: '/admin/workers',
          },
          {
            label: 'Pending Applications',
            value: kpis.pendingApplications,
            sub: 'Ready for 1-click convert',
            icon: Inbox,
            color: 'bg-purple-50 text-purple-700',
            href: '/admin/requests',
          },
          {
            label: 'Employer Inquiries',
            value: kpis.employerRequests,
            sub: `${kpis.pendingJobApprovals} job demands pending`,
            icon: Building2,
            color: 'bg-sky-50 text-sky-700',
            href: '/admin/requests',
          },
        ];

        return (
          <div className="space-y-6">
            {/* Page Title */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                  Executive Dashboard &amp; Real-Time Analytics
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live workforce overview, visa processing pipeline, and incoming recruitment queues.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  href="/admin/workers"
                  className="px-4 py-2 rounded-xl bg-apex-navy text-white text-xs font-bold hover:bg-apex-cobalt transition-all"
                >
                  Manage Worker Registry
                </Link>
                <Link
                  href="/admin/jobs"
                  className="px-4 py-2 rounded-xl bg-apex-blue text-apex-navy text-xs font-bold hover:bg-sky-300 transition-all"
                >
                  Review Job Demands ({kpis.pendingJobApprovals})
                </Link>
                <Link
                  href="/admin/social-analytics"
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-apex-navy text-xs font-bold hover:border-apex-cobalt transition-all"
                >
                  Social Analytics
                </Link>
              </div>
            </div>

            {/* 5 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {kpiCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.label}
                    href={card.href}
                    className="rounded-2xl bg-white border border-slate-200 hover:border-apex-cobalt p-5 shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="mt-4">
                      <div className="font-serif text-3xl font-bold text-apex-navy">
                        {card.value}
                      </div>
                      <div className="text-xs font-bold text-slate-700 mt-0.5">
                        {card.label}
                      </div>
                      <div className="text-[11px] text-slate-400">{card.sub}</div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Interactive Recharts Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bar Chart: Workers by Country */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                      GEOGRAPHIC DISTRIBUTION
                    </span>
                    <h2 className="font-bold text-base text-apex-navy">
                      Workers by Destination Country
                    </h2>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.workersByCountry}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="country" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        fill="#0052CC"
                        radius={[6, 6, 0, 0]}
                        name="Workers"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart: Workers by Availability Status */}
              <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="mb-4">
                  <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                    TALENT POOL BREAKDOWN
                  </span>
                  <h2 className="font-bold text-base text-apex-navy">
                    Workers by Availability &amp; Deployment Status
                  </h2>
                </div>
                <div className="h-64 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.workersByStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={85}
                        paddingAngle={4}
                        label={({ status, count }) => `${status}: ${count}`}
                      >
                        {charts.workersByStatus.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Second Row: Visa Process Pipeline + Upcoming Deployments & Pending Docs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Visa Process Pipeline Bar Chart */}
              <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="mb-4">
                  <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                    EMBASSY &amp; CONSULAR TRACKING
                  </span>
                  <h2 className="font-bold text-base text-apex-navy">
                    Visa Processing Pipeline
                  </h2>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.visaPipeline} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        dataKey="stage"
                        type="category"
                        width={100}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        fill="#00AEEF"
                        radius={[0, 6, 6, 0]}
                        name="Candidates"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Incoming Queue & Document Compliance Overview */}
              <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                        LIVE INCOMING ACTIVITY
                      </span>
                      <h2 className="font-bold text-base text-apex-navy">
                        Recent Applications &amp; Employer Requests
                      </h2>
                    </div>
                    <Link
                      href="/admin/requests"
                      className="text-xs font-bold text-apex-cobalt hover:underline"
                    >
                      Open Inbox →
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {applications.slice(0, 2).map((app: any) => (
                      <div
                        key={app.applicationId}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-bold text-apex-cobalt">
                            {app.applicationId}
                          </span>{' '}
                          • <strong>{app.fullName}</strong> ({app.jobCategory})
                        </div>
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-apex-cobalt font-semibold text-[11px]">
                          {app.preferredCountry}
                        </span>
                      </div>
                    ))}

                    {employerRequests.slice(0, 2).map((req: any) => (
                      <div
                        key={req.requestId}
                        className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-bold text-amber-800">
                            {req.requestId}
                          </span>{' '}
                          • <strong>{req.companyName}</strong> requested{' '}
                          <strong>{req.workerId}</strong>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold text-[11px]">
                          {req.country}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    {workers.filter((w) => w.documentsReceived).length} of{' '}
                    {workers.length} Workers Document-Complete
                  </span>
                  {kpis.missingDocsCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                      <FileWarning className="w-4 h-4" />
                      {kpis.missingDocsCount} Pending Docs
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </AdminShell>
  );
}
