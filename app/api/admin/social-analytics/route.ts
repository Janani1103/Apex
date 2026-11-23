import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getSessionFromRequest } from '@/lib/auth';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const DB_PATH = path.join(process.cwd(), 'data', 'apex-db.json');

export interface SocialChannelMetric {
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

export interface SocialCampaign {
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

export interface SocialAnalyticsStore {
  channels: SocialChannelMetric[];
  campaigns: SocialCampaign[];
  dailyTrend: Array<{
    date: string;
    reach: number;
    engagement: number;
    leads: number;
  }>;
}

const DEFAULT_SOCIAL_DATA: SocialAnalyticsStore = {
  channels: [
    {
      id: 'fb-apex',
      platform: 'Facebook',
      handle: '@ApexWorldAgenciesSL',
      followers: 48200,
      monthlyReach: 184500,
      engagementRate: 4.8,
      leadsGenerated: 412,
      growthPercent: 14.2,
      connected: false,
      lastSynced: new Date().toISOString(),
    },
    {
      id: 'tt-apex',
      platform: 'TikTok',
      handle: '@apexworld.careers',
      followers: 31600,
      monthlyReach: 246000,
      engagementRate: 7.4,
      leadsGenerated: 358,
      growthPercent: 22.8,
      connected: false,
      lastSynced: new Date().toISOString(),
    },
    {
      id: 'ig-apex',
      platform: 'Instagram',
      handle: '@apexworld.sl',
      followers: 19400,
      monthlyReach: 78200,
      engagementRate: 3.9,
      leadsGenerated: 146,
      growthPercent: 9.5,
      connected: false,
      lastSynced: new Date().toISOString(),
    },
    {
      id: 'li-apex',
      platform: 'LinkedIn',
      handle: 'Apex World Foreign Employment',
      followers: 11200,
      monthlyReach: 41800,
      engagementRate: 5.2,
      leadsGenerated: 129,
      growthPercent: 11.4,
      connected: false,
      lastSynced: new Date().toISOString(),
    },
    {
      id: 'yt-apex',
      platform: 'YouTube',
      handle: 'Apex World Global Careers',
      followers: 8950,
      monthlyReach: 34200,
      engagementRate: 6.1,
      leadsGenerated: 84,
      growthPercent: 16.0,
      connected: false,
      lastSynced: new Date().toISOString(),
    },
  ],
  campaigns: [
    {
      id: 'CMP-2026-01',
      name: 'UAE HVAC & Chiller Technicians Drive',
      platform: 'Facebook',
      targetCountry: 'UAE',
      status: 'Active',
      spendLkr: 85000,
      reach: 94200,
      clicks: 3840,
      applications: 214,
    },
    {
      id: 'CMP-2026-02',
      name: 'Romania 6G Welders Trade-Test Reel',
      platform: 'TikTok',
      targetCountry: 'Romania (EU)',
      status: 'Active',
      spendLkr: 62000,
      reach: 168000,
      clicks: 5120,
      applications: 276,
    },
    {
      id: 'CMP-2026-03',
      name: 'Japan SSW Caregiver Info Session',
      platform: 'YouTube',
      targetCountry: 'Japan',
      status: 'Active',
      spendLkr: 40000,
      reach: 28400,
      clicks: 1420,
      applications: 84,
    },
    {
      id: 'CMP-2026-04',
      name: 'GCC Corporate Employer Partnership',
      platform: 'LinkedIn',
      targetCountry: 'Qatar & KSA',
      status: 'Active',
      spendLkr: 75000,
      reach: 31500,
      clicks: 980,
      applications: 62,
    },
    {
      id: 'CMP-2026-05',
      name: '5-Star Resort Chefs Doha Hiring',
      platform: 'Instagram',
      targetCountry: 'Qatar',
      status: 'Completed',
      spendLkr: 48000,
      reach: 52100,
      clicks: 2150,
      applications: 118,
    },
  ],
  dailyTrend: [
    { date: 'Day 1', reach: 14200, engagement: 890, leads: 28 },
    { date: 'Day 5', reach: 16800, engagement: 1040, leads: 34 },
    { date: 'Day 10', reach: 19400, engagement: 1290, leads: 41 },
    { date: 'Day 15', reach: 22100, engagement: 1520, leads: 48 },
    { date: 'Day 20', reach: 25600, engagement: 1780, leads: 56 },
    { date: 'Day 25', reach: 28900, engagement: 2010, leads: 64 },
    { date: 'Day 30', reach: 31400, engagement: 2240, leads: 71 },
  ],
};

function readDb(): Record<string, any> {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeDb(db: Record<string, any>) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

async function tryFetchLiveConnectors(store: SocialAnalyticsStore): Promise<SocialAnalyticsStore> {
  const next: SocialAnalyticsStore = JSON.parse(JSON.stringify(store));

  // Optional Live Meta Graph API (Facebook Page)
  const metaToken = process.env.META_ACCESS_TOKEN;
  const metaPageId = process.env.META_PAGE_ID;
  if (metaToken && metaPageId) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${encodeURIComponent(metaPageId)}?fields=followers_count,fan_count,name&access_token=${encodeURIComponent(metaToken)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const json = await res.json();
        const fb = next.channels.find((c) => c.platform === 'Facebook');
        if (fb && (json.followers_count || json.fan_count)) {
          fb.followers = Number(json.followers_count || json.fan_count);
          fb.connected = true;
          fb.lastSynced = new Date().toISOString();
        }
      }
    } catch {
      // Keep stored metrics if Meta API is unreachable
    }
  }

