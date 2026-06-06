import { NextRequest, NextResponse } from 'next/server';
import { db }                        from '@/lib/db';
import { getSession }                from '@/lib/auth';
import { checkRateLimit }            from '@/lib/rateLimiter';
import { emit }                      from '@/lib/jobEmitter';
import { getLimits, countFilesThisMonth } from '@/lib/planLimits';
import {
  parseFigmaToComponents,
  analyzeDesignJson,
  generateComponentCode,
  runAccessibilityAudit,
  hashCode,
} from '@/lib/aiPipeline';
import { computeDiff, hasMeaningfulDiff } from '@/lib/diffEngine';
import type { Framework, FigmaFile, ExtractedComponent } from '@/types';

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  const userId = session.user.id;

  // Enforce plan limits
  const user   = await db.user.findUnique({ where: { id: userId }, select: { plan: true } });
  const limits = getLimits(user?.plan ?? 'free');

  if (limits.filesPerMonth !== Infinity) {
    const usedThisMonth = await countFilesThisMonth(db, userId);
    if (usedThisMonth >= limits.filesPerMonth) {
      return NextResponse.json({
        error: `Free plan limit reached (${limits.filesPerMonth} files/month). Upgrade to Pro for unlimited uploads.`,
        upgradeRequired: true,
      }, { status: 403 });
    }
  }

  const allowedFrameworks = [...limits.frameworks] as Framework[];

  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  const { allowed } = checkRateLimit(ip);
  if (!allowed) return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });

  const file        = formData.get('file') as File | null;
  const figmaUrl    = formData.get('figmaUrl')   as string | null;
  const figmaToken  = formData.get('figmaToken') as string | null;

  let designJson: Record<string, unknown> | null = null;
  let filename    = '';
  let fileType: 'figma' | 'sketch' | 'xd' = 'figma';

  if (figmaUrl && figmaToken) {
    const fileKey = figmaUrl.match(/figma\.com\/(?:file|design)\/([A-Za-z0-9]+)/)?.[1];
    if (!fileKey) return NextResponse.json({ error: 'Invalid Figma URL' }, { status: 400 });

    const figmaResp = await fetch(`https://api.figma.com/v1/files/${fileKey}`, {
      headers: { 'X-Figma-Token': figmaToken },
    });
    if (!figmaResp.ok) return NextResponse.json({ error: 'Figma API error' }, { status: 502 });
    designJson = await figmaResp.json() as Record<string, unknown>;
    filename   = (designJson.name as string) ?? fileKey;
    fileType   = 'figma';

  } else if (file) {
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File exceeds 10 MB limit' }, { status: 413 });

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (ext === 'sketch') fileType = 'sketch';
    else if (ext === 'xd') fileType = 'xd';

    const text = await file.text();
    try {
      designJson = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'File must be valid JSON' }, { status: 422 });
    }
    filename = file.name;
  } else {
    return NextResponse.json({ error: 'Provide a file or figmaUrl + figmaToken' }, { status: 400 });
  }

  const record = await db.designFile.create({
    data: {
      userId,
      filename,
      fileType,
      content:   (designJson ?? undefined) as object | undefined,
      jobStatus: 'queued',
    },
  });

  processDesignFile(record.id, designJson!, fileType, allowedFrameworks).catch(console.error);

  return NextResponse.json({ designFileId: record.id, provider: fileType, message: 'Processing started' }, { status: 202 });
}

async function processDesignFile(
  id: string,
  designJson: Record<string, unknown>,
  source: 'figma' | 'sketch' | 'xd',
  frameworks: Framework[],
) {
  try {
    await db.designFile.update({ where: { id }, data: { jobStatus: 'extracting' } });
    emit(id, 'extracting', 'Extracting components from design…', 15);

    let extracted: ExtractedComponent[] = [];
    if (source === 'figma' && (designJson as unknown as FigmaFile).document) {
      extracted = parseFigmaToComponents(designJson as unknown as FigmaFile);
    } else {
      extracted = await analyzeDesignJson(designJson, 12);
    }

    const componentRecords = await Promise.all(
      extracted.map(c =>
        db.component.create({
          data: {
            designFileId:       id,
            name:               c.name || 'Unnamed',
            type:               c.type,
            props:              c.props as object,
            styles:             c.styles as object,
            tailwindClasses:    c.tailwind_classes,
            accessibilityNotes: c.accessibility_notes,
          },
        }),
      ),
    );

    await db.designFile.update({ where: { id }, data: { jobStatus: 'generating' } });
    emit(id, 'generating', `Generating code for ${extracted.length} components…`, 40);

    for (const [i, component] of extracted.entries()) {
      const compRecord = componentRecords[i];

      for (const framework of frameworks) {
        const { code, tokensUsed } = await generateComponentCode(component, framework);
        const versionHash = hashCode(code);

        // Find previous snippet for diff
        const prev = await db.codeSnippet.findFirst({
          where:   { designFileId: id, framework, componentId: compRecord.id },
          orderBy: { generatedAt: 'desc' },
        });

        const a11yViolations = framework === 'react'
          ? await runAccessibilityAudit(code)
          : [];

        const newSnippet = await db.codeSnippet.create({
          data: {
            componentId:  compRecord.id,
            designFileId: id,
            framework,
            code,
            versionHash,
            metadata: {
              accessibility_violations: a11yViolations,
              token_usage:              tokensUsed,
              model:                    process.env.ANTHROPIC_MODEL ?? 'unknown',
            } as object,
          },
        });

        if (prev) {
          const hunks = computeDiff(prev.code, code);
          if (hasMeaningfulDiff(hunks)) {
            await db.diffLog.create({
              data: {
                designFileId:  id,
                framework,
                prevSnippetId: prev.id,
                nextSnippetId: newSnippet.id,
                diff:          hunks as unknown as object[],
                authorId:      'system',
              },
            });
          }
        }

        const progress = 40 + Math.round(
          ((i * frameworks.length + frameworks.indexOf(framework) + 1) /
           (extracted.length * frameworks.length)) * 55,
        );
        emit(id, 'generating', `Generated ${framework}/${component.name}`, progress);
      }
    }

    await db.designFile.update({ where: { id }, data: { jobStatus: 'done' } });
    emit(id, 'done', 'Code generation complete!', 100);

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    await db.designFile.update({ where: { id }, data: { jobStatus: 'error' } }).catch(() => {});
    emit(id, 'error', msg);
  }
}
