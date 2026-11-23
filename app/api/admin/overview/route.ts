import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import {
  getAdminAllWorkers,
  getAdminAllJobs,
  getAdminApplicationsAndRequests,
  getAdminAuditLogs,
  getSiteSettingsData,
  getAdminAllVisaInquiries,
} from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [workers, jobs, inbox, auditLogs, settings, visaInquiries] = await Promise.all([
    getAdminAllWorkers(),
    getAdminAllJobs(),
    getAdminApplicationsAndRequests(),
    getAdminAuditLogs(),
    getSiteSettingsData(),
    getAdminAllVisaInquiries(),
  ]);

  // Compute Analytics Breakdown for Recharts
  const countryMap: Record<string, number> = {};
  const statusMap: Record<string, number> = {
    Available: 0,
    Requested: 0,
    Selected: 0,
    Deployed: 0,
  };
  const visaMap: Record<string, number> = {
    'Not Started': 0,
    'In Progress': 0,
    Approved: 0,
    Rejected: 0,
  };
  const categoryMap: Record<string, number> = {};

  for (const w of workers) {
    statusMap[w.availabilityStatus] = (statusMap[w.availabilityStatus] || 0) + 1;
    visaMap[w.visaStatus] = (visaMap[w.visaStatus] || 0) + 1;
    categoryMap[w.jobCategory] = (categoryMap[w.jobCategory] || 0) + 1;
    const primaryCountry =
      w.deployedCountry || (w.countryPreference && w.countryPreference[0]) || 'UAE';
    const shortCountry = primaryCountry.split('(')[0].trim();
    countryMap[shortCountry] = (countryMap[shortCountry] || 0) + 1;
  }

  const workersByCountry = Object.entries(countryMap).map(([country, count]) => ({
    country,
    count,
  }));

  const workersByStatus = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  const visaPipeline = Object.entries(visaMap).map(([stage, count]) => ({
    stage,
    count,
  }));

  const workersByCategory = Object.entries(categoryMap).map(([category, count]) => ({
    category,
    count,
  }));

  return NextResponse.json({
    session,
    kpis: {
      totalWorkers: workers.length,
      availableTalent: workers.filter(
        (w) => w.availabilityStatus === 'Available' && w.visibleOnWebsite
      ).length,
      deployedWorkers: workers.filter((w) => w.availabilityStatus === 'Deployed').length,
      pendingApplications: inbox.applications.filter((a) => a.status !== 'Converted').length,
      employerRequests: inbox.employerRequests.length,
      pendingJobApprovals: jobs.filter((j) => j.status === 'Pending Approval').length,
      missingDocsCount: workers.filter((w) => !w.documentsReceived).length,
    },
    charts: {
      workersByCountry,
      workersByStatus,
      visaPipeline,
      workersByCategory,
    },
    workers,
    jobs,
    applications: inbox.applications,
    employerRequests: inbox.employerRequests,
    auditLogs: session.role === 'SUPER_ADMIN' ? auditLogs : auditLogs.slice(0, 15),
    settings,
    visaInquiries,
  });
}
