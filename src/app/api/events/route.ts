import { NextRequest } from 'next/server';
import { subscribe }  from '@/lib/jobEmitter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const designFileId = req.nextUrl.searchParams.get('id');
  if (!designFileId) {
    return new Response('Missing ?id=', { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream  = new ReadableStream({
    start(controller) {
      const unsub = subscribe(designFileId, (event) => {
        const data = JSON.stringify(event);
        controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        if (event.status === 'done' || event.status === 'error') {
          controller.close();
          unsub();
        }
      });

      // Cleanup if client disconnects
      req.signal.addEventListener('abort', () => {
        unsub();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection:      'keep-alive',
    },
  });
}
