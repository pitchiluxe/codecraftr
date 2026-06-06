import { computeDiff, hasMeaningfulDiff, diffStats } from '../diffEngine';

describe('diffEngine', () => {
  it('detects added lines', () => {
    const hunks = computeDiff('a\n', 'a\nb\n');
    expect(hasMeaningfulDiff(hunks)).toBe(true);
    expect(diffStats(hunks).added).toBeGreaterThan(0);
  });

  it('detects removed lines', () => {
    const hunks = computeDiff('a\nb\n', 'a\n');
    expect(hasMeaningfulDiff(hunks)).toBe(true);
    expect(diffStats(hunks).removed).toBeGreaterThan(0);
  });

  it('returns no diff for identical strings', () => {
    const hunks = computeDiff('same\n', 'same\n');
    expect(hasMeaningfulDiff(hunks)).toBe(false);
    const { added, removed } = diffStats(hunks);
    expect(added).toBe(0);
    expect(removed).toBe(0);
  });
});
