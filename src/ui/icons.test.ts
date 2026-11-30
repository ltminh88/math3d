import { describe, expect, it } from 'vitest';
import { icon } from './icons';

describe('icons', () => {
  it('coinT and coinE are round coins lettered T and E (S5)', () => {
    for (const [name, letter] of [
      ['coinT', 'T'],
      ['coinE', 'E'],
    ] as const) {
      const svg = icon(name);
      expect(svg).toContain('<circle cx="12" cy="12" r="9"/>');
      expect(svg).toContain(`>${letter}</text>`);
      expect(svg).toContain('fill="currentColor"');
    }
    expect(icon('coinT')).not.toBe(icon('coinE'));
  });
});
