// The long passages of stages 21 to 23: three or four printed sentences,
// the scene grid, and what each stage asks about its text.
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import type { LongPassage } from './long-passage';
import { STAGE21_PASSAGES } from './passages-stage21';
import { STAGE22_PASSAGES } from './passages-stage22';
import { STAGE23_PASSAGES } from './passages-stage23';
import { SCENE_PICTURES } from './scene-pictures';
import { PICTURE_NAMES, readsAlike, TABLE_PICTURES } from './sentence-checks';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';

const UNLEARNED = new Set(['oang', 'oanh', 'uya', 'oeo', 'uynh', 'oong']);
const syllables = (text: string): string[] => text.replace(/[.,?]/g, '').split(' ').filter(Boolean);
const lowerText = (passage: LongPassage): string => passage.sentences.join(' ').toLowerCase();
/** Whether `part` stands in `text`, counted in whole syllables. */
const standsIn = (part: string, text: string): boolean =>
  ` ${syllables(text.toLowerCase()).join(' ')} `.includes(
    ` ${syllables(part.toLowerCase()).join(' ')} `,
  );
/** How many syllables of `part` also stand in `text`. */
const sharedSyllables = (part: string, text: string): number => {
  const words = new Set(syllables(text.toLowerCase()));
  return syllables(part.toLowerCase()).filter((syllable) => words.has(syllable)).length;
};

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

const pictureNames = (picture: string): string[] => [
  ...(PICTURE_NAMES.get(picture) ?? []),
  ...(SCENE_PICTURES[picture] ? [SCENE_PICTURES[picture]] : []),
];

const checkCommon = (passages: readonly LongPassage[]): void => {
  expect(passages).toHaveLength(32);
  const openers = new Map<string, number>();
  for (const passage of passages) {
    const text = passage.sentences.join(' ');
    expect(text, text).not.toMatch(/[0-9():]/);
    for (const sentence of passage.sentences) {
      expect(syllables(sentence).length, sentence).toBeGreaterThanOrEqual(3);
      expect(syllables(sentence).length, sentence).toBeLessThanOrEqual(9);
      expect(sentence[0], sentence).toBe(sentence[0]?.toUpperCase());
      expect(sentence.endsWith('.'), sentence).toBe(true);
      checkSyllables(sentence);
    }
    if (passage.sentences.length === 3) {
      expect(syllables(text).length, text).toBeGreaterThanOrEqual(14);
      expect(syllables(text).length, text).toBeLessThanOrEqual(24);
      expect(text.length, text).toBeLessThanOrEqual(95);
    } else {
      expect(passage.sentences).toHaveLength(4);
      expect(syllables(text).length, text).toBeGreaterThanOrEqual(16);
      expect(syllables(text).length, text).toBeLessThanOrEqual(28);
      expect(text.length, text).toBeLessThanOrEqual(115);
    }
    const opener = syllables(text)[0]?.toLowerCase() ?? '';
    openers.set(opener, (openers.get(opener) ?? 0) + 1);
  }
  for (const [opener, count] of openers) expect(count, opener).toBeLessThanOrEqual(4);

  const scenes = passages.filter((one) => one.pictures);
  expect(scenes).toHaveLength(20);
  const pairs = scenes.map((one) => (one.pictures ?? []).join('|'));
  expect(new Set(pairs).size).toBe(pairs.length);
  for (const scene of scenes) {
    for (const picture of scene.pictures ?? [])
      expect(TABLE_PICTURES.has(picture) || picture in SCENE_PICTURES, picture).toBe(true);
    expect(
      scenes.filter((other) => {
        if (other === scene) return false;
        const samePlace = (scene.pictures ?? []).filter(
          (picture, index) => other.pictures?.[index] === picture,
        ).length;
        return samePlace === 1;
      }).length,
      lowerText(scene),
    ).toBeGreaterThanOrEqual(2);
    // The text names both of its pictures and no other scene of the table.
    const text = ` ${lowerText(scene).replace(/[.,?]/g, '')} `;
    for (const picture of scene.pictures ?? [])
      expect(
        pictureNames(picture).some((name) => text.includes(` ${name} `)),
        `${picture} in ${text}`,
      ).toBe(true);
    for (const other of scenes) {
      if (other === scene) continue;
      const names = (other.pictures ?? []).map((picture) =>
        pictureNames(picture).some((name) => text.includes(` ${name} `)),
      );
      expect(names.every(Boolean), `${other.pictures} in ${text}`).toBe(false);
    }
  }
};

