// A stage that teaches one letter asks about that letter in half of its first-letter questions. A
// child who plays such stages one after the other, each a few times, meets the words that begin with
// the letter one by one, and the draw looks for words not met yet. X has two words only: at its own
// stage it was asked about once in fourteen questions.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import { mergeAvoid } from '../../learning/last-run-items';
import type { FactStat } from '../../learning/learning-types';
import { newFactStat } from '../../learning/leitner-box';
import { rememberSeen } from '../../learning/recent-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { ENGLISH_UNITS } from '../content/units';
import { freshEnglishItem } from './fresh-english-item';

const CHILDREN = 20;
const RUNS = 5;
const QUESTIONS_A_RUN = 2;
const ONE_LETTER = ENGLISH_UNITS.filter((unit) => /^[A-Z]$/.test(unit.title));

/** The words one child is asked about, run by run, at every one-letter stage in turn. */
function playThrough(child: number): Map<string, string[][]> {
  const rng = mulberry32(child);
  const stats = new Map<string, FactStat>();
  const asked = new Map<string, string[][]>();
  for (const unit of ONE_LETTER) {
    const skillId = unit.skillIds.find((id) => id.startsWith('en-letters-'));
    if (!skillId) throw new Error(`stage ${unit.stage} has no letters skill`);
    const key = skillKey(skillId);
    const runs: string[][] = [];
    let previous: number[] = [];
    for (let run = 0; run < RUNS; run++) {
      const shown: number[] = [];
      const words: string[] = [];
      for (let i = 0; i < QUESTIONS_A_RUN; i++) {
        const stat = stats.get(key) ?? newFactStat();
        const seen = mergeAvoid(stat.seen ?? [], previous, shown);
        const lately = [...previous, ...shown];
        const { item, fingerprint } = freshEnglishItem(
          ...([skillId, 'letter-pick', 2, unit, rng, {}, seen, undefined, lately] as const),
        );
        if (item.kind !== 'letter-pick') throw new Error('expected letter-pick');
        shown.push(fingerprint);
        words.push(item.prompt);
      }
      for (const fp of shown)
        stats.set(key, rememberSeen(stats.get(key) ?? newFactStat(), fp, key));
      previous = shown;
      runs.push(words);
    }
    asked.set(unit.title.toLowerCase(), runs);
  }
  return asked;
}

describe('first-letter questions of the one-letter stages, played one after the other', () => {
  const children = Array.from({ length: CHILDREN }, (_, child) => playThrough(child + 1));

  it.each(ONE_LETTER.map((unit) => unit.title.toLowerCase()))(
    'keep asking about the letter of the stage (%s)',
    (letter) => {
      const words = children.flatMap((asked) => asked.get(letter) ?? []).flat();
      expect(words).toHaveLength(CHILDREN * RUNS * QUESTIONS_A_RUN);
      const share = words.filter((word) => word.startsWith(letter)).length / words.length;
      expect(share).toBeGreaterThan(0.3);
      expect(share).toBeLessThan(0.65);
    },
  );

  it('show no word of the run before, and none twice in a run', () => {
    const again = children.flatMap((asked) =>
      [...asked].flatMap(([letter, runs]) =>
        runs.flatMap((words, run) =>
          words
            .filter((word, i) => runs[run - 1]?.includes(word) || words.indexOf(word) !== i)
            .map((word) => `${letter}, run ${run + 1}: ${word}`),
        ),
      ),
    );
    expect(again).toEqual([]);
  });
});
