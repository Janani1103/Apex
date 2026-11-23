import { NextResponse } from 'next/server';
import { clearClientAuthCookie } from '@/lib/auth';

export async function POST() {
  await clearClientAuthCookie();
  return NextResponse.json({ success: true });
}
