import { NextResponse } from 'next/server';
import { getPublicPlacedCandidates } from '@/lib/dataService';

export const dynamic = 'force-dynamic';

export async function GET() {
  const placedCandidates = await getPublicPlacedCandidates();
  return NextResponse.json({ placedCandidates });
}
