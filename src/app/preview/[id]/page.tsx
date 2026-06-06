import { notFound, redirect } from 'next/navigation';
import { db }                  from '@/lib/db';
import { getSession }          from '@/lib/auth';
import { getLimits }           from '@/lib/planLimits';
import Navbar                  from '@/components/Navbar';
import PreviewDashboard        from '@/components/PreviewDashboard';
import ProcessingScreen        from '@/components/ProcessingScreen';
import type { CodeSnippet }    from '@/types';

export const dynamic = 'force-dynamic';

interface Props { params: { id: string } }

export default async function PreviewPage({ params }: Props) {
  const session = await getSession();
  if (!session?.user?.id) redirect('/login');

  // Fetch user plan
  const user   = await db.user.findUnique({ where: { id: session.user.id }, select: { plan: true } });
  const limits = getLimits(user?.plan ?? 'free');

  let designFile;
  try {
    designFile = await db.designFile.findUnique({
      where: { id: params.id },
    });
  } catch { return notFound(); }
  if (!designFile) return notFound();
  // Guard: users can only view their own files
  if (designFile.userId !== session.user.id) return notFound();

  let snippets: CodeSnippet[] = [];
  if (designFile.jobStatus === 'done') {
    const raw = await db.codeSnippet.findMany({
      where:   { designFileId: params.id },
      include: { component: { select: { name: true, type: true, tailwindClasses: true } } },
      orderBy: { generatedAt: 'desc' },
    });
    snippets = raw as unknown as CodeSnippet[];
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-16">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white truncate">{designFile.filename}</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {designFile.fileType.toUpperCase()} · uploaded {new Date(designFile.uploadedAt).toLocaleString()}
          </p>
        </div>

        {designFile.jobStatus !== 'done' ? (
          <ProcessingScreen designFileId={params.id} initialStatus={designFile.jobStatus} />
        ) : (
          <PreviewDashboard
            designFileId={params.id}
            initialSnippets={snippets}
            allowedFrameworks={[...limits.frameworks]}
            canDiff={limits.diffViewer}
            canGitHub={limits.githubPush}
          />
        )}
      </main>
    </div>
  );
}
