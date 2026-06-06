import { NextRequest, NextResponse } from 'next/server';
import { db }                        from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const snippets = await db.codeSnippet.findMany({
    where:   { designFileId: params.id },
    include: { component: { select: { name: true, type: true, tailwindClasses: true } } },
    orderBy: { generatedAt: 'desc' },
  });
  return NextResponse.json(snippets);
}
