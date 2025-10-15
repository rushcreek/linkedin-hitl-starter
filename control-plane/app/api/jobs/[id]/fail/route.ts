import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/app/lib/store';
import { Events } from '@/app/lib/events';

export const POST = async (req: NextRequest, { params }: { params: { id: string } }) => {
  const body = await req.json().catch(() => ({}));
  store.fail(params.id, body?.error || 'Unknown error');
  const job = store.get(params.id);
  if (job) Events.jobUpdated(job);
  return NextResponse.json({ ok: true });
};