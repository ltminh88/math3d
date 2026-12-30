// The forms of stages 17–20, drawn from small hand-written tables until the real
// tables stand: passages of 17 and 19, nature sentences of 18, jobs and names of 20.
import { afterAll, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { JobPlace } from './job-place';
import { rhymesOfStages } from './learning-order';
import type { NatureSentence } from './nature-sentence';
import type { Passage } from './passage';
import type { ThemeSentence } from './theme-sentence';
import { fillWord } from './viet-fill-word';
import { findInSentence } from './viet-find-in-sentence';
import { build } from './viet-forms';
import { kindsFor17To20 } from './viet-kinds-17-20';
import { matchJob } from './viet-match-job';
import {
  passageEvents,
  passageIdea,
  passagePicture,
  passageQuestion,
  passageTrueFalse,
} from './viet-passage-forms';
import { pictureSentence } from './viet-picture-sentence';
import { properName } from './viet-proper-name';
import { sentencePicture } from './viet-sentence-picture';
import { renderVietPrompt } from './viet-strings';
import { solve } from './viet-test-solver';
import type { VietWord } from './words';

const story = (who: string, pictures: [string, string], thing: string): Passage => ({
  sentences: [
    `${who} có một ${thing}.`,
    `${who} mang ${thing} ra sân.`,
    `${who} chơi với ${thing} cả buổi.`,
  ],
  pictures,
  questions: [
    { ask: `${who} có gì?`, right: thing, wrong: ['sách', thing === 'bóng' ? 'diều' : 'bóng'] },
    { ask: `${who} chơi ở đâu?`, right: 'ở sân', wrong: ['ở lớp', 'ở nhà'] },
  ],
  idea: {
    right: `${who} chơi với ${thing} ở sân.`,
    wrong: [`${who} đọc sách ở lớp.`, `${who} ngủ ở nhà.`],
  },
  events: [`${who} có ${thing}`, `${who} ra sân`, `${who} chơi cả buổi`],
});

const STORIES: readonly Passage[] = [
  story('Bé', ['👶', '🪁'], 'diều'),
  story('Bạn', ['👦', '🪁'], 'diều'),
  story('Bé', ['👶', '⚽'], 'bóng'),
  story('Bạn', ['👦', '⚽'], 'bóng'),
  story('Mẹ', ['👩', '🎂'], 'bánh'),
  story('Bà', ['👵', '🎂'], 'bánh'),
];

const para = (who: string, pictures: [string, string], place: string): Passage => ({
  sentences: [`${who} làm việc ở ${place}.`, `${who} đến sớm mỗi ngày.`],
  pictures,
  questions: [
    { ask: `${who} làm việc ở đâu?`, right: place, wrong: ['chợ', 'trường'] },
    { ask: `${who} đến khi nào?`, right: 'sớm', wrong: ['muộn', 'trưa'] },
  ],
  says: {
    right: `${who} đến ${place} sớm mỗi ngày.`,
    wrong: `${who} đến ${place} muộn mỗi ngày.`,
  },
});

const PARAS: readonly Passage[] = [
  para('Bác sĩ', ['🧑', '🏥'], 'bệnh viện'),
  para('Cô giáo', ['🧑', '🏫'], 'trường học'),
  para('Y tá', ['👩', '🏥'], 'bệnh viện'),
  para('Học sinh', ['👩', '🏫'], 'trường học'),
  para('Bác nông dân', ['🧑', '🌾'], 'cánh đồng'),
  para('Chú đầu bếp', ['👩', '🍳'], 'nhà bếp'),
];

const seenRow = (
  cards: string,
  asked: string,
  wrong: [string, string],
  right: string,
  wrongPictures: [string, string],
): NatureSentence => ({
  cards: cards.split('|'),
  asked,
  wrong,
  seen: { right, wrong: wrongPictures },
});

const picturedRow = (
  cards: string,
  pictures: [string, string],
  asked: string,
  wrong: [string, string],
): NatureSentence => ({ cards: cards.split('|'), pictures, asked, wrong });

const NATURE: readonly NatureSentence[] = [
  seenRow('bé|đếm|ba|con|vịt', 'ba', ['hai', 'bốn'], '🦆🦆🦆', ['🦆🦆', '🦆🦆🦆🦆']),
  seenRow('bông|hoa|đỏ|nở', 'đỏ', ['vàng', 'tím'], '🌹', ['🌻', '🪻']),
  seenRow('hai|con|bướm|bay', 'hai', ['một', 'ba'], '🦋🦋', ['🦋', '🦋🦋🦋']),
  picturedRow('bé|nhìn|biển|xanh', ['👶', '🌊'], 'biển', ['sông', 'hồ']),
  picturedRow('bạn|nhìn|biển|xanh', ['👦', '🌊'], 'biển', ['sông', 'hồ']),
  picturedRow('bé|thả|diều', ['👶', '🪁'], 'diều', ['bóng', 'sách']),
  picturedRow('bạn|thả|diều', ['👦', '🪁'], 'diều', ['bóng', 'sách']),
  picturedRow('thuyền|đi|trên|sông', ['⛵', '🌊'], 'thuyền', ['xe', 'tàu']),
  picturedRow('bé|ăn|xoài|chín', ['👶', '🥭'], 'xoài', ['chuối', 'cam']),
  picturedRow('bạn|ăn|xoài|chín', ['👦', '🥭'], 'xoài', ['chuối', 'cam']),
];

const JOBS: readonly JobPlace[] = [
  { job: 'bác sĩ', place: 'bệnh viện' },
  { job: 'giáo viên', place: 'trường học' },
  { job: 'nông dân', place: 'cánh đồng' },
  { job: 'đầu bếp', place: 'nhà bếp', alsoAt: ['bệnh viện'] },
  { job: 'thợ xây', place: 'công trường' },
  { job: 'lái xe', place: 'bến xe', alsoAt: ['trường học'] },
];

const nameRow = (cards: string, asked: string, wrong: [string, string]): ThemeSentence => ({
  cards: cards.split('|'),
  pictures: ['👶', '🏙️'],
  asked,
  wrong,
});

const NAMES: readonly ThemeSentence[] = [
  nameRow('bé|đi|Hà Nội', 'Hà Nội', ['Hà nội', 'hà Nội']),
  nameRow('mẹ|ở|Đà Nẵng', 'Đà Nẵng', ['Đà nẵng', 'đà Nẵng']),
  nameRow('bạn|Minh Anh|học|giỏi', 'Minh Anh', ['Minh anh', 'minh Anh']),
  nameRow('bé|đến|Nha Trang', 'Nha Trang', ['Nha trang', 'nha Trang']),
];

const THEME20: readonly ThemeSentence[] = [
  { cards: ['bạn', 'thả', 'diều'], pictures: ['👦', '🪁'], asked: 'diều', wrong: ['bóng', 'sách'] },
  { cards: ['bé', 'đá', 'bóng'], pictures: ['👶', '⚽'], asked: 'bóng', wrong: ['diều', 'sách'] },
  { cards: ['bạn', 'đá', 'bóng'], pictures: ['👦', '⚽'], asked: 'bóng', wrong: ['diều', 'sách'] },
  { cards: ['bé', 'thả', 'diều'], pictures: ['👶', '🪁'], asked: 'diều', wrong: ['bóng', 'sách'] },
];

const BUILD_WORDS: readonly VietWord[] = [
  { word: 'biển', phrase: 'biển xanh', picture: '🌊' },
  { word: 'diều', phrase: 'thả diều', picture: '🪁' },
  { word: 'xoài', phrase: 'xoài chín', picture: '🥭' },
  { word: 'chuối', phrase: 'chuối chín', picture: '🍌' },
  { word: 'bóng', phrase: 'đá bóng', picture: '⚽' },
];

const TABLES = {
  passages: STORIES,
  nature: NATURE,
  theme: THEME20,
  names: NAMES,
  jobs: JOBS,
  buildWords: BUILD_WORDS,
};

afterAll(() => setLanguage('vi'));

describe('passage forms of stages 17 and 19', () => {
  it('the solver answers all five passage forms in both languages', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        const rng = () => mulberry32(seed * 31 + 7);
        expect(solve(passagePicture(rng(), 17, 1, STORIES), [], [], { passages: STORIES })).toBe(
          'passage-picture',
        );
        expect(solve(passageQuestion(rng(), 17, 1, STORIES), [], [], { passages: STORIES })).toBe(
          'passage-question',
        );
        expect(solve(passageQuestion(rng(), 19, 3, PARAS), [], [], { passages: PARAS })).toBe(
          'passage-question',
        );
        expect(solve(passageIdea(rng(), 17, 3, STORIES), [], [], { passages: STORIES })).toBe(
          'passage-idea',
        );
        expect(solve(passageEvents(rng(), 17, 2, STORIES), [], [], { passages: STORIES })).toBe(
          'passage-events',
        );
        expect(solve(passageTrueFalse(rng(), 19, 2, PARAS), [], [], { passages: PARAS })).toBe(
          'passage-true-false',
        );
      }
    }
    setLanguage('vi');
  });

  it('word is the first sentence and params carry the whole passage and the buttons', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = passageQuestion(mulberry32(seed), 17, 2, STORIES);
      const owner = STORIES.find((one) => one.sentences[0] === item.word);
      expect(owner).toBeDefined();
      expect(item.story.params?.passage).toBe(owner?.sentences.join(' '));
      expect(item.story.params?.words).toContain(owner?.questions[1].right);
      const step = item.steps[0];
      expect(step?.kind).toBe('choice');
      if (step?.kind === 'choice')
        expect(renderVietPrompt(step.prompt)).toBe(owner?.questions[1].ask);
    }
  });

  it('tier 1 asks the first question, tiers 2 and 3 the second', () => {
    for (const [tier, at] of [
      [1, 0],
      [2, 1],
      [3, 1],
    ] as const)
      for (let seed = 0; seed < 100; seed++) {
        const item = passageQuestion(mulberry32(seed), 17, tier, STORIES);
        const owner = STORIES.find((one) => one.sentences[0] === item.word);
        const step = item.steps[0];
        if (step?.kind === 'choice')
          expect(renderVietPrompt(step.prompt)).toBe(owner?.questions[at].ask);
      }
  });

  it('passage-events never stands in order and settles on the events as a sentence', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = passageEvents(mulberry32(seed), 17, 2, STORIES);
      const step = item.steps[0];
      expect(step?.kind).toBe('order');
      if (step?.kind !== 'order') continue;
      const cards = step.tiles.map(renderVietPrompt);
      const spelled = step.answer.map((at) => cards[at]);
      expect(cards).not.toEqual(spelled);
      expect(renderVietPrompt(step.solved ?? { key: '' })).toBe(
        `${spelled.join(', ').charAt(0).toUpperCase()}${spelled.join(', ').slice(1)}.`,
      );
    }
  });

  it('one passage keeps one word across every form', () => {
    const words = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      words.add(passagePicture(mulberry32(seed), 17, 1, STORIES).word);
      words.add(passageIdea(mulberry32(seed), 17, 3, STORIES).word);
      words.add(passageEvents(mulberry32(seed), 17, 2, STORIES).word);
    }
    expect([...words].sort()).toEqual(STORIES.map((one) => one.sentences[0]).sort());
  });

  it('passage-true-false: half the statements match the text', () => {
    let right = 0;
    for (let seed = 0; seed < 400; seed++) {
      const item = passageTrueFalse(mulberry32(seed), 19, 2, PARAS);
      const step = item.steps[0];
      if (step?.kind === 'verdict' && step.answer) right++;
    }
    expect(right).toBeGreaterThan(140);
    expect(right).toBeLessThan(260);
  });
});

