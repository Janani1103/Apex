'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Share2,
  TrendingUp,
  Users,
  MousePointerClick,
  Plus,
  RefreshCw,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  X,
  Edit3,
  BarChart3,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import AdminShell from '@/components/AdminShell';

interface SocialChannel {
  id: string;
  platform: 'Facebook' | 'TikTok' | 'Instagram' | 'LinkedIn' | 'YouTube';
  handle: string;
  followers: number;
  monthlyReach: number;
  engagementRate: number;
  leadsGenerated: number;
  growthPercent: number;
  connected: boolean;
  lastSynced: string;
}

interface SocialCampaign {
  id: string;
  name: string;
  platform: 'Facebook' | 'TikTok' | 'Instagram' | 'LinkedIn' | 'YouTube';
  targetCountry: string;
  status: 'Active' | 'Paused' | 'Completed';
  spendLkr: number;
  reach: number;
  clicks: number;
  applications: number;
}

interface SocialPayload {
  channels: SocialChannel[];
  campaigns: SocialCampaign[];
  dailyTrend: Array<{
    date: string;
    reach: number;
    engagement: number;
    leads: number;
  }>;
  integrationStatus: {
    metaConfigured: boolean;
    instagramConfigured: boolean;
    youtubeConfigured: boolean;
    tiktokConfigured: boolean;
    linkedinConfigured: boolean;
  };
}

