import { NextResponse } from 'next/server';
import { store } from '@/app/lib/store';
import { Events } from '@/app/lib/events';

export const POST = (_req: Request, { params }: { params: { id: string } }) => {
  store.complete(params.id);
  const job = store.get(params.id);
  if (job) Events.jobUpdated(job);
  return NextResponse.json({ ok: true });
};