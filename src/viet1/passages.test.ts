// The passages of stages 17 and 19: two printed sentences, two questions
// with one right answer, and the idea, events or restatement of the text.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import type { Passage } from './passage';
import { STAGE17_PASSAGES } from './passages-stage17';
import { STAGE19_PASSAGES } from './passages-stage19';
import { SCENE_PICTURES } from './scene-pictures';
import { TABLE_PICTURES } from './sentence-checks';
import { isSoundSyllable, splitSyllable } from './syllable';

const UNLEARNED = new Set(['oang', 'oanh', 'uya', 'oeo', 'uynh', 'oong']);
const syllables = (text: string): string[] => text.replace(/[.,?]/g, '').split(' ').filter(Boolean);

const checkSyllables = (text: string): void => {
  for (const syllable of syllables(text)) {
    const lower = syllable.toLowerCase();
    const split = splitSyllable(lower);
    expect(split, text).toBeDefined();
    expect(isSoundSyllable(lower), text).toBe(true);
    expect(isBlockedSyllable(lower), text).toBe(false);
    expect(UNLEARNED.has(split?.rhyme ?? ''), text).toBe(false);
  }
};

const checkPassages = (passages: readonly Passage[], story: boolean): void => {
  const wrongCounts = new Map<string, number>();
  const openers = new Map<string, number>();
  let questionsWithTextWrong = 0;
  let questions = 0;
  for (const passage of passages) {
    expect(passage.sentences).toHaveLength(2);
    const text = passage.sentences.join(' ');
    expect(syllables(text).length, text).toBeGreaterThanOrEqual(9);
    expect(syllables(text).length, text).toBeLessThanOrEqual(16);
    expect(text.length, text).toBeLessThanOrEqual(70);
    expect(text, text).not.toMatch(/[0-9():]/);
    for (const sentence of passage.sentences) {
      expect(syllables(sentence).length, sentence).toBeGreaterThanOrEqual(3);
      expect(syllables(sentence).length, sentence).toBeLessThanOrEqual(10);
      expect(sentence[0], sentence).toBe(sentence[0]?.toUpperCase());
      expect(sentence.endsWith('.'), sentence).toBe(true);
      checkSyllables(sentence);
    }
    const opener = syllables(text)[0]?.toLowerCase() ?? '';
    openers.set(opener, (openers.get(opener) ?? 0) + 1);
    for (const question of passage.questions) {
      questions++;
      expect(question.ask.length, question.ask).toBeLessThanOrEqual(34);
      expect(question.ask.endsWith('?'), question.ask).toBe(true);
      expect(question.ask.toLowerCase(), question.ask).not.toContain(question.right);
      const answers = [question.right, ...question.wrong];
      for (const answer of answers) {
        expect(syllables(answer).length, answer).toBeGreaterThanOrEqual(1);
        expect(syllables(answer).length, answer).toBeLessThanOrEqual(4);
        expect(answer.length, answer).toBeLessThanOrEqual(18);
        checkSyllables(answer);
      }
      const lengths = answers.map((answer) => syllables(answer).length);
      expect(Math.max(...lengths) - Math.min(...lengths), question.ask).toBeLessThanOrEqual(1);
      if (question.wrong.some((wrong) => text.toLowerCase().includes(wrong)))
        questionsWithTextWrong++;
      for (const wrong of question.wrong) wrongCounts.set(wrong, (wrongCounts.get(wrong) ?? 0) + 1);
    }
    if (story) {
      expect(passage.idea, text).toBeDefined();
      expect(passage.events, text).toHaveLength(3);
      for (const idea of [passage.idea?.right ?? '', ...(passage.idea?.wrong ?? [])]) {
        expect(syllables(idea).length, idea).toBeGreaterThanOrEqual(3);
        expect(syllables(idea).length, idea).toBeLessThanOrEqual(7);
        expect(idea.length, idea).toBeLessThanOrEqual(28);
        checkSyllables(idea);
      }
      for (const event of passage.events ?? []) {
        expect(syllables(event).length, event).toBeGreaterThanOrEqual(2);
        expect(syllables(event).length, event).toBeLessThanOrEqual(4);
        expect(event.length, event).toBeLessThanOrEqual(18);
        expect(event, event).toBe(event.toLowerCase());
        checkSyllables(event);
      }
    } else {
      expect(passage.says, text).toBeDefined();
      for (const said of [passage.says?.right ?? '', passage.says?.wrong ?? '']) {
        expect(syllables(said).length, said).toBeGreaterThanOrEqual(3);
        expect(syllables(said).length, said).toBeLessThanOrEqual(8);
        expect(said.length, said).toBeLessThanOrEqual(32);
        expect(passage.sentences, said).not.toContain(said);
        checkSyllables(said);
      }
    }
    for (const picture of passage.pictures ?? [])
      expect(TABLE_PICTURES.has(picture) || picture in SCENE_PICTURES, picture).toBe(true);
  }
  for (const [wrong, count] of wrongCounts) expect(count, wrong).toBeLessThanOrEqual(4);
  for (const [opener, count] of openers) expect(count, opener).toBeLessThanOrEqual(4);
  expect(questionsWithTextWrong * 2).toBeGreaterThanOrEqual(questions);
  const scenes = passages.filter((one) => one.pictures);
  const pairs = scenes.map((one) => (one.pictures ?? []).join('|'));
  expect(new Set(pairs).size).toBe(pairs.length);
  if (passages.length === 40) {
    expect(scenes).toHaveLength(24);
    for (const scene of scenes)
      expect(
        scenes.filter((other) => {
          if (other === scene) return false;
          const samePlace = (scene.pictures ?? []).filter(
            (picture, index) => other.pictures?.[index] === picture,
          ).length;
          return samePlace === 1;
        }).length,
        scene.sentences.join(' '),
      ).toBeGreaterThanOrEqual(2);
  }
};

describe('the passages', () => {
  it('stage 17 stories follow the passage rules', () => {
    checkPassages(STAGE17_PASSAGES, true);
  });

  it('stage 19 passages follow the passage rules', () => {
    checkPassages(STAGE19_PASSAGES, false);
  });

  it('stage 17 second questions spread over the five kinds', () => {
    const kinds = [
      ['ở đâu', 'vào đâu', 'qua đâu'],
      ['khi nào', 'lúc nào'],
      ['vì sao'],
      ['cho ai', 'mời ai', 'gọi ai'],
      ['thế nào'],
    ];
    for (const words of kinds)
      expect(
        STAGE17_PASSAGES.filter((one) =>
          words.some((word) => one.questions[1].ask.toLowerCase().includes(word)),
        ).length,
        words[0],
      ).toBeGreaterThanOrEqual(6);
    expect(
      STAGE17_PASSAGES.filter((one) => one.sentences.join(' ').includes('xong,')).length,
    ).toBeLessThanOrEqual(4);
    for (const passage of STAGE17_PASSAGES) {
      const text = new Set(syllables(passage.sentences.join(' ').toLowerCase()));
      for (const event of passage.events ?? [])
        for (const syllable of syllables(event)) expect(text.has(syllable), event).toBe(true);
    }
  });

  it('stage 19 second questions spread over the six kinds', () => {
    const kinds = [['đâu'], ['khi nào'], ['vì sao'], [' ai'], ['thế nào'], ['gì']];
    for (const words of kinds)
      expect(
        STAGE19_PASSAGES.filter((one) =>
          words.some((word) => one.questions[1].ask.toLowerCase().includes(word)),
        ).length,
        words[0],
      ).toBeGreaterThanOrEqual(5);
  });
});
