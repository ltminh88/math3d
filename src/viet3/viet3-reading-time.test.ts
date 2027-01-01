// How long a child of grade 3 may read before an answer counts as slow: everything a question prints,
// and a whole text only once, at the first of its four questions.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { readingMs } from '../learning/reading-time';
import { mulberry32 } from '../learning/seeded-rng';
import { createSessionRecorder } from '../learning/session-recorder';
import type { LevelLearning } from '../levels/shared/level-types';
import { itemForSkill } from '../practice/item-for-skill';
import { isReadingItem, type ReadingItem } from './reading-question';
import { planReadingRun } from './reading-run';
import type { ReadingQuestion, ReadingText } from './reading-text';
import { makeViet3Item, type Viet3Kind } from './viet3-item';
import { MS_FOR_EACH_SYLLABLE as MS } from './viet3-reading-time';

const asked = (ask: string): ReadingQuestion => ({
  ask,
  right: 'Một người bạn.',
  wrong: ['Hai người bạn.', 'Ba người bạn.'],
  told: [1, 1],
});
/** Two syllables of title, nine of text; three of each question and nine of its answers. */
const text = (title: string): ReadingText => ({
  title,
  paragraphs: [['Trời đã sáng.', 'Lan dậy sớm.'], ['Mẹ mỉm cười.']],
  plain: [asked('Ai dậy sớm?'), asked('Ai mỉm cười?'), asked('Trời thế nào?')],
  deep: [asked('Vì sao vậy?'), asked('Lan làm gì?'), asked('Bạn nghĩ gì?')],
});

const run = (): ReadingItem[] =>
  planReadingRun(
    { stats: () => ({}), rng: mulberry32(3) } as unknown as LevelLearning,
    1,
    ['Sáng sớm', 'Buổi trưa'].map(text),
  ).map(({ item }) => item as ReadingItem);

/** A question of a stage that is of the kind asked for. */
function ofKind(stage: number, kind: Viet3Kind) {
  for (let seed = 1; seed < 400; seed += 1)
    for (const tier of [1, 2] as const) {
      const item = itemForSkill(`viet3-stage${stage}`, mulberry32(seed), tier);
      if ((item as { kind?: string }).kind === kind) return item;
    }
  throw new Error(`no ${kind} in stage ${stage}`);
}

afterEach(() => setLanguage('vi'));

describe('the time to read a question of grade 3', () => {
  it('is 0.8 seconds for each syllable', () => expect(MS).toBe(800));

  it('has the whole text once, before the first of its four questions', () => {
    const syllables = run().map((item) => readingMs(item) / MS);
    const question = 3 + 9;
    const first = 2 + 9 + question;
    const about = [first, question, question, question];
    expect(syllables).toEqual([...about, ...about]);
  });

  it('has the sentence, what to do with it and every answer, and no gap or dash', () => {
    const item = makeViet3Item(4, 2, {
      kind: 'fill-letters',
      about: 'Bé nghe kể chuyện.',
      story: { key: 'endMark', params: { sentence: 'Bé nghe kể chuyện' } },
      step: {
        kind: 'choice',
        prompt: { key: '' },
        options: [
          ['ch', 'tr'],
          ['tr', 'ch'],
        ].map(([first, second], at) => ({
          id: `${at}`,
          label: {
            key: 'twoLetters',
            params: { first: first as string, second: second as string },
          },
          correct: at === 0,
        })),
      },
      hints: [{ key: 'hintMarks' }, { key: 'hintMarks' }],
    });
    // "Cuối câu sau cần dấu gì?", the four of the sentence without its gap, and two letters twice.
    expect(readingMs(item)).toBe((6 + 4 + 4) * MS);
  });

  it('has the cards of a sentence, and the words to choose several of', () => {
    const cards = ofKind(3, 'order-sentence');
    const step = cards.steps[0];
    if (step?.kind !== 'order') throw new Error('no cards');
    const onCards = step.tiles
      .map(({ params }) => String(params?.sentence).split(' ').length)
      .reduce((a, b) => a + b, 0);
    // "Xếp các thẻ thành câu đúng."
    expect(readingMs(cards)).toBe((6 + onCards) * MS);

    const two = ofKind(2, 'two-in-sentence');
    const words = two.steps[0];
    if (words?.kind !== 'multi') throw new Error('no words');
    const count = (line: unknown) => String(line).split(' ').length;
    const command = { twoThings: 6, twoActions: 6, twoQualities: 6 }[two.story.key] as number;
    // The whole sentence once, the words that cannot be tapped included, and no buttons beside it.
    expect(readingMs(two)).toBe((command + count((two as { numbers?: string }).numbers)) * MS);
  });

  it('has the cards to sort and the names of their groups', () => {
    const item = ofKind(2, 'sort-words');
    const step = item.steps[0];
    if (step?.kind !== 'match') throw new Error('no cards to sort');
    // "Xếp mỗi từ vào đúng nhóm nhé!", two syllables a card, and the three group names of two each.
    expect(readingMs(item)).toBe((7 + step.left.length * 2 + 6) * MS);
  });

  it('counts what the page prints, in the language it prints it in', () => {
    const item = ofKind(2, 'word-kind');
    // "Từ sau chỉ gì?", a word of two syllables, and three answers of two.
    expect(readingMs(item)).toBe((4 + 2 + 6) * MS);
    setLanguage('en');
    // "What kind of word is this?", the word, and "someone or something", "an action", "a quality".
    expect(readingMs(item)).toBe((6 + 2 + 7) * MS);
  });

  it('is part of the pace: a long story answered at the speed of a reader is known well', () => {
    const [first, second] = run() as [ReadingItem, ReadingItem];
    const boxAfter = (item: ReadingItem, ms: number): number | undefined => {
      const recorder = createSessionRecorder({
        profileId: 'p1',
        sessionNo: 1,
        levelId: 'viet3',
        getStat: () => undefined,
        now: () => 1000,
        newId: () => 'batch-1',
      });
      const factKey = 'sk:viet3-stage1';
      recorder.recordQuestion({
        factKey,
        ms,
        correct: true,
        firstTry: true,
        usedHint: false,
        wrongAnswers: [],
        item,
      });
      return recorder.finish().delta.facts[factKey]?.box;
    };
    const slow = boxAfter(second, readingMs(first) + 7000);
    expect(boxAfter(first, readingMs(first) + 7000)).toBeGreaterThan(slow as number);
  });
});

it('marks the first question about each text, and no other', () => {
  const items = run();
  expect(items.every(isReadingItem)).toBe(true);
  expect(items.map(({ opensText }) => opensText === true)).toEqual(
    [0, 1, 2, 3, 0, 1, 2, 3].map((at) => at === 0),
  );
});