const NEW_RHYMES = new Set(
  STAGE_SOUNDS.filter((one) => one.stage >= 5 && one.stage <= 12).flatMap((one) => one.rhymes),
);

describe('the long passages', () => {
  it('stage 21 passages follow the common rules and ask three questions', () => {
    checkCommon(STAGE21_PASSAGES);
    const wrongCounts = new Map<string, number>();
    let questions = 0;
    let withTextWrong = 0;
    const kinds = ['ở đâu', 'khi nào', 'vì sao', 'ai', 'thế nào'];
    const kindCounts = kinds.map(() => 0);
    for (const passage of STAGE21_PASSAGES) {
      expect(passage.sentences).toHaveLength(3);
      expect(passage.questions).toHaveLength(3);
      const text = lowerText(passage);
      // At least two rhymes of stages 5-12 carried by exactly one syllable.
      const rhymeCounts = new Map<string, number>();
      for (const syllable of syllables(text)) {
        const rhyme = splitSyllable(syllable)?.rhyme ?? '';
        if (NEW_RHYMES.has(rhyme)) rhymeCounts.set(rhyme, (rhymeCounts.get(rhyme) ?? 0) + 1);
      }
      expect(
        [...rhymeCounts.values()].filter((count) => count === 1).length,
        text,
      ).toBeGreaterThanOrEqual(2);
      let hasKind = false;
      (passage.questions ?? []).forEach((question, index) => {
        questions++;
        expect(question.ask.length, question.ask).toBeLessThanOrEqual(34);
        expect(question.ask.endsWith('?'), question.ask).toBe(true);
        expect(question.ask.toLowerCase(), question.ask).not.toContain(
          question.right.toLowerCase(),
        );
        // Neighbouring questions share a card: neither may tell the other's answer.
        for (const near of [passage.questions?.[index - 1], passage.questions?.[index + 1]])
          if (near) expect(standsIn(near.right, question.ask), question.ask).toBe(false);
        const answers = [question.right, ...question.wrong];
        for (const answer of answers) {
          expect(syllables(answer).length, answer).toBeGreaterThanOrEqual(1);
          expect(syllables(answer).length, answer).toBeLessThanOrEqual(4);
          expect(answer.length, answer).toBeLessThanOrEqual(18);
          checkSyllables(answer);
        }
        const lengths = answers.map((answer) => syllables(answer).length);
        expect(Math.max(...lengths) - Math.min(...lengths), question.ask).toBeLessThanOrEqual(1);
        if (!question.ask.toLowerCase().includes('vì sao'))
          expect(text, question.ask).toContain(question.right.toLowerCase());
        if (question.wrong.some((wrong) => standsIn(wrong, text))) withTextWrong++;
        for (const wrong of question.wrong)
          wrongCounts.set(wrong, (wrongCounts.get(wrong) ?? 0) + 1);
        kinds.forEach((words, kind) => {
          if (standsIn(words, question.ask)) {
            kindCounts[kind] = (kindCounts[kind] ?? 0) + 1;
            hasKind = true;
          }
        });
      });
      expect(hasKind, text).toBe(true);
    }
    for (const [wrong, count] of wrongCounts) expect(count, wrong).toBeLessThanOrEqual(5);
    // Looking for the one answer that stands in the text must not be enough.
    expect(withTextWrong * 2).toBeGreaterThanOrEqual(questions);
    for (const count of kindCounts) expect(count).toBeGreaterThanOrEqual(10);
  });

  it('stage 22 passages follow the common rules with about, says and gap', () => {
    checkCommon(STAGE22_PASSAGES);
    expect(STAGE22_PASSAGES.filter((one) => one.sentences.length === 3)).toHaveLength(16);
    expect(STAGE22_PASSAGES.filter((one) => one.sentences.length === 4)).toHaveLength(16);
    const gapWrongCounts = new Map<string, number>();
    for (const passage of STAGE22_PASSAGES) {
      const text = lowerText(passage);
      expect(passage.about, text).toBeDefined();
      expect(passage.says, text).toBeDefined();
      expect(passage.gap, text).toBeDefined();
      const about = passage.about;
      if (about) {
        for (const phrase of [about.right, ...about.wrong]) {
          expect(syllables(phrase).length, phrase).toBeGreaterThanOrEqual(2);
          expect(syllables(phrase).length, phrase).toBeLessThanOrEqual(5);
          expect(phrase.length, phrase).toBeLessThanOrEqual(22);
          expect(phrase, phrase).toBe(phrase.toLowerCase());
          expect(phrase, phrase).not.toContain('.');
          checkSyllables(phrase);
        }
        const lengths = [about.right, ...about.wrong].map((phrase) => syllables(phrase).length);
        expect(Math.max(...lengths) - Math.min(...lengths), about.right).toBeLessThanOrEqual(1);
        // The first wrong phrase is a detail of the text, the second is not told in it.
        const [detail = '', untold = ''] = about.wrong;
        expect(sharedSyllables(detail, text) * 2, detail).toBeGreaterThanOrEqual(
          syllables(detail).length,
        );
        expect(sharedSyllables(untold, text), untold).toBeLessThan(syllables(untold).length);
      }
      const says = passage.says;
      if (says) {
        for (const said of [says.right, says.wrong]) {
          expect(syllables(said).length, said).toBeGreaterThanOrEqual(3);
          expect(syllables(said).length, said).toBeLessThanOrEqual(8);
          expect(said.length, said).toBeLessThanOrEqual(32);
          expect(passage.sentences, said).not.toContain(said);
          checkSyllables(said);
        }
        expect(says.right).not.toBe(says.wrong);
      }
      const gap = passage.gap;
      if (gap) {
        const words = syllables(text);
        const piece = syllables(gap.word);
        expect(piece.length, gap.word).toBeGreaterThanOrEqual(1);
        expect(piece.length, gap.word).toBeLessThanOrEqual(2);
        const starts = words
          .map((_, start) => start)
          .filter((start) => piece.every((syllable, offset) => words[start + offset] === syllable));
        expect(starts, gap.word).toHaveLength(1);
        for (const sentence of passage.sentences)
          expect(syllables(sentence.toLowerCase())[0], gap.word).not.toBe(piece[0]);
        for (const wrong of gap.wrong) {
          expect(syllables(wrong), wrong).toHaveLength(piece.length);
          expect(text, wrong).not.toContain(wrong);
          expect(readsAlike(gap.word, wrong), wrong).toBe(false);
          checkSyllables(wrong);
          gapWrongCounts.set(wrong, (gapWrongCounts.get(wrong) ?? 0) + 1);
        }
      }
    }
    for (const [wrong, count] of gapWrongCounts) expect(count, wrong).toBeLessThanOrEqual(2);
  });

  it('stage 23 passages follow the common rules with events and endings', () => {
    checkCommon(STAGE23_PASSAGES);
    for (const passage of STAGE23_PASSAGES) {
      const text = lowerText(passage);
      expect(passage.sentences).toHaveLength(4);
      expect(passage.events, text).toHaveLength(4);
      expect(passage.endings, text).toHaveLength(2);
      const last = passage.sentences[3] ?? '';
      expect(syllables(last).length, last).toBeGreaterThanOrEqual(4);
      expect(syllables(last).length, last).toBeLessThanOrEqual(8);
      expect(last.length, last).toBeLessThanOrEqual(32);
      (passage.events ?? []).forEach((event, index) => {
        expect(syllables(event).length, event).toBeGreaterThanOrEqual(2);
        expect(syllables(event).length, event).toBeLessThanOrEqual(4);
        expect(event.length, event).toBeLessThanOrEqual(15);
        expect(event, event).toBe(event.toLowerCase());
        // An event retells its own sentence, and no other sentence fits it better.
        const shared = passage.sentences.map((sentence) => sharedSyllables(event, sentence));
        expect(shared[index], event).toBeGreaterThanOrEqual(2);
        expect(Math.max(...shared), event).toBe(shared[index]);
        checkSyllables(event);
      });
      // The second wrong ending is the right one with a single syllable changed to
      // something the text never tells, so the endings alone do not give it away.
      const twin = syllables(passage.endings?.[1] ?? '');
      const changed = syllables(last).flatMap((syllable, at) =>
        syllable.toLowerCase() === twin[at]?.toLowerCase() ? [] : [twin[at] ?? ''],
      );
      expect(twin, last).toHaveLength(syllables(last).length);
      expect(changed, last).toHaveLength(1);
      expect(standsIn(changed[0] ?? '', text), last).toBe(false);
      for (const ending of passage.endings ?? []) {
        expect(
          Math.abs(syllables(ending).length - syllables(last).length),
          ending,
        ).toBeLessThanOrEqual(2);
        expect(ending.length, ending).toBeLessThanOrEqual(32);
        expect(ending[0], ending).toBe(ending[0]?.toUpperCase());
        expect(ending.endsWith('.'), ending).toBe(true);
        checkSyllables(ending);
      }
    }
  });
});
