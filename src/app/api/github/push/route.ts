import { NextRequest, NextResponse } from 'next/server';
import { db }                        from '@/lib/db';
import { getSession }                from '@/lib/auth';
import { getLimits }                 from '@/lib/planLimits';
import { pushCodeToGitHub }          from '@/lib/githubApi';
import { checkRateLimit }            from '@/lib/rateLimiter';
import type { GitHubPushRequest }    from '@/types';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const { allowed } = checkRateLimit(`gh:${ip}`);
  if (!allowed) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

  const user   = await db.user.findUnique({ where: { id: session.user.id }, select: { plan: true } });
  const limits = getLimits(user?.plan ?? 'free');
  if (!limits.githubPush) {
    return NextResponse.json({
      error: 'GitHub push requires Pro or Team plan. Upgrade to unlock this feature.',
      upgradeRequired: true,
    }, { status: 403 });
  }

  const body = (await req.json()) as GitHubPushRequest;
  const { designFileId, framework, repo, branch, accessToken } = body;

  if (!designFileId || !framework || !repo || !branch || !accessToken) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const [owner, repoName] = repo.split('/');
  if (!owner || !repoName) {
    return NextResponse.json({ error: 'repo must be owner/name format' }, { status: 400 });
  }

  // Latest snippet per component for this framework
  const all = await db.codeSnippet.findMany({
    where:   { designFileId, framework },
    orderBy: { generatedAt: 'desc' },
  });

  if (!all.length) return NextResponse.json({ error: 'No snippets found' }, { status: 404 });

  const seen = new Set<string>();
  const latest = all.filter(s => {
    if (seen.has(s.componentId)) return false;
    seen.add(s.componentId);
    return true;
  });

  try {
    const result = await pushCodeToGitHub({
      accessToken,
      owner,
      repo: repoName,
      branch,
      snippets: latest as unknown as Parameters<typeof pushCodeToGitHub>[0]['snippets'],
      framework,
    });
    return NextResponse.json(result);
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 502 });
  }
}
