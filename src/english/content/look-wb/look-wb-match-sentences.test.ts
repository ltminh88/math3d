import { describe, expect, it } from 'vitest';
import { lookWordByName } from '../look/look-units';
import { splitByLessonUnit } from './look-wb-item-rules';
import { lookAlike } from './look-wb-look-alike-families';
import { MATCH_SENTENCES, type MatchSentence } from './look-wb-match-sentences';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';

const pictureOf = (entry: MatchSentence): string | null | undefined =>
  lookWordByName(entry.word)?.picture;

/** Two sentences a board may show together: different pictures, not look-alikes. */
const canShareBoard = (a: MatchSentence, b: MatchSentence): boolean =>
  a !== b && pictureOf(a) !== pictureOf(b) && !lookAlike(a.word, b.word);

describe('match sentences (written content)', () => {
  it('each sentence is one short American sentence of at most 6 words', () => {
    for (const { sentence } of MATCH_SENTENCES) {
      expect(sentence).toMatch(/^[A-Z][A-Za-z' ,]*\.$/);
      expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(6);
      expect(sentence).not.toMatch(/colour|favourite|\bmum\b|\bfilms?\b|have a (bath|shower)/i);
    }
    expect(new Set(MATCH_SENTENCES.map((e) => e.sentence)).size).toBe(MATCH_SENTENCES.length);
  });

  it('every lesson has a varied pool of sentences about its own unit', () => {
    const ownCount = (stage: number): number => {
      const pool = MATCH_SENTENCES.filter((e) => e.minStage <= stage);
      return splitByLessonUnit(lookWbUnitForStage(stage), pool, (e) => e.word)?.own.length ?? 0;
    };
    expect(MATCH_SENTENCES.filter((e) => e.minStage <= 2).length).toBeGreaterThanOrEqual(9);
    expect(ownCount(3)).toBeGreaterThanOrEqual(12);
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson')) {
      expect(ownCount(row.stage), `stage ${row.stage}`).toBeGreaterThanOrEqual(6);
    }
  });

  it('each sentence names its own picture word, a LOOK word with a picture', () => {
    for (const entry of MATCH_SENTENCES) {
      expect(pictureOf(entry), entry.word).toBeTruthy();
      expect(bankWordsIn(entry.sentence), entry.sentence).toContain(entry.word);
    }
  });

  it('each sentence starts at the first workbook stage that has taught all its words', () => {
    for (const entry of MATCH_SENTENCES) {
      const needed = [...new Set([entry.word, ...bankWordsIn(entry.sentence)])];
      expect(earliestStage(needed), entry.sentence).toBe(entry.minStage);
    }
  });

  it('on any board, a sentence fits exactly one of the shown pictures', () => {
    for (const a of MATCH_SENTENCES) {
      const named = bankWordsIn(a.sentence);
      for (const b of MATCH_SENTENCES.filter((other) => canShareBoard(a, other))) {
        const clash = named.filter((word) => lookAlike(word, b.word));
        expect(clash, `"${a.sentence}" also fits the ${b.word} picture`).toEqual([]);
      }
    }
  });
});
