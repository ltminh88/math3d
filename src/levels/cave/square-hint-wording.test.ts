import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import {
  measurementItemForSkill,
  workshopItemForSkill,
} from '../../measurement/measurement-item-for-skill';
import { reasoningHint } from '../shared/reasoning-round-hints';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { workshopHintText } from '../workshop/workshop-hint-text';
import { buildCaveChambers } from './cave-chamber-formats';
import { caveHintText } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
const hs = workshopHintStrings(defineStrings);
const render = (ref: { key: string; params?: Record<string, string | number> }) =>
  hs(ref.key as never, ref.params);

afterEach(() => setLanguage('vi'));

describe('square hint wording', () => {
  it('cave cut-corner rung 3 names the square area rule, unlike rung 2 (vi and en)', () => {
    const sentence = {
      vi: 'Diện tích hình vuông bằng cạnh nhân cạnh.',
      en: 'The area of a square is side times side.',
    };
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      let cutOne = 0;
      let wider = 0;
      for (let seed = 0; seed < 200; seed++) {
        const [c] = buildCaveChambers(
          ['meas-area-rect'],
          { 'sk:meas-area-rect': { box: 5 } } as never,
          mulberry32(seed),
        );
        if (!c) throw new Error(`s${seed}: no chamber`);
        const { c: cut } = c.item.story.params as { c: number };
        const rung3 = caveHintText(cs, 3, c, 1);
        const where = `${lang} s${seed} cut ${cut}: ${rung3}`;
        if (cut === 1) {
          expect(rung3, where).toContain(sentence[lang]);
          expect(rung3, where).not.toBe(caveHintText(cs, 2, c, 1));
          expect(rung3, where).not.toContain('1 × 1');
          cutOne++;
        } else {
          expect(rung3, where).toContain(`${cut} × ${cut} = ?`);
          wider++;
        }
      }
      expect(cutOne, `${lang} cut side 1`).toBeGreaterThan(0);
      expect(wider, `${lang} wider cut`).toBeGreaterThan(0);
    }
  });

  it('finding a square side from its perimeter gets the divide-by-4 rule (vi and en)', () => {
    const sentence = {
      vi: 'Cạnh hình vuông bằng chu vi chia cho 4.',
      en: 'The side of a square is the perimeter divided by 4.',
    };
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      // The same wire-into-a-square item in the dialog and the workshop:
      // rung 2 states the rule, and rung 3 falls back to it when the
      // partial step would name the side to pick.
      const dialog = measurementItemForSkill('meas-perimeter-square', mulberry32(8), 3);
      expect(reasoningHint(dialog, 2, 0), lang).toBe(sentence[lang]);
      expect(reasoningHint(dialog, 3, 0), lang).toBe(sentence[lang]);
      const workshop = workshopItemForSkill('meas-perimeter-square', mulberry32(8), 3);
      expect(workshopHintText(workshop, 2, 0, render), lang).toBe(sentence[lang]);
      expect(workshopHintText(workshop, 3, 0, render), lang).toBe(sentence[lang]);
    }
  });
});
