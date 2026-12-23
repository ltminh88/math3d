// The cave's hints stand beside the question on the card. They used to repeat it, which made one in
// two longer than two lines of a phone, and on one question in ten the third hint was nothing but
// that: "one step at a time" and the question again.
import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { reasoningHint } from '../shared/reasoning-round-hints';
import { buildCaveChambers, CAVE_SKILLS, type CaveChamber } from './cave-chamber-formats';
import { caveHintText, renderOf } from './cave-hints';
import { caveStrings } from './cave-strings';

const cs = caveStrings(defineStrings);
const LANGS = ['vi', 'en'] as const;
const TWO_LINES = 79;
/** Judging a sum, choosing the quick way to work one out, edging a flower bed. */
const FORMS_WITHOUT_ONE = new Set([
  'exprCheck/askRightWrong',
  'convenientCalc/askConvenientWay',
  'fenceBed/askBedEdge',
]);

function* asked(skills: readonly string[] = CAVE_SKILLS): Generator<[CaveChamber, number]> {
  for (const skill of skills)
    for (const box of [1, 3, 5])
      for (let seed = 1; seed <= 40; seed++) {
        const boxes = { [`sk:${skill}`]: { box } } as never;
        const [chamber] = buildCaveChambers([skill], boxes, mulberry32(seed));
        if (!chamber) throw new Error(`${skill} box${box} s${seed}: no chamber`);
        for (const step of chamber.steps.keys()) yield [chamber, step];
      }
}

afterEach(() => setLanguage('vi'));

describe('cave hints beside the question', () => {
  it('none repeats the question or is longer than two lines of a phone', () => {
    const wrong = new Set<string>();
    for (const lang of LANGS) {
      setLanguage(lang);
      for (const [chamber, step] of asked()) {
        const ask = renderOf(chamber.family)(chamber.steps[step]?.prompt ?? { key: '' });
        for (const rung of [2, 3]) {
          const text = caveHintText(cs, rung, chamber, step);
          if (text.includes(ask)) wrong.add(`${chamber.skillId} rung ${rung} repeats: ${text}`);
          if (text.length > TWO_LINES)
            wrong.add(`${chamber.skillId} rung ${rung}, ${text.length} letters: ${text}`);
        }
      }
    }
    expect([...wrong].slice(0, 8)).toEqual([]);
  });

  it('a question without a calculation of its own gets the hint for its form', () => {
    const seen = new Set<string>();
    for (const [chamber, step] of asked(['expr-order', 'expr-brackets', 'meas-wp-fence'])) {
      const form = `${chamber.item.story.key}/${chamber.steps[step]?.prompt.key}`;
      if (!FORMS_WITHOUT_ONE.has(form)) continue;
      seen.add(form);
      expect(caveHintText(cs, 3, chamber, step)).toBe(reasoningHint(chamber.item, 3, step));
    }
    expect(seen).toEqual(FORMS_WITHOUT_ONE);
  });

  it('points at a false sentence only while another false one is left to find', () => {
    const seen = { one: 0, more: 0 };
    for (const lang of LANGS) {
      setLanguage(lang);
      for (const [chamber, step] of asked(['choose-all-correct'])) {
        const sentences = chamber.steps[step];
        if (sentences?.kind !== 'multi') continue;
        const wrong = sentences.options.flatMap((o, i) => (o.correct ? [] : [i + 1]));
        const text = caveHintText(cs, 3, chamber, step);
        const pointed = /\d+/.exec(text)?.[0];
        if (wrong.length === 1) {
          seen.one++;
          expect(pointed, text).toBeUndefined();
        } else if (wrong.length > 1) {
          seen.more++;
          expect(wrong, text).toContain(Number(pointed));
        }
      }
    }
    expect(Math.min(seen.one, seen.more)).toBeGreaterThan(10);
  });
});
