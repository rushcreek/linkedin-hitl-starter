import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/app/lib/store';
import { Events } from '@/app/lib/events';

export const GET = (req: NextRequest) => {
  const agentId = req.nextUrl.searchParams.get('agentId') || 'unknown-agent';
  const job = store.nextPendingForAgent(agentId);
  if (!job) return NextResponse.json({ job: null });
  Events.jobUpdated(job);
  return NextResponse.json({ job });
};