describe('nature forms of stage 18', () => {
  it('seen sentences deal their seen pictures in the three old forms', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        expect(solve(sentencePicture(mulberry32(seed), 18, 1, NATURE), [], NATURE)).toBe(
          'sentence-picture',
        );
        expect(solve(pictureSentence(mulberry32(seed), 18, 3, NATURE), [], NATURE)).toBe(
          'picture-sentence',
        );
        expect(solve(fillWord(mulberry32(seed), 18, 1, NATURE), [], NATURE)).toBe('fill-word');
      }
    }
    setLanguage('vi');
  });

  it('find-in-sentence asks a rhyme of stages 9–12 standing in one syllable only', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++)
        expect(solve(findInSentence(mulberry32(seed), 18, 2, NATURE), [], NATURE)).toBe(
          'find-in-sentence',
        );
    }
    setLanguage('vi');
  });

  it('the rhyme asked about is new to stages 9–12', () => {
    const fresh = rhymesOfStages(9, 12);
    for (let seed = 0; seed < 200; seed++) {
      const item = findInSentence(mulberry32(seed), 18, 2, NATURE);
      expect(fresh.has(item.story.params?.rhyme as string)).toBe(true);
    }
  });

  it('build at stage 18 takes a pictured word with a rhyme of stages 9–12', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = build(mulberry32(seed), 18, 3, BUILD_WORDS);
      expect(item.skillId).toBe('viet1-stage18');
      expect(['biển', 'diều', 'xoài', 'chuối']).toContain(item.word);
      expect(solve(item, BUILD_WORDS)).toBe('build');
    }
  });
});

