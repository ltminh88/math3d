// The forms of stages 21–24, drawn from a small hand-written table until the real
// long-passage tables stand: two questions on one text, finding a rhyme in it, its
// missing word, what it is about, its last sentence, and the review stage.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { rhymesOfStages } from './learning-order';
import type { LongPassage } from './long-passage';
import { findInPassage } from './viet-find-in-sentence';
import type { VietItem } from './viet-item';
import { kindsFor21To24 } from './viet-kinds-21-24';
import { passageAbout, passageEnding, passageGap, passagePair } from './viet-long-passage-forms';
import { passageEvents, passagePicture, passageTrueFalse } from './viet-passage-forms';
import { makeReviewItem, REVIEW_GROUPS } from './viet-review';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';

const WHO: readonly (readonly [string, string])[] = [
  ['Bé', '👶'],
  ['Bạn', '👦'],
  ['Mẹ', '👩'],
  ['Bà', '👵'],
];
const THING: readonly (readonly [string, string])[] = [
  ['diều', '🪁'],
  ['bóng', '⚽'],
  ['bánh', '🎂'],
  ['sách', '📖'],
];
const PLACE = ['sân', 'lớp', 'nhà', 'vườn'];

const longPassage = (
  who: string,
  whoPicture: string,
  thing: string,
  thingPicture: string,
  place: string,
): LongPassage => ({
  sentences: [
    `${who} có một ${thing}.`,
    `${who} mang ${thing} ra ${place}.`,
    `${who} chơi với ${thing} ở ${place}.`,
    `${who} cười vui cả buổi.`,
  ],
  pictures: [whoPicture, thingPicture],
  questions: [
    { ask: `${who} có gì?`, right: thing, wrong: ['cặp', 'mũ'] },
    { ask: `${who} chơi ở đâu?`, right: `ở ${place}`, wrong: ['ở chợ', 'ở trường'] },
    { ask: `${who} thấy thế nào?`, right: 'vui', wrong: ['buồn', 'mệt'] },
  ],
  about: {
    right: `${who} chơi với ${thing}`,
    wrong: [`${who} có một ${thing}`, `${who} cười vui`],
  },
  says: {
    right: `${who} chơi với ${thing} ở ${place}.`,
    wrong: `${who} chơi với ${thing} ở chợ.`,
  },
  gap: { word: 'cười', wrong: ['khóc', 'ngủ'] },
  events: [`${who} có ${thing}`, `${who} ra ${place}`, `${who} chơi`, `${who} cười vui`],
  endings: [`${who} khóc cả buổi.`, `${who} ngủ ở ${place}.`],
});

const TABLE: readonly LongPassage[] = WHO.flatMap(([who, whoPicture], at) =>
  THING.map(([thing, thingPicture], on) =>
    longPassage(who, whoPicture, thing, thingPicture, PLACE[(at + on) % PLACE.length] as string),
  ),
);

afterAll(() => setLanguage('vi'));

const rightTexts = (item: VietItem): string[] =>
  item.steps.flatMap((step) =>
    step.kind === 'choice'
      ? step.options.filter((one) => one.correct).map((one) => renderVietPrompt(one.label))
      : [],
  );

