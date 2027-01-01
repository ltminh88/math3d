import { describe, expect, it } from 'vitest';
import { isReadingSkill } from './reading-stages';
import { type ReadingQuestion, type ReadingText, sentencesOf, syllablesOf } from './reading-text';
import { READING_TEXTS } from './reading-texts';
import { viet3SkillId } from './viet3-stages';

/** Syllables of a text: short stories first, longer ones once the child has read for a while. */
const LENGTH: Readonly<Record<number, readonly [least: number, most: number]>> = { 1: [115, 150] };
/** The people of the stories, and the other words that are written with a capital. */
const PEOPLE = 'Nam Hà Lan Bình Chi Tú Anh Thu Hải Yến Bảo An'.split(' ');
const DAYS = 'Hai Ba Tư Năm Sáu Bảy Một Chủ Nhật'.split(' ');

const stages = Object.entries(READING_TEXTS).map(([stage, texts]) => ({
  stage: Number(stage),
  texts,
}));
const questionsOf = ({ plain, deep }: ReadingText): readonly ReadingQuestion[] => [
  ...plain,
  ...deep,
];
const faults = (fault: (text: ReadingText, stage: number) => unknown): string[] =>
  stages.flatMap(({ stage, texts }) =>
    texts.flatMap((text) => {
      const found = fault(text, stage);
      return found ? [`${stage} "${text.title}": ${JSON.stringify(found)}`] : [];
    }),
  );
const some = <T>(all: readonly T[]): readonly T[] | false => all.length > 0 && all;

describe('the texts to read', () => {
  it('belong to the stages that open a block, two at least for a run', () => {
    for (const { stage, texts } of stages) {
      expect(isReadingSkill(viet3SkillId(stage)), `stage ${stage}`).toBe(true);
      expect(texts.length, `stage ${stage}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('are as long as their stage wants, in three or four paragraphs', () => {
    expect(
      faults(({ paragraphs, title }, stage) => {
        const words = syllablesOf(`${title} ${paragraphs.flat().join(' ')}`);
        const [least, most] = LENGTH[stage] ?? [0, 0];
        return (
          (words < least || words > most || paragraphs.length < 3 || paragraphs.length > 4) && {
            words,
            paragraphs: paragraphs.length,
          }
        );
      }),
    ).toEqual([]);
  });

  it('are written in nine to thirteen whole sentences of at most 70 letters', () => {
    expect(faults((text) => some(sentencesOf(text).filter((one) => one.length > 70)))).toEqual([]);
    expect(
      faults((text) => some(sentencesOf(text).filter((one) => !/^\p{Lu}.*[.!?]"?$/u.test(one)))),
    ).toEqual([]);
    expect(
      faults((text) => {
        const count = sentencesOf(text).length;
        return (count < 9 || count > 13) && count;
      }),
    ).toEqual([]);
  });

  it('tell of nobody but the children of our stories', () => {
    expect(
      faults((text) => {
        const capitals = [...sentencesOf(text), ...questionsOf(text).map(({ ask }) => ask)]
          // The first word of a sentence, also of one that somebody says, has a capital anyway.
          .flatMap((one) => one.replace(/(^|")\p{L}+/gu, '$1').match(/\p{Lu}\p{L}*/gu) ?? []);
        return some(capitals.filter((word) => !PEOPLE.includes(word) && !DAYS.includes(word)));
      }),
    ).toEqual([]);
  });

  it('have titles and questions of their own', () => {
    for (const { texts } of stages)
      expect(new Set(texts.map(({ title }) => title)).size).toBe(texts.length);
    expect(
      faults((text) => new Set(questionsOf(text).map(({ ask }) => ask)).size !== 6 && 'twice'),
    ).toEqual([]);
  });
});

describe('the questions about a text', () => {
  it('are short enough for two lines, and their answers for one', () => {
    expect(
      faults((text) =>
        some(questionsOf(text).filter(({ ask }) => ask.length > 60 || !ask.endsWith('?'))),
      ),
    ).toEqual([]);
    expect(
      faults((text) =>
        some(questionsOf(text).flatMap(({ right, wrong }) => [right, ...wrong].filter(tooLong))),
      ),
    ).toEqual([]);
  });

  it('have three different answers, all whole sentences or none', () => {
    expect(
      faults((text) =>
        some(
          questionsOf(text).filter(({ right, wrong }) => {
            const all = [right, ...wrong];
            return new Set(all).size < 3 || new Set(all.map((one) => one.endsWith('.'))).size > 1;
          }),
        ),
      ),
    ).toEqual([]);
  });

  it('never let the right answer stick out by its length', () => {
    expect(
      faults((text) =>
        some(
          questionsOf(text).filter(({ right, wrong }) => {
            const [short, long] = wrong.map(({ length }) => length).sort((a, b) => a - b);
            return right.length > (long ?? 0) + 6 || right.length < (short ?? 0) - 6;
          }),
        ),
      ),
    ).toEqual([]);
  });

  it('point to the two or three sentences that tell it', () => {
    expect(
      faults((text) =>
        some(
          questionsOf(text).filter(({ told: [first, last] }) => {
            const marked = last - first + 1;
            return first < 1 || last > sentencesOf(text).length || marked < 2 || marked > 3;
          }),
        ),
      ),
    ).toEqual([]);
  });

  it('ask in the order of the text', () => {
    expect(
      faults(({ plain, deep }) =>
        some(
          [plain, deep].filter((three) =>
            three.some(({ told }, i) => told[0] < (three[i - 1]?.told[0] ?? 0)),
          ),
        ),
      ),
    ).toEqual([]);
  });
});

const tooLong = (answer: string): boolean => answer.length > 36;
