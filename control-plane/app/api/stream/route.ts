import { NextRequest } from 'next/server';
import { addClient } from '@/app/lib/events';

export const GET = async (_req: NextRequest) => {
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      // @ts-ignore
      const res = {
        write: (chunk: string) => controller.enqueue(encoder.encode(chunk)),
        on: (_: string, __: any) => {},
      };
      res.write(': connected\n\n');
      addClient(res);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
};