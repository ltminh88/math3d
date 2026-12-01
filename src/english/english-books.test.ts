// English books (two-modes Phase 1): the CEC descriptor equals today's
// constants, the Look descriptor pins its 33 ids and one seed unit.
import { describe, expect, it } from 'vitest';
import { unitForStage } from './content/units';
import { ENGLISH_BOOKS, type EnglishBook, englishBookHasWords } from './english-books';
import { ENGLISH_SKILL_IDS } from './english-skill-entries';
import type { EnglishWord } from './english-types';
import { LOOK_SKILL_IDS } from './look-skill-ids';

describe('ENGLISH_BOOKS.cec', () => {
  it('mirrors today constants: 49 stages, 8 rounds (10 for appended stages), 49 skills, pack key current', () => {
    const cec = ENGLISH_BOOKS.cec;
    expect(cec.id).toBe('cec');
    expect(cec.levelId).toBe('island');
    expect(cec.stages).toBe(49);
    expect(cec.rounds).toBe(8);
    expect(cec.skillIds).toBe(ENGLISH_SKILL_IDS);
    expect(cec.skillIds).toHaveLength(49);
    expect(cec.packKey).toBe('current');
    expect(cec.spelling).toBe('en-US');
    expect(cec.stageNames).toEqual([
      'A–D',
      'E–H',
      'I–L',
      'M–P',
      'Q–T',
      'U–X',
      'Y–Z',
      'A–Z',
      'A–D nhận biết',
      'A',
      'B',
      'C',
      'D',
      'E–H nhận biết',
      'Ôn tập 1',
      'E',
      'F',
      'G',
      'H',
      'I–L nhận biết',
      'Ôn tập 2',
      'I',
      'J',
      'K',
      'L',
      'M–P nhận biết',
      'Ôn tập 3',
      'M',
      'N',
      'O',
      'P',
      'Q–T nhận biết',
      'Ôn tập 4',
      'Q',
      'R',
      'S',
      'T',
      'U–X nhận biết',
      'Ôn tập 5',
      'U',
      'V',
      'W',
      'X',
      'W–Z nhận biết',
      'Ôn tập 6',
      'Y',
      'Z',
      'A–Z · Xếp chữ 1',
      'A–Z · Xếp chữ 2',
    ]);
    expect(cec.unitForStage(1)).toBe(unitForStage(1));
    expect(cec.unitForStage(8).skillIds).toBe(ENGLISH_SKILL_IDS);
    // roundsFor reads the unit's override (absent for stages 1–8 → the
    // book's 8; appended stages override to 10).
    expect(cec.roundsFor(1)).toBe(8);
    expect(cec.roundsFor(8)).toBe(8);
    expect(cec.roundsFor(9)).toBe(10);
    expect(cec.roundsFor(49)).toBe(10);
    expect(cec.stages).toBe(cec.stageNames.length);
  });
});

