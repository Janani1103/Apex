import { NextRequest, NextResponse } from 'next/server';
import { getPublicActiveJobs } from '@/lib/dataService';
import { sanitizeText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const country = sanitizeText(sp.get('country') || 'All');
  const category = sanitizeText(sp.get('category') || 'All');
  const search = sanitizeText(sp.get('search') || '');

  const jobs = await getPublicActiveJobs({ country, category, search });
  return NextResponse.json({ jobs });
}