describe('long passage forms of stages 21–23', () => {
  it('the hand table keeps the length of a real one', () => {
    for (const passage of TABLE)
      expect(passage.sentences.join(' ').length).toBeLessThanOrEqual(115);
  });

  it('every form solves from what the child sees, in both languages', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const rng = () => mulberry32(seed * 31 + 7);
        const tables = { passages: TABLE };
        expect(solve(passagePair(rng(), 21, 1, TABLE, 0), [], [], tables)).toBe('passage-pair');
        expect(solve(passagePair(rng(), 21, 2, TABLE, 1), [], [], tables)).toBe('passage-pair');
        expect(solve(findInPassage(rng(), 21, 3, TABLE), [], [], tables)).toBe('find-in-passage');
        expect(solve(passageGap(rng(), 22, 1, TABLE), [], [], tables)).toBe('passage-gap');
        expect(solve(passageAbout(rng(), 22, 3, TABLE), [], [], tables)).toBe('passage-about');
        expect(solve(passageEnding(rng(), 23, 1, TABLE), [], [], tables)).toBe('passage-ending');
        expect(solve(passagePicture(rng(), 21, 1, TABLE), [], [], tables)).toBe('passage-picture');
        expect(solve(passageTrueFalse(rng(), 22, 2, TABLE), [], [], tables)).toBe(
          'passage-true-false',
        );
        expect(solve(passageEvents(rng(), 23, 2, TABLE), [], [], tables)).toBe('passage-events');
      }
    }
    setLanguage('vi');
  });

  it('passage-pair: two steps in question order, two hint pairs, six buttons in params', () => {
    for (const [tier, first] of [
      [1, 0],
      [2, 1],
      [3, 1],
    ] as const)
      for (let seed = 0; seed < 100; seed++) {
        const item = passagePair(mulberry32(seed), 21, tier, TABLE, first);
        const owner = TABLE.find((one) => one.sentences[0] === item.word) as LongPassage;
        expect(item.steps).toHaveLength(2);
        expect(item.hints).toHaveLength(2);
        item.steps.forEach((step, at) => {
          expect(step.kind).toBe('choice');
          if (step.kind === 'choice') {
            expect(renderVietPrompt(step.prompt)).toBe(owner.questions?.[first + at]?.ask);
            expect(step.options).toHaveLength(3);
          }
        });
        const words = String(item.story.params?.words).split(', ');
        expect(words).toHaveLength(6);
        expect(item.story.params?.passage).toBe(owner.sentences.join(' '));
      }
  });

  it('find-in-passage asks a rhyme of stages 5–12, preferring 9–12, never a name', () => {
    const fresh = rhymesOfStages(9, 12);
    const learned = rhymesOfStages(5, 12);
    for (let seed = 0; seed < 200; seed++) {
      const item = findInPassage(mulberry32(seed), 21, 3, TABLE);
      const rhyme = item.story.params?.rhyme as string;
      expect(learned.has(rhyme)).toBe(true);
      expect(fresh.has(rhyme)).toBe(true);
    }
    const named: LongPassage[] = [
      {
        sentences: ['Nam và Hà đi học.', 'Nam mang cặp mới.', 'Hà cười vui.'],
        questions: [
          { ask: 'Ai đi học?', right: 'Nam', wrong: ['Bé', 'Mẹ'] },
          { ask: 'Nam mang gì?', right: 'cặp', wrong: ['mũ', 'sách'] },
          { ask: 'Hà thấy thế nào?', right: 'vui', wrong: ['buồn', 'mệt'] },
        ],
      },
    ];
    for (let seed = 0; seed < 200; seed++) {
      const item = findInPassage(mulberry32(seed), 21, 3, named);
      const step = item.steps[0];
      if (step?.kind === 'choice')
        for (const option of step.options)
          expect(['nam', 'hà']).not.toContain(renderVietPrompt(option.label));
      expect(solve(item, [], [], { passages: named })).toBe('find-in-passage');
    }
  });

  it('passage-gap prints the blank and settles on the whole sentence', () => {
    for (let seed = 0; seed < 100; seed++) {
      const item = passageGap(mulberry32(seed), 22, 1, TABLE);
      const owner = TABLE.find((one) => one.sentences[0] === item.word) as LongPassage;
      expect(String(item.story.params?.blank)).toContain('___');
      expect(String(item.story.params?.blank)).not.toContain('cười');
      const step = item.steps[0];
      if (step?.kind === 'choice')
        expect(renderVietPrompt(step.solved ?? { key: '' })).toBe(owner.sentences[3]);
    }
  });

  it('passage-ending prints three sentences and offers the fourth as in a book', () => {
    for (let seed = 0; seed < 100; seed++) {
      const item = passageEnding(mulberry32(seed), 23, 1, TABLE);
      const owner = TABLE.find((one) => one.sentences[0] === item.word) as LongPassage;
      expect(item.story.params?.passage).toBe(owner.sentences.slice(0, 3).join(' '));
      expect(rightTexts(item)).toEqual([owner.sentences[3]]);
    }
  });

  it('hints never hold the answer, and english hints fit in 79 characters', () => {
    setLanguage('en');
    const items = [
      passagePair(mulberry32(1), 21, 1, TABLE, 0),
      findInPassage(mulberry32(1), 21, 3, TABLE),
      passageGap(mulberry32(1), 22, 1, TABLE),
      passageAbout(mulberry32(1), 22, 3, TABLE),
      passageEnding(mulberry32(1), 23, 1, TABLE),
    ];
    for (const item of items) {
      for (const pair of item.hints)
        for (const hint of pair) {
          expect(renderVietPrompt(hint).length).toBeLessThanOrEqual(79);
          for (const right of rightTexts(item)) expect(renderVietPrompt(hint)).not.toContain(right);
        }
    }
    setLanguage('vi');
  });

  it('kindsFor 21–23 follows the table of forms', () => {
    const kindsOf = (stage: number, tier: 1 | 2 | 3) =>
      kindsFor21To24(stage, tier, true, TABLE).map(
        (make, at) => make(mulberry32(at * 13 + stage), stage, tier).kind,
      );
    expect(kindsOf(21, 1)).toEqual(['passage-picture', 'passage-pair', 'passage-pair']);
    expect(kindsOf(21, 2)).toEqual(['passage-pair', 'passage-pair', 'find-in-passage']);
    expect(kindsOf(21, 3)).toEqual(['find-in-passage', 'find-in-passage', 'passage-pair']);
    expect(kindsOf(22, 1)).toEqual(['passage-picture', 'passage-gap', 'passage-gap']);
    expect(kindsOf(22, 2)).toEqual(['passage-true-false', 'passage-true-false', 'passage-gap']);
    expect(kindsOf(22, 3)).toEqual(['passage-about', 'passage-about', 'passage-true-false']);
    expect(kindsOf(23, 1)).toEqual(['passage-picture', 'passage-ending', 'passage-ending']);
    expect(kindsOf(23, 2)).toEqual(['passage-events', 'passage-events', 'passage-ending']);
    expect(kindsOf(23, 3)).toEqual(['passage-events', 'passage-events', 'passage-ending']);
    expect(kindsFor21To24(21, 1, true, [])).toEqual([]);
  });

  it('200 runs of eight repeat no passage, and none from the run before', () => {
    for (const stage of [21, 22, 23]) {
      const kindsByTier = ([1, 2, 3] as const).map((tier) =>
        kindsFor21To24(stage, tier, true, TABLE),
      );
      let before = new Set<string>();
      for (let run = 0; run < 200; run++) {
        const tier = ((run % 3) + 1) as 1 | 2 | 3;
        const kinds = kindsByTier[tier - 1] as (typeof kindsByTier)[number];
        const rng = mulberry32(run * 101 + stage * 7 + tier);
        const words = new Set<string>();
        for (let tries = 0; words.size < 8 && tries < 500; tries++) {
          const make = kinds[Math.floor(rng() * kinds.length)] as (typeof kinds)[number];
          const item = make(rng, stage, tier);
          if (!before.has(item.word)) words.add(item.word);
        }
        expect(words.size).toBe(8);
        before = words;
      }
    }
  });
});