const PLATFORM_BADGES: Record<string, string> = {
  Facebook: 'bg-blue-50 text-blue-700 border-blue-200',
  TikTok: 'bg-slate-100 text-slate-900 border-slate-300',
  Instagram: 'bg-pink-50 text-pink-700 border-pink-200',
  LinkedIn: 'bg-sky-50 text-sky-800 border-sky-200',
  YouTube: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminSocialAnalyticsPage() {
  const [social, setSocial] = useState<SocialPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<SocialChannel | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [campaignForm, setCampaignForm] = useState({
    name: '',
    platform: 'Facebook' as SocialCampaign['platform'],
    targetCountry: 'UAE',
    status: 'Active' as SocialCampaign['status'],
    spendLkr: '50000',
    reach: '45000',
    clicks: '1800',
    applications: '95',
  });

  const [channelForm, setChannelForm] = useState({
    followers: '',
    monthlyReach: '',
    engagementRate: '',
    leadsGenerated: '',
  });

  const fetchSocial = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/social-analytics', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setSocial(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSocial();
  }, [fetchSocial]);

  return (
    <AdminShell>
      {({ notify }) => {
        const channels = social?.channels || [];
        const campaigns = social?.campaigns || [];
        const dailyTrend = social?.dailyTrend || [];
        const integration = social?.integrationStatus;

        const totalFollowers = channels.reduce((sum, c) => sum + c.followers, 0);
        const totalReach = channels.reduce((sum, c) => sum + c.monthlyReach, 0);
        const totalLeads = channels.reduce((sum, c) => sum + c.leadsGenerated, 0);
        const avgEngagement =
          channels.length > 0
            ? (
                channels.reduce((sum, c) => sum + c.engagementRate, 0) /
                channels.length
              ).toFixed(1)
            : '0.0';
        const totalSpend = campaigns.reduce((sum, c) => sum + c.spendLkr, 0);
        const totalCampaignApps = campaigns.reduce(
          (sum, c) => sum + c.applications,
          0
        );
        const cpl =
          totalCampaignApps > 0 ? Math.round(totalSpend / totalCampaignApps) : 0;

        const filteredCampaigns =
          platformFilter === 'All'
            ? campaigns
            : campaigns.filter((c) => c.platform === platformFilter);

        const anyLiveApi =
          integration?.metaConfigured ||
          integration?.youtubeConfigured ||
          integration?.tiktokConfigured ||
          integration?.linkedinConfigured;

        async function handleAddCampaign(e: React.FormEvent) {
          e.preventDefault();
          setFormError('');
          setSaving(true);
          try {
            const res = await fetch('/api/admin/social-analytics', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'add_campaign',
                ...campaignForm,
              }),
            });
            const json = await res.json();
            if (!res.ok) {
              setFormError(json.error || 'Could not save campaign.');
            } else {
              setSocial((prev) => (prev ? { ...prev, ...json } : json));
              setShowCampaignModal(false);
              setCampaignForm({
                name: '',
                platform: 'Facebook',
                targetCountry: 'UAE',
                status: 'Active',
                spendLkr: '50000',
                reach: '45000',
                clicks: '1800',
                applications: '95',
              });
              notify('Social recruitment campaign logged in CRM.');
            }
          } catch {
            setFormError('Network error saving campaign.');
          } finally {
            setSaving(false);
          }
        }

        async function handleUpdateChannel(e: React.FormEvent) {
          e.preventDefault();
          if (!editingChannel) return;
          setFormError('');
          setSaving(true);
          try {
            const res = await fetch('/api/admin/social-analytics', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'update_channel',
                id: editingChannel.id,
                ...channelForm,
              }),
            });
            const json = await res.json();
            if (!res.ok) {
              setFormError(json.error || 'Could not update channel.');
            } else {
              setSocial((prev) => (prev ? { ...prev, ...json } : json));
              setEditingChannel(null);
              notify(`${editingChannel.platform} metrics updated.`);
            }
          } catch {
            setFormError('Network error updating channel.');
          } finally {
            setSaving(false);
          }
        }

        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-apex-navy">
                    Social Media &amp; Campaign Analytics
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      anyLiveApi
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-sky-50 text-apex-cobalt border-sky-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        anyLiveApi ? 'bg-emerald-500 animate-pulse' : 'bg-apex-cobalt'
                      }`}
                    />
                    {anyLiveApi ? 'Live API Connected' : 'CRM Telemetry Mode'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Track overseas candidate acquisition, reach, engagement, and cost-per-applicant across Facebook, TikTok, Instagram, LinkedIn, and YouTube.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={fetchSocial}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-apex-navy text-xs font-semibold hover:border-apex-cobalt transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowApiModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-apex-navy text-xs font-semibold hover:border-apex-cobalt transition-all"
                >
                  <KeyRound className="w-3.5 h-3.5 text-apex-cobalt" />
                  <span>Connect Live APIs</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setShowCampaignModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-apex-navy hover:bg-apex-cobalt text-white text-xs font-bold transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Campaign</span>
                </button>
              </div>
            </div>

            {/* Top 5 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-apex-cobalt flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    +14.8%
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-apex-navy mt-3">
                  {totalFollowers.toLocaleString()}
                </div>
                <div className="text-xs font-bold text-slate-800">Total Followers</div>
                <div className="text-[11px] text-slate-500">Across 5 social networks</div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-apex-cobalt flex items-center justify-center">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    30 Days
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-apex-navy mt-3">
                  {totalReach.toLocaleString()}
                </div>
                <div className="text-xs font-bold text-slate-800">Monthly Reach</div>
                <div className="text-[11px] text-slate-500">Sri Lanka &amp; GCC impressions</div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-apex-cobalt bg-sky-50 px-2 py-0.5 rounded-full">
                    Avg Rate
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-apex-navy mt-3">
                  {avgEngagement}%
                </div>
                <div className="text-xs font-bold text-slate-800">Engagement Rate</div>
                <div className="text-[11px] text-slate-500">Reels, posts &amp; job alerts</div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Qualified
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-apex-navy mt-3">
                  {totalLeads.toLocaleString()}
                </div>
                <div className="text-xs font-bold text-slate-800">Candidate Leads</div>
                <div className="text-[11px] text-slate-500">Attributed to social ads</div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                    <MousePointerClick className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                    LKR
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-apex-navy mt-3">
                  Rs. {cpl.toLocaleString()}
                </div>
                <div className="text-xs font-bold text-slate-800">Cost Per Applicant</div>
                <div className="text-[11px] text-slate-500">Across active ad spend</div>
              </div>
            </div>

            {/* Channel Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {channels.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-2xl bg-white border border-slate-200 hover:border-apex-cobalt/50 p-4 shadow-sm transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        PLATFORM_BADGES[ch.platform] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {ch.platform}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setEditingChannel(ch);
                        setChannelForm({
                          followers: String(ch.followers),
                          monthlyReach: String(ch.monthlyReach),
                          engagementRate: String(ch.engagementRate),
                          leadsGenerated: String(ch.leadsGenerated),
                        });
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-apex-cobalt hover:bg-slate-100 transition-colors"
                      title={`Edit ${ch.platform} metrics`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-500 truncate">
                      {ch.handle}
                    </div>
                    <div className="text-xl font-extrabold text-apex-navy mt-0.5">
                      {ch.followers.toLocaleString()}{' '}
                      <span className="text-[11px] font-semibold text-emerald-600">
                        +{ch.growthPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div>
                      <div className="text-slate-400">Reach</div>
                      <div className="font-bold text-slate-800">
                        {(ch.monthlyReach / 1000).toFixed(1)}k
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Job Leads</div>
                      <div className="font-bold text-apex-cobalt">
                        {ch.leadsGenerated}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                      30-DAY TRAJECTORY
                    </span>
                    <h2 className="font-bold text-base text-apex-navy">
                      Audience Reach &amp; Candidate Lead Growth
                    </h2>
                  </div>
                  <BarChart3 className="w-4 h-4 text-apex-cobalt" />
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrend}>
                      <defs>
                        <linearGradient id="apexReachGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0052CC" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#0052CC" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="reach"
                        stroke="#0052CC"
                        strokeWidth={2.5}
                        fill="url(#apexReachGrad)"
                        name="Daily Reach"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="mb-4">
                  <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                    CHANNEL ATTRIBUTION
                  </span>
                  <h2 className="font-bold text-base text-apex-navy">
                    Applicant Leads by Platform
                  </h2>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={channels}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="leadsGenerated"
                        fill="#00AEEF"
                        radius={[6, 6, 0, 0]}
                        name="Job Leads"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Active Campaigns Table */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase text-apex-cobalt font-bold">
                    CAMPAIGN PERFORMANCE
                  </span>
                  <h2 className="font-bold text-base text-apex-navy">
                    Overseas Recruitment Ad &amp; Content Campaigns
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {['All', 'Facebook', 'TikTok', 'Instagram', 'LinkedIn', 'YouTube'].map(
                    (pf) => (
                      <button
                        key={pf}
                        type="button"
                        onClick={() => setPlatformFilter(pf)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          platformFilter === pf
                            ? 'bg-apex-navy text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {pf}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                      <th className="py-3 px-3">Campaign</th>
                      <th className="py-3 px-3">Platform</th>
                      <th className="py-3 px-3">Target</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Spend (LKR)</th>
                      <th className="py-3 px-3 text-right">Reach</th>
                      <th className="py-3 px-3 text-right">Clicks</th>
                      <th className="py-3 px-3 text-right">Applications</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCampaigns.map((cmp) => (
                      <tr key={cmp.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-3 font-semibold text-apex-navy">
                          <div>{cmp.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">
                            {cmp.id}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              PLATFORM_BADGES[cmp.platform] || ''
                            }`}
                          >
                            {cmp.platform}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-medium text-slate-700">
                          {cmp.targetCountry}
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                              cmp.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : cmp.status === 'Paused'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {cmp.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-700">
                          Rs. {cmp.spendLkr.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-semibold text-slate-800">
                          {cmp.reach.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right text-slate-700">
                          {cmp.clicks.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-apex-cobalt">
                          {cmp.applications.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Log Campaign Modal */}
            {showCampaignModal && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-serif text-xl font-bold text-apex-navy">
                      Log Social Recruitment Campaign
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCampaignModal(false)}
                      className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {formError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <form onSubmit={handleAddCampaign} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-apex-navy mb-1">
                        Campaign Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={campaignForm.name}
                        onChange={(e) =>
                          setCampaignForm({ ...campaignForm, name: e.target.value })
                        }
                        placeholder="e.g. Qatar Hospitality Bulk Hiring"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Platform *
                        </label>
                        <select
                          value={campaignForm.platform}
                          onChange={(e) =>
                            setCampaignForm({
                              ...campaignForm,
                              platform: e.target.value as SocialCampaign['platform'],
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                        >
                          <option value="Facebook">Facebook</option>
                          <option value="TikTok">TikTok</option>
                          <option value="Instagram">Instagram</option>
                          <option value="LinkedIn">LinkedIn</option>
                          <option value="YouTube">YouTube</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Target Country *
                        </label>
                        <input
                          type="text"
                          required
                          value={campaignForm.targetCountry}
                          onChange={(e) =>
                            setCampaignForm({
                              ...campaignForm,
                              targetCountry: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Ad Spend (LKR) *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={campaignForm.spendLkr}
                          onChange={(e) =>
                            setCampaignForm({
                              ...campaignForm,
                              spendLkr: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Reach *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={campaignForm.reach}
                          onChange={(e) =>
                            setCampaignForm({ ...campaignForm, reach: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Clicks *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={campaignForm.clicks}
                          onChange={(e) =>
                            setCampaignForm({ ...campaignForm, clicks: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Job Applications *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={campaignForm.applications}
                          onChange={(e) =>
                            setCampaignForm({
                              ...campaignForm,
                              applications: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="pt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCampaignModal(false)}
                        className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-xl bg-apex-navy text-white font-bold hover:bg-apex-cobalt"
                      >
                        {saving ? 'Saving...' : 'Save Campaign'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Edit Channel Metrics Modal */}
            {editingChannel && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-serif text-xl font-bold text-apex-navy">
                      Update {editingChannel.platform} Metrics
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingChannel(null)}
                      className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateChannel} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Followers *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={channelForm.followers}
                          onChange={(e) =>
                            setChannelForm({ ...channelForm, followers: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Monthly Reach *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={channelForm.monthlyReach}
                          onChange={(e) =>
                            setChannelForm({
                              ...channelForm,
                              monthlyReach: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Engagement (%) *
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          min={0}
                          max={100}
                          value={channelForm.engagementRate}
                          onChange={(e) =>
                            setChannelForm({
                              ...channelForm,
                              engagementRate: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-apex-navy mb-1">
                          Job Leads *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={channelForm.leadsGenerated}
                          onChange={(e) =>
                            setChannelForm({
                              ...channelForm,
                              leadsGenerated: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="pt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingChannel(null)}
                        className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-xl bg-apex-navy text-white font-bold hover:bg-apex-cobalt"
                      >
                        {saving ? 'Updating...' : 'Save Metrics'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Connect Live APIs Modal */}
            {showApiModal && (
              <div className="fixed inset-0 z-50 bg-apex-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-serif text-xl font-bold text-apex-navy">
                      Connect Live Social Media APIs
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowApiModal(false)}
                      className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    This CRM panel already supports live automatic syncing. Add the credentials below to your{' '}
                    <code className="px-1.5 py-0.5 bg-slate-100 rounded">.env.local</code> file to switch each platform from CRM Telemetry Mode to Live API Sync:
                  </p>
                  <div className="space-y-2.5 text-xs">
                    {[
                      {
                        label: 'Facebook & Instagram (Meta Graph API)',
                        env: 'META_ACCESS_TOKEN, META_PAGE_ID, IG_BUSINESS_ACCOUNT_ID',
                        ok: integration?.metaConfigured,
                      },
                      {
                        label: 'YouTube Channel (YouTube Data API v3)',
                        env: 'YOUTUBE_API_KEY, YOUTUBE_CHANNEL_ID',
                        ok: integration?.youtubeConfigured,
                      },
                      {
                        label: 'TikTok Business Account',
                        env: 'TIKTOK_ACCESS_TOKEN',
                        ok: integration?.tiktokConfigured,
                      },
                      {
                        label: 'LinkedIn Company Page',
                        env: 'LINKEDIN_ACCESS_TOKEN',
                        ok: integration?.linkedinConfigured,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-bold text-apex-navy">{row.label}</div>
                          <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                            {row.env}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                            row.ok
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {row.ok ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Connected
                            </>
                          ) : (
                            'Needs Key'
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowApiModal(false)}
                      className="px-5 py-2 rounded-xl bg-apex-navy text-white text-xs font-bold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </AdminShell>
  );
}
