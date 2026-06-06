import { NextRequest, NextResponse } from 'next/server';
import { db }                        from '@/lib/db';
import type { DiffRequest }          from '@/types';

export async function POST(req: NextRequest) {
  const body = (await req.json()) as DiffRequest;
  const { designFileId, framework } = body;

  if (!designFileId || !framework) {
    return NextResponse.json({ error: 'designFileId and framework required' }, { status: 400 });
  }

  const diffLog = await db.diffLog.findFirst({
    where:   { designFileId, framework },
    orderBy: { createdAt: 'desc' },
  });

  if (!diffLog) return NextResponse.json({ hasDiff: false, diffLog: null });
  return NextResponse.json({ hasDiff: true, diffLog });
}
