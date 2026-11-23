import { NextResponse } from 'next/server';
import {
  getSiteSettingsData,
  getPublicAvailableWorkers,
  getPublicActiveJobs,
  getPublicPlacedCandidates,
} from '@/lib/dataService';
import { getRealtimeVersion } from '@/lib/realtime';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [settings, workers, jobs, placedCandidates] = await Promise.all([
    getSiteSettingsData(),
    getPublicAvailableWorkers(),
    getPublicActiveJobs(),
    getPublicPlacedCandidates(),
  ]);

  return NextResponse.json(
    {
      version: getRealtimeVersion(),
      settings,
      workers,
      jobs,
      placedCandidates,
      liveStats: {
        totalDeployedWorkers:
          (settings.trustMetrics?.totalDeployedWorkers || 4850) + placedCandidates.length,
        partnerCountries: settings.trustMetrics?.partnerCountries || 18,
        activeVacanciesCount: jobs.reduce((acc, j) => acc + Number(j.headcount || 1), 0),
        availableVerifiedTalent: workers.length,
        approvalRatePercent: settings.trustMetrics?.approvalRatePercent || 99.4,
      },
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        Pragma: 'no-cache',
      },
    }
  );
}
