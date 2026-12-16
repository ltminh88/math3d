import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { buildCaveChambers } from './cave-chamber-formats';
import { caveHintText } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);

afterEach(() => setLanguage('vi'));

describe('cut-corner hint when the cut side is 1', () => {
  it('states the square area rule instead of showing "1 × 1 = ?" (vi and en)', () => {
    // The cut square's own calculation "1 × 1" states its answer (1)
    // in the operands themselves, so rung 3 states the square area
    // rule, which differs from the rung-2 rectangle rule. A wider cut
    // keeps its own calculation on rung 3.
    const sentence = {
      vi: 'Diện tích hình vuông bằng cạnh nhân cạnh.',
      en: 'The area of a square is side times side.',
    };
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let fellBack = 0;
      let kept = 0;
      for (let seed = 0; seed < 200; seed++) {
        const [c] = buildCaveChambers(
          ['meas-area-rect'],
          { 'sk:meas-area-rect': { box: 5 } } as never,
          mulberry32(seed),
        );
        if (!c) throw new Error(`s${seed}: no chamber`);
        const { c: cut } = c.item.story.params as { c: number };
        const text = caveHintText(cs, 3, c, 1);
        const where = `${lang} s${seed} cut ${cut}: ${text}`;
        if (cut === 1) {
          expect(text, where).not.toContain('1 × 1');
          expect(text, where).toContain(sentence[lang]);
          expect(text, where).not.toBe(caveHintText(cs, 2, c, 1));
          fellBack++;
        } else {
          expect(text, where).toContain(`${cut} × ${cut} = ?`);
          kept++;
        }
      }
      expect(fellBack, `${lang} fell back`).toBeGreaterThan(0);
      expect(kept, `${lang} kept`).toBeGreaterThan(0);
    }
  });

  it('keeps a calculation with 1 on another step at rung 3 (vi and en)', () => {
    // Only the cut square of side 1 falls back. Hand-built: the card
    // step with a side of 1 still shows its own calculation.
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const [c] = buildCaveChambers(
        ['meas-area-rect'],
        { 'sk:meas-area-rect': { box: 5 } } as never,
        mulberry32(0),
      );
      if (!c) throw new Error('no chamber');
      const { b, c: cut } = c.item.story.params as { b: number; c: number };
      const hand = {
        ...c,
        item: { ...c.item, story: { ...c.item.story, params: { a: 1, b, c: cut } } },
      };
      const text = caveHintText(cs, 3, hand, 0);
      expect(text, `${lang}: ${text}`).toContain(`1 × ${b} = ?`);
      expect(text, `${lang}: ${text}`).not.toBe(caveHintText(cs, 2, hand, 0));
    }
  });
});
