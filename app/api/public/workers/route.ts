import { NextRequest, NextResponse } from 'next/server';
import { getPublicAvailableWorkers } from '@/lib/dataService';
import { sanitizeText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sanitizeText(sp.get('category') || 'All');
  const country = sanitizeText(sp.get('country') || 'All');
  const search = sanitizeText(sp.get('search') || '');
  const minExp = Number(sp.get('minExp') || 0);

  const workers = await getPublicAvailableWorkers({
    category,
    country,
    search,
    minExp: Number.isFinite(minExp) ? minExp : 0,
  });

  return NextResponse.json({ workers });
}
