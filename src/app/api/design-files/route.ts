import { NextResponse } from 'next/server';
import { db }           from '@/lib/db';
import { getSession }   from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const files = await db.designFile.findMany({
    where:   { userId: session.user.id },
    select:  { id: true, filename: true, fileType: true, jobStatus: true, uploadedAt: true },
    orderBy: { uploadedAt: 'desc' },
    take:    50,
  });
  return NextResponse.json(files);
}