describe('stage 24 reviews four groups', () => {
  const fakeItem = (stage: number): VietItem =>
    ({
      skillId: `viet1-stage${stage}`,
      tier: 1,
      kind: 'picture-word',
      word: `stage-${stage}`,
      story: { key: 'pictureWord' },
      steps: [],
      work: [],
      hints: [],
      numbers: `stage-${stage}`,
      asks: ['picture-word'],
    }) as unknown as VietItem;

  it('draws each group alike and each stage of a group alike', () => {
    const groups = [0, 0, 0, 0];
    const stages = new Map<number, number>();
    for (let seed = 0; seed < 8000; seed++) {
      const item = makeReviewItem(mulberry32(seed), 2, true, (stage) => fakeItem(stage));
      expect(item.skillId).toBe('viet1-stage24');
      const group = Number(String(item.asks?.[0]).split('-').at(-1)) - 1;
      groups[group] = (groups[group] ?? 0) + 1;
      const stage = Number(item.word.split('-')[1]);
      expect(REVIEW_GROUPS[group]).toContain(stage);
      expect(item.asks?.[1]).toBe(item.kind);
      stages.set(stage, (stages.get(stage) ?? 0) + 1);
    }
    for (const count of groups) {
      expect(count).toBeGreaterThan(1700);
      expect(count).toBeLessThan(2300);
    }
    for (const group of REVIEW_GROUPS) {
      const counts = group.map((stage) => stages.get(stage) ?? 0);
      const mean = counts.reduce((sum, one) => sum + one, 0) / counts.length;
      for (const count of counts) expect(Math.abs(count - mean)).toBeLessThan(mean * 0.35);
    }
  });

  it('a run of eight holds all four groups, none more than three', () => {
    // The run planner lets the groups in `asks` take turns: the least had goes first.
    for (let run = 0; run < 200; run++) {
      const rng = mulberry32(run * 37 + 24);
      const had = [0, 0, 0, 0];
      for (let at = 0; at < 8; at++) {
        let item = makeReviewItem(rng, 1, true, (stage) => fakeItem(stage));
        for (let tries = 0; tries < 100; tries++) {
          const group = Number(String(item.asks?.[0]).split('-').at(-1)) - 1;
          if (had[group] === Math.min(...had)) break;
          item = makeReviewItem(rng, 1, true, (stage) => fakeItem(stage));
        }
        const group = Number(String(item.asks?.[0]).split('-').at(-1)) - 1;
        had[group] = (had[group] ?? 0) + 1;
      }
      expect(Math.min(...had)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...had)).toBeLessThanOrEqual(3);
    }
  });

  it('keeps tier and voice, and steps past a stage with no table yet', () => {
    const seen: string[] = [];
    const item = makeReviewItem(mulberry32(3), 3, false, (stage, _rng, tier, voice) => {
      seen.push(`${stage}/${tier}/${voice}`);
      if (![1, 9, 13, 17].includes(stage)) throw new Error('no table');
      return fakeItem(stage);
    });
    expect(['stage-1', 'stage-9', 'stage-13', 'stage-17']).toContain(item.word);
    for (const call of seen) expect(call.endsWith('/3/false')).toBe(true);
  });
});