describe('ENGLISH_BOOKS.look', () => {
  it('pins 46 ids in order, 52 stages, pack key look, real units', () => {
    const look = ENGLISH_BOOKS.look;
    expect(look.id).toBe('look');
    expect(look.levelId).toBe('look');
    expect(look.stages).toBe(52);
    expect(look.rounds).toBe(8);
    expect(look.skillIds).toBe(LOOK_SKILL_IDS);
    expect(look.skillIds).toHaveLength(46);
    expect(look.skillIds.slice(0, 3)).toEqual([
      'en-look-starter-numbers',
      'en-look-starter-colors',
      'en-look-starter-greetings',
    ]);
    expect(look.skillIds.slice(3, 15)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `en-look-u${n}-words`),
    );
    expect(look.skillIds.slice(15, 27)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `en-look-u${n}-pattern`),
    );
    expect(look.skillIds.slice(27, 29)).toEqual([
      'en-look-phonics-initial',
      'en-look-phonics-short-vowels',
    ]);
    expect(look.skillIds.slice(29, 33)).toEqual([
      'en-look-trace',
      'en-look-initial-sound-match',
      'en-look-listen-sentence',
      'en-look-read-answer',
    ]);
    // 2B appends the Starter pattern skill + the 12 question-form skills.
    expect(look.skillIds.slice(33)).toEqual([
      'en-look-starter-pattern',
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `en-look-u${n}-pattern-questions`),
    ]);
    expect(look.packKey).toBe('look');
    expect(look.spelling).toBe('en-US');
    expect(look.stageNames).toEqual([
      'Starter',
      'U1–2',
      'U3–4',
      'U5–6',
      'U7–8',
      'U9–10',
      'U11–12',
      'Review',
      'Starter Từ mới',
      'Starter Câu hỏi',
      'U1 Từ mới',
      'U1 Câu hỏi',
      'U1 Luyện từ',
      'U2 Từ mới',
      'U2 Câu hỏi',
      'U2 Luyện từ',
      'Ôn tập 1',
      'U3 Từ mới',
      'U3 Câu hỏi',
      'U3 Luyện từ',
      'U4 Từ mới',
      'U4 Câu hỏi',
      'U4 Luyện từ',
      'Ôn tập 2',
      'U5 Từ mới',
      'U5 Câu hỏi',
      'U5 Luyện từ',
      'U6 Từ mới',
      'U6 Câu hỏi',
      'U6 Luyện từ',
      'Ôn tập 3',
      'U7 Từ mới',
      'U7 Câu hỏi',
      'U7 Luyện từ',
      'U8 Từ mới',
      'U8 Câu hỏi',
      'U8 Luyện từ',
      'Ôn tập 4',
      'U9 Từ mới',
      'U9 Câu hỏi',
      'U9 Luyện từ',
      'U10 Từ mới',
      'U10 Câu hỏi',
      'U10 Luyện từ',
      'Ôn tập 5',
      'U11 Từ mới',
      'U11 Câu hỏi',
      'U11 Luyện từ',
      'U12 Từ mới',
      'U12 Câu hỏi',
      'U12 Luyện từ',
      'Ôn tập 6',
    ]);
    const starter = look.unitForStage(1);
    expect(starter.id).toBe('look-unit-1');
    expect(starter.stage).toBe(1);
    expect(starter.skillIds).toEqual([
      'en-look-starter-numbers',
      'en-look-starter-colors',
      'en-look-starter-greetings',
    ]);
    expect(starter.words.length).toBeGreaterThan(20);
    expect(look.unitForStage(8).skillIds).toBe(LOOK_SKILL_IDS);
    expect(look.unitForStage(8).kind).toBe('review');
    expect(ENGLISH_BOOKS.cec.unitForStage(8).kind).toBe('review');
    expect(look.roundsFor(1)).toBe(8);
    // 2B stages: the Starter pattern stage, a reading stage (6 rounds),
    // a block review (10 rounds), the last stage.
    expect(look.unitForStage(10).skillIds).toEqual(['en-look-starter-pattern']);
    expect(look.unitForStage(13).kind).toBe('reading');
    expect(look.roundsFor(13)).toBe(6);
    expect(look.unitForStage(17).kind).toBe('review');
    expect(look.roundsFor(17)).toBe(10);
    expect(look.unitForStage(52).title).toBe('Ôn tập 6');
    expect(look.stages).toBe(look.stageNames.length);
    expect(() => look.unitForStage(0)).toThrow('no unit for stage 0');
    expect(() => look.unitForStage(53)).toThrow('no unit for stage 53');
  });
});

describe('englishBookHasWords', () => {
  it('is true for the filled Look book and for CEC', () => {
    // Phase 4 fills the Look book, so the gate opens by itself (R163);
    // #111's placeholder-era expectation (false for Look) is gone.
    expect(englishBookHasWords(ENGLISH_BOOKS.look)).toBe(true);
    expect(englishBookHasWords(ENGLISH_BOOKS.cec)).toBe(true);
  });

  it('is false when every stage is wordless', () => {
    const wordless = {
      ...ENGLISH_BOOKS.look.unitForStage(1),
      words: Object.freeze([] as readonly EnglishWord[]),
    };
    const book: EnglishBook = {
      ...ENGLISH_BOOKS.look,
      unitForStage: () => wordless,
    };
    expect(englishBookHasWords(book)).toBe(false);
  });

  it('skips stages with no unit and finds words in a later stage', () => {
    const book: EnglishBook = {
      ...ENGLISH_BOOKS.look,
      unitForStage: (stage) => {
        if (stage === 2) return ENGLISH_BOOKS.cec.unitForStage(1);
        throw new Error(`no unit for stage ${stage}`);
      },
    };
    expect(englishBookHasWords(book)).toBe(true);
  });
});
