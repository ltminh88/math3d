// Daily practice seeds its rng from the day, so two daily runs on the same day
// draw from the same rng. The English item must still avoid what the child saw
// (the skill's `seen` + this run's shown), and the outcome must carry the shown
// item's fingerprint so the recorder stores it.
import { describe, expect, it } from 'vitest';
import { unitForSkill } from '../../english/content/units';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { freshEnglishItem } from '../../english/engine/fresh-english-item';
import { kindsForSkill } from '../../english/engine/item-planner';
import type { EnglishItemKind, EnglishSkillId } from '../../english/english-types';
import { skillKey } from '../../learning/fact-key';
import { mulberry32, type Rng } from '../../learning/seeded-rng';
import { createSessionRecorder } from '../../learning/session-recorder';
import { skillTierOf } from '../../learning/skill-tiers';
import { drawDailyEnglishItem } from './english-daily-item-draw';
import { englishDailyOutcome } from './english-daily-outcome';

const SAME_DAY_SEED = 20261206;

const answerOf = (skillId: EnglishSkillId, seenFingerprint: number) =>
  englishDailyOutcome({
    skillId,
    kind: 'listen-pick-picture',
    learner: 'grade3',
    ms: 1200,
    correct: true,
    firstTry: true,
    usedHint: false,
    wrongAnswers: [],
    missCount: 0,
    seenFingerprint,
  });

describe('drawDailyEnglishItem', () => {
  it.each(['en-words-a-d', 'en-look-u1-words'] as EnglishSkillId[])(
    '%s: a second daily the same day does not repeat the first item',
    (skillId) => {
      const first = drawDailyEnglishItem(skillId, 1, mulberry32(SAME_DAY_SEED), []);
      const second = drawDailyEnglishItem(skillId, 1, mulberry32(SAME_DAY_SEED), [
        first.fingerprint,
      ]);
      expect(second.fingerprint).not.toBe(first.fingerprint);
    },
  );

  it('the fingerprint is the shown item’s', () => {
    const drawn = drawDailyEnglishItem('en-words-a-d', 1, mulberry32(3), []);
    expect(drawn.fingerprint).toBe(englishItemFingerprint(drawn.item));
  });

  it('five same-day dailies, each remembering the last ones, show five different items', () => {
    const seen: number[] = [];
    for (let visit = 0; visit < 5; visit++) {
      seen.push(
        drawDailyEnglishItem('en-words-a-d', 1, mulberry32(SAME_DAY_SEED), seen).fingerprint,
      );
    }
    expect(new Set(seen).size).toBe(5);
  });
});

describe('englishDailyOutcome carries the seen fingerprint', () => {
  it('the recorder stores it in the skill’s seen', () => {
    const skillId: EnglishSkillId = 'en-words-a-d';
    const recorder = createSessionRecorder({
      profileId: 'p1',
      levelId: 'daily',
      sessionNo: 3,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'id',
    });
    const outcome = answerOf(skillId, 4242);
    expect(outcome.seenFingerprint).toBe(4242);
    recorder.recordQuestion(outcome);
    expect(recorder.finish(true).local[skillKey(skillId)]?.seen).toEqual([4242]);
  });
});

describe('drawDailyEnglishItem avoids the previous run', () => {
  /** The draw before the previous run was merged in: kind from the rng, then
   * the fresh item against `seen` only — no previous run, no merge. */
  function drawOldWay(skillId: EnglishSkillId, box: number, rng: Rng, seen: readonly number[]) {
    const unit = unitForSkill(skillId);
    const kinds = kindsForSkill(skillId);
    const kind = kinds[Math.floor(rng() * kinds.length)] as EnglishItemKind;
    return freshEnglishItem(skillId, kind, skillTierOf({ box }), unit, rng, {}, seen);
  }

  it.each(['en-words-a-d', 'en-look-u1-words'] as EnglishSkillId[])(
    '%s: the same seed with the first item in previous draws a different item',
    (skillId) => {
      const first = drawDailyEnglishItem(skillId, 1, mulberry32(SAME_DAY_SEED), []);
      const second = drawDailyEnglishItem(
        skillId,
        1,
        mulberry32(SAME_DAY_SEED),
        [],
        [first.fingerprint],
      );
      expect(second.fingerprint).not.toBe(first.fingerprint);
    },
  );

  it('an empty previous draws exactly as before', () => {
    const before = drawOldWay('en-words-a-d', 1, mulberry32(SAME_DAY_SEED), []);
    const after = drawDailyEnglishItem('en-words-a-d', 1, mulberry32(SAME_DAY_SEED), [], []);
    expect(after.fingerprint).toBe(before.fingerprint);
  });

  it('a shown item is avoided more strongly than a previous-run item', () => {
    const skillId: EnglishSkillId = 'en-topic-emotions';
    // The listen-pick-picture pool of this topic is four words: small enough
    // to cover every word, so the draw must fall back to the least recently
    // seen one — the previous run's word, not this run's.
    const pool = new Set<number>();
    let firstSeed = -1;
    for (let s = 0; s < 2000; s++) {
      const drawn = drawDailyEnglishItem(skillId, 1, mulberry32(s), []);
      if (drawn.item.kind !== 'listen-pick-picture') continue;
      pool.add(drawn.fingerprint);
      if (firstSeed < 0) firstSeed = s;
    }
    expect(pool.size).toBe(4);
    const x = drawDailyEnglishItem(skillId, 1, mulberry32(firstSeed), []).fingerprint;
    const y = [...pool].find((fp) => fp !== x) ?? -1;
    expect(y).not.toBe(-1);
    const shown = [...pool].filter((fp) => fp !== y);
    const drawn = drawDailyEnglishItem(skillId, 1, mulberry32(firstSeed), [], [y], shown);
    expect(drawn.fingerprint).toBe(y);
  });
});
