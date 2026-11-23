import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientSessionFromRequest } from '@/lib/auth';
import { stripMongoOperators } from '@/lib/sanitize';
import { updateClientPassword } from '@/lib/dataService';

const ChangePasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100),
});

export async function POST(req: NextRequest) {
  const session = await getClientSessionFromRequest(req);
  if (!session || session.role !== 'CLIENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rawBody = await req.json();
    const cleaned = stripMongoOperators(rawBody);
    const parsed = ChangePasswordSchema.safeParse(cleaned);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid password.' },
        { status: 400 }
      );
    }

    const ok = await updateClientPassword(session, parsed.data.newPassword);
    if (!ok) {
      return NextResponse.json(
        { error: 'Could not update password.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Password update failed.' },
      { status: 500 }
    );
  }
}