describe('job and name forms of stage 20', () => {
  it('match-job and proper-name solve in both languages', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (let seed = 0; seed < 200; seed++) {
        expect(solve(matchJob(mulberry32(seed), 20, 1, JOBS), [], [], { jobs: JOBS })).toBe(
          'match-job',
        );
        expect(solve(properName(mulberry32(seed), 20, 2, NAMES), [], NAMES)).toBe('proper-name');
      }
    }
    setLanguage('vi');
  });

  it('proper-name keeps the capital in the settled sentence', () => {
    for (let seed = 0; seed < 100; seed++) {
      const item = properName(mulberry32(seed), 20, 3, NAMES);
      const step = item.steps[0];
      if (step?.kind === 'choice')
        expect(renderVietPrompt(step.solved ?? { key: '' })).toContain(item.word.split(' ').at(-1));
    }
  });
});

describe('kindsFor 17–20 follows the table of forms', () => {
  const kindsOf = (stage: number, tier: 1 | 2 | 3, tables = TABLES) =>
    kindsFor17To20(stage, tier, true, tables).map(
      (make, at) => make(mulberry32(at * 13 + stage), stage, tier).kind,
    );

  it('stage 17 and 19', () => {
    expect(kindsOf(17, 1)).toEqual(['passage-question', 'passage-question', 'passage-picture']);
    expect(kindsOf(17, 2)).toEqual(['passage-events', 'passage-events', 'passage-question']);
    expect(kindsOf(17, 3)).toEqual([
      'passage-idea',
      'passage-idea',
      'passage-events',
      'passage-question',
    ]);
    const paras = { ...TABLES, passages: PARAS };
    expect(kindsOf(19, 1, paras)).toEqual([
      'passage-question',
      'passage-question',
      'passage-picture',
    ]);
    expect(kindsOf(19, 2, paras)).toEqual([
      'passage-true-false',
      'passage-true-false',
      'passage-question',
    ]);
    expect(kindsOf(19, 3, paras)).toEqual([
      'passage-question',
      'passage-question',
      'passage-true-false',
    ]);
  });

  it('stage 18 and 20', () => {
    expect(kindsOf(18, 1)).toEqual(['sentence-picture', 'sentence-picture', 'fill-word']);
    expect(kindsOf(18, 2)).toEqual(['find-in-sentence', 'find-in-sentence', 'fill-word']);
    expect(kindsOf(18, 3)).toEqual(['find-in-sentence', 'picture-sentence', 'fill-word', 'build']);
    expect(kindsOf(20, 1)).toEqual(['sentence-picture', 'fill-word', 'match-job']);
    expect(kindsOf(20, 2)).toEqual(['order', 'order', 'proper-name']);
    expect(kindsOf(20, 3)).toEqual([
      'proper-name',
      'proper-name',
      'order',
      'match-job',
      'picture-sentence',
    ]);
  });

  it('a form stands only while its table stands', () => {
    expect(kindsFor17To20(17, 1, true, { ...TABLES, passages: [] })).toEqual([]);
    expect(kindsFor17To20(18, 1, true, { ...TABLES, nature: [] })).toEqual([]);
    expect(kindsFor17To20(20, 1, true, { ...TABLES, theme: [], names: [], jobs: [] })).toEqual([]);
  });

  it('order at stage 20 takes both tables', () => {
    const words = new Set<string>();
    const orderKind = kindsFor17To20(20, 2, true, TABLES)[0];
    for (let seed = 0; seed < 200; seed++)
      words.add(orderKind?.(mulberry32(seed), 20, 2).word ?? '');
    expect([...words].some((word) => word.includes('Hà Nội'))).toBe(true);
    expect([...words].some((word) => word.includes('diều'))).toBe(true);
  });

  it('english hints of the new forms fit in 79 characters', () => {
    setLanguage('en');
    const items = [
      passagePicture(mulberry32(1), 17, 1, STORIES),
      passageQuestion(mulberry32(1), 17, 1, STORIES),
      passageIdea(mulberry32(1), 17, 3, STORIES),
      passageTrueFalse(mulberry32(1), 19, 2, PARAS),
      passageEvents(mulberry32(1), 17, 2, STORIES),
      findInSentence(mulberry32(1), 18, 2, NATURE),
      matchJob(mulberry32(1), 20, 1, JOBS),
      properName(mulberry32(1), 20, 2, NAMES),
    ];
    for (const item of items)
      for (const hint of item.hints[0] ?? [])
        expect(renderVietPrompt(hint).length).toBeLessThanOrEqual(79);
    setLanguage('vi');
  });

  it('the first question of each new form is made in under 100 ms', () => {
    const makers: (() => unknown)[] = [
      () => passagePicture(mulberry32(1), 17, 1, STORIES),
      () => passageQuestion(mulberry32(1), 17, 1, STORIES),
      () => passageIdea(mulberry32(1), 17, 3, STORIES),
      () => passageTrueFalse(mulberry32(1), 19, 2, PARAS),
      () => passageEvents(mulberry32(1), 17, 2, STORIES),
      () => findInSentence(mulberry32(1), 18, 2, NATURE),
      () => matchJob(mulberry32(1), 20, 1, JOBS),
      () => properName(mulberry32(1), 20, 2, NAMES),
    ];
    for (const make of makers) {
      const started = performance.now();
      make();
      expect(performance.now() - started).toBeLessThan(100);
    }
  });
});
