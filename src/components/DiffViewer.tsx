'use client';

import { useEffect, useState } from 'react';
import { GitCommit, Minus, Plus } from 'lucide-react';
import type { DiffHunk, Framework } from '@/types';

interface Props {
  designFileId: string;
  framework:    Framework;
}

interface DiffResponse {
  hasDiff: boolean;
  diffLog?: {
    diff:       DiffHunk[];
    created_at: string;
    framework:  string;
  } | null;
}

export default function DiffViewer({ designFileId, framework }: Props) {
  const [data, setData]   = useState<DiffResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/diff', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ designFileId, framework }),
    })
      .then(r => r.json())
      .then((d: DiffResponse) => setData(d))
      .finally(() => setLoading(false));
  }, [designFileId, framework]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-zinc-600 text-sm">Loading diff…</div>
      </div>
    );
  }

  if (!data?.hasDiff || !data.diffLog) {
    return (
      <div className="text-center py-12">
        <GitCommit size={36} className="mx-auto text-zinc-700 mb-3" />
        <p className="text-zinc-500 text-sm">No diff yet — this is the first generation.</p>
      </div>
    );
  }

  const hunks = data.diffLog.diff;
  const added   = hunks.filter(h => h.type === 'added').reduce((s, h) => s + h.count, 0);
  const removed = hunks.filter(h => h.type === 'removed').reduce((s, h) => s + h.count, 0);

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <span className="flex items-center gap-1 text-xs text-green-400">
          <Plus size={12} /> {added} added
        </span>
        <span className="flex items-center gap-1 text-xs text-red-400">
          <Minus size={12} /> {removed} removed
        </span>
        <span className="text-xs text-zinc-600 ml-auto">
          {new Date(data.diffLog.created_at).toLocaleString()}
        </span>
      </div>

      <pre className="code-block p-4 text-xs leading-relaxed max-h-[440px] overflow-auto">
        {hunks.map((hunk, i) => (
          <span
            key={i}
            className={
              hunk.type === 'added'   ? 'block bg-green-900/30 text-green-300' :
              hunk.type === 'removed' ? 'block bg-red-900/30 text-red-300'     :
              'text-zinc-500'
            }
          >
            {hunk.type === 'added'   ? '+ ' :
             hunk.type === 'removed' ? '- ' :
             '  '}
            {hunk.value}
          </span>
        ))}
      </pre>
    </div>
  );
}
