'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  INITIAL_SITE_SETTINGS,
  INITIAL_WORKERS,
  INITIAL_JOBS,
} from '@/lib/seedData';

export interface PublicBootstrapData {
  version: number;
  settings: {
    companyName: string;
    brandShortName: string;
    tagline: string;
    slbfeLicenseNumber: string;
    whatsappNumber: string;
    officePhone: string;
    officeEmail: string;
    officeAddress: string;
    workingHours: string;
    socialLinks: {
      facebook: string;
      linkedin: string;
      instagram: string;
      youtube: string;
    };
    trustMetrics: {
      totalDeployedWorkers: number;
      partnerCountries: number;
      approvalRatePercent: number;
      yearsOfExcellence: number;
    };
  };
  workers: any[];
  jobs: any[];
  placedCandidates: any[];
  liveStats: {
    totalDeployedWorkers: number;
    partnerCountries: number;
    activeVacanciesCount: number;
    availableVerifiedTalent: number;
    approvalRatePercent: number;
  };
}

interface RealtimeContextValue {
  data: PublicBootstrapData;
  loading: boolean;
  lastEventSummary: string | null;
  refreshData: () => Promise<void>;
}

const INITIAL_AVAILABLE_WORKERS = INITIAL_WORKERS.filter(
  (w) => w.visibleOnWebsite && w.availabilityStatus === 'Available'
).map((w) => {
  const parts = w.name.trim().split(' ');
  const publicDisplayName =
    parts.length > 1
      ? `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`
      : parts[0];
  return { ...w, publicDisplayName };
});

const INITIAL_PLACED_WORKERS = INITIAL_WORKERS.filter(
  (w) => w.availabilityStatus === 'Deployed' && w.showInSuccessStories
).map((w) => {
  const parts = w.name.trim().split(' ');
  const publicDisplayName =
    parts.length > 1
      ? `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`
      : parts[0];
  return { ...w, publicDisplayName };
});

const INITIAL_ACTIVE_JOBS = INITIAL_JOBS.filter((j) => j.status === 'Active');

const INSTANT_BOOTSTRAP_FALLBACK: PublicBootstrapData = {
  version: 1,
  settings: INITIAL_SITE_SETTINGS,
  workers: INITIAL_AVAILABLE_WORKERS,
  jobs: INITIAL_ACTIVE_JOBS,
  placedCandidates: INITIAL_PLACED_WORKERS,
  liveStats: {
    totalDeployedWorkers:
      INITIAL_SITE_SETTINGS.trustMetrics.totalDeployedWorkers +
      INITIAL_PLACED_WORKERS.length,
    partnerCountries: INITIAL_SITE_SETTINGS.trustMetrics.partnerCountries,
    activeVacanciesCount: INITIAL_ACTIVE_JOBS.reduce(
      (acc, j) => acc + Number(j.headcount || 1),
      0
    ),
    availableVerifiedTalent: INITIAL_AVAILABLE_WORKERS.length,
    approvalRatePercent: INITIAL_SITE_SETTINGS.trustMetrics.approvalRatePercent,
  },
};

const RealtimeContext = createContext<RealtimeContextValue>({
  data: INSTANT_BOOTSTRAP_FALLBACK,
  loading: false,
  lastEventSummary: null,
  refreshData: async () => {},
});

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicBootstrapData>(
    INSTANT_BOOTSTRAP_FALLBACK
  );
  const [loading, setLoading] = useState(false);
  const [lastEventSummary, setLastEventSummary] = useState<string | null>(null);
  const currentVersionRef = useRef<number>(0);

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/bootstrap?_t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as PublicBootstrapData;
        currentVersionRef.current = json.version || 1;
        setData(json);
      }
    } catch {
      // Keep fast fallback state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();

    // Instant cross-tab sync when Admin CRM makes any change in another tab
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('apex-realtime');
      bc.onmessage = () => {
        setLastEventSummary('Live CRM update synced');
        refreshData();
      };
    } catch {
      // BroadcastChannel not supported in older browsers
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'apex_realtime_ping') {
        setLastEventSummary('Live CRM update synced');
        refreshData();
      }
    };
    window.addEventListener('storage', onStorage);

    // Fast lightweight version check (with cache-busting) for cross-device real-time sync
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/realtime?poll=1&_t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const { version } = await res.json();
          if (version && version !== currentVersionRef.current) {
            currentVersionRef.current = version;
            setLastEventSummary('Live CRM update synced');
            refreshData();
          }
        }
      } catch {
        // Ignore transient offline poll
      }
    }, 2000);

    const onFocus = () => refreshData();
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(pollInterval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
      if (bc) bc.close();
    };
  }, [refreshData]);

  return (
    <RealtimeContext.Provider
      value={{
        data,
        loading,
        lastEventSummary,
        refreshData,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtimeData() {
  return useContext(RealtimeContext);
}
