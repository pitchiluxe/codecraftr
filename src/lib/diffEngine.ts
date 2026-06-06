import { diffLines } from 'diff';
import type { DiffHunk } from '@/types';

export function computeDiff(oldCode: string, newCode: string): DiffHunk[] {
  const changes = diffLines(oldCode, newCode);
  return changes.map((c): DiffHunk => ({
    type:  c.added ? 'added' : c.removed ? 'removed' : 'unchanged',
    value: c.value,
    count: c.count ?? 0,
  }));
}

export function hasMeaningfulDiff(hunks: DiffHunk[]): boolean {
  return hunks.some(h => h.type !== 'unchanged');
}

export function diffStats(hunks: DiffHunk[]): { added: number; removed: number } {
  return hunks.reduce(
    (acc, h) => {
      if (h.type === 'added')   acc.added   += h.count;
      if (h.type === 'removed') acc.removed += h.count;
      return acc;
    },
    { added: 0, removed: 0 },
  );
}