  // Optional Live YouTube Data API v3
  const ytKey = process.env.YOUTUBE_API_KEY;
  const ytChannel = process.env.YOUTUBE_CHANNEL_ID;
  if (ytKey && ytChannel) {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(ytChannel)}&key=${encodeURIComponent(ytKey)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const json = await res.json();
        const stats = json?.items?.[0]?.statistics;
        const yt = next.channels.find((c) => c.platform === 'YouTube');
        if (yt && stats) {
          yt.followers = Number(stats.subscriberCount || yt.followers);
          yt.monthlyReach = Number(stats.viewCount || yt.monthlyReach);
          yt.connected = true;
          yt.lastSynced = new Date().toISOString();
        }
      }
    } catch {
      // Keep stored metrics if YouTube API is unreachable
    }
  }

  return next;
}

const CreateCampaignSchema = z.object({
  action: z.literal('add_campaign'),
  name: z.string().trim().min(3).max(140),
  platform: z.enum(['Facebook', 'TikTok', 'Instagram', 'LinkedIn', 'YouTube']),
  targetCountry: z.string().trim().min(2).max(60),
  status: z.enum(['Active', 'Paused', 'Completed']).default('Active'),
  spendLkr: z.coerce.number().min(0).max(50000000),
  reach: z.coerce.number().int().min(0).max(100000000),
  clicks: z.coerce.number().int().min(0).max(10000000),
  applications: z.coerce.number().int().min(0).max(1000000),
});

const UpdateChannelSchema = z.object({
  action: z.literal('update_channel'),
  id: z.string().min(2),
  followers: z.coerce.number().int().min(0),
  monthlyReach: z.coerce.number().int().min(0),
  engagementRate: z.coerce.number().min(0).max(100),
  leadsGenerated: z.coerce.number().int().min(0),
});

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = readDb();
  let store: SocialAnalyticsStore = db.socialAnalytics || DEFAULT_SOCIAL_DATA;
  if (!db.socialAnalytics) {
    db.socialAnalytics = store;
    writeDb(db);
  }

  store = await tryFetchLiveConnectors(store);

  const integrationStatus = {
    metaConfigured: Boolean(process.env.META_ACCESS_TOKEN && process.env.META_PAGE_ID),
    instagramConfigured: Boolean(process.env.META_ACCESS_TOKEN && process.env.IG_BUSINESS_ACCOUNT_ID),
    youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_CHANNEL_ID),
    tiktokConfigured: Boolean(process.env.TIKTOK_ACCESS_TOKEN),
    linkedinConfigured: Boolean(process.env.LINKEDIN_ACCESS_TOKEN),
  };

  return NextResponse.json({
    ...store,
    integrationStatus,
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const db = readDb();
  const store: SocialAnalyticsStore = db.socialAnalytics || JSON.parse(JSON.stringify(DEFAULT_SOCIAL_DATA));

  if (body.action === 'add_campaign') {
    const parsed = CreateCampaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const { action: _a, ...campaignData } = parsed.data;
    const newCampaign: SocialCampaign = {
      id: `CMP-${new Date().getFullYear()}-${String(store.campaigns.length + 1).padStart(2, '0')}`,
      ...campaignData,
    };
    store.campaigns.unshift(newCampaign);
    db.socialAnalytics = store;
    writeDb(db);
    return NextResponse.json({ campaign: newCampaign, ...store }, { status: 201 });
  }

  if (body.action === 'update_channel') {
    const parsed = UpdateChannelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const target = store.channels.find((c) => c.id === parsed.data.id);
    if (!target) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
    }

    target.followers = parsed.data.followers;
    target.monthlyReach = parsed.data.monthlyReach;
    target.engagementRate = parsed.data.engagementRate;
    target.leadsGenerated = parsed.data.leadsGenerated;
    target.lastSynced = new Date().toISOString();

    db.socialAnalytics = store;
    writeDb(db);
    return NextResponse.json({ channel: target, ...store });
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
}
