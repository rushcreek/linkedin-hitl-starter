import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/app/lib/store';
import { Events } from '@/app/lib/events';

export const GET = () => NextResponse.json({ jobs: store.list() });

export const POST = async (req: NextRequest) => {
  const body = await req.json();
  const { recipientUrl, messageTemplate } = body;
  if (!recipientUrl || !messageTemplate) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  const job = store.create({ recipientUrl, messageTemplate });
  Events.jobCreated(job);
  return NextResponse.json({ job });
};