import { hashCode, extractTokensFromFigma } from '../aiPipeline';
import type { FigmaFile } from '@/types';

describe('aiPipeline – pure helpers', () => {
  it('hashCode produces 12-char hex', () => {
    const h = hashCode('hello world');
    expect(h).toHaveLength(12);
    expect(h).toMatch(/^[0-9a-f]+$/);
  });

  it('hashCode is deterministic', () => {
    expect(hashCode('abc')).toBe(hashCode('abc'));
  });

  it('extractTokensFromFigma returns default spacing', () => {
    const stub: FigmaFile = {
      name: 'Test',
      version: '1',
      document: { id: '0', name: 'Document', type: 'DOCUMENT' },
      components: {},
      styles: {},
    };
    const tokens = extractTokensFromFigma(stub);
    expect(tokens.spacing).toHaveProperty('4');
    expect(tokens.spacing['4']).toBe('16px');
  });
});
