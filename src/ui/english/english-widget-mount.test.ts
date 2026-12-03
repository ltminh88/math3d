// Glosses shown after an English item (R256): every word of every
// match-pairs / same-initial-sound / listen-pick-picture item of both books
// must have a gloss, and on a word in both banks the playing book's gloss
// wins (orange = fruit in CEC, colour in Look).
import { describe, expect, it } from 'vitest';
import { LOOK_UNITS } from '../../english/content/look/look-units';
import { ENGLISH_UNITS, unitForStage } from '../../english/content/units';
import { generateItem, poolFor } from '../../english/engine/item-generators';
import { kindsForSkill } from '../../english/engine/item-planner';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english/english-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { glossesFor, speakTextFor } from './english-widget-mount';

const UNITS: readonly EnglishUnit[] = [...ENGLISH_UNITS, ...LOOK_UNITS];

/** Words an item shows: the ones glossesFor must cover. */
function itemWords(item: EnglishItem): string[] {
  switch (item.kind) {
    case 'match-pairs':
      return item.pairs.map((p) => p.word);
    case 'listen-pick-picture':
      return [item.word];
    case 'same-initial-sound':
      return item.choices.map((c) => c.word);
    default:
      return [];
  }
}

const singular = (word: string): string => (word.endsWith('s') ? word.slice(0, -1) : word);

/** A word counts as glossed when glossesFor returns it or its singular. */
const isGlossed = (glossed: ReadonlySet<string>, word: string): boolean =>
  glossed.has(word) || glossed.has(singular(word));

/** Skills that can make a match-pairs / same-initial-sound / listen item. */
const makesTargetKind = (skillId: EnglishSkillId): boolean =>
  kindsForSkill(skillId).some(
    (k) => k === 'match-pairs' || k === 'same-initial-sound' || k === 'listen-pick-picture',
  );

describe('glossesFor (R256)', () => {
  it('every pool word of both books has a gloss', () => {
    let checked = 0;
    for (const unit of UNITS) {
      for (const skillId of unit.skillIds) {
        if (!makesTargetKind(skillId)) continue;
        for (const w of poolFor(skillId, unit)) {
          const item: EnglishItem = {
            kind: 'listen-pick-picture',
            skillId,
            source: 'own',
            word: w.word,
            choices: [{ word: w.word, picture: w.picture ?? '🖼️' }],
          };
          const glosses = glossesFor(item);
          expect(glosses).toHaveLength(1);
          expect(glosses[0]?.vi.length).toBeGreaterThan(0);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('generated match-pairs and listen-pick-picture items gloss every word', () => {
    let checked = 0;
    for (const unit of UNITS) {
      for (const skillId of unit.skillIds) {
        for (const kind of ['match-pairs', 'listen-pick-picture'] as const) {
          if (!kindsForSkill(skillId).includes(kind)) continue;
          for (let seed = 0; seed < 20; seed++) {
            const item = generateItem(skillId, kind, 1, unit, mulberry32(seed));
            const words = [...new Set(itemWords(item))];
            const glossed = new Set(glossesFor(item).map((g) => g.word));
            for (const word of words) expect(isGlossed(glossed, word)).toBe(true);
            checked += 1;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('synthetic same-initial-sound items gloss every choice', () => {
    // The 3B generator is still a stub on main, so build the items from the
    // skill pools the same way it will: choices sharing one initial sound.
    let checked = 0;
    for (const unit of UNITS) {
      for (const skillId of unit.skillIds) {
        if (!kindsForSkill(skillId).includes('same-initial-sound')) continue;
        const byInitial = new Map<string, { word: string; picture: string }[]>();
        for (const w of poolFor(skillId, unit)) {
          const key = w.word[0] as string;
          const group = byInitial.get(key) ?? [];
          group.push({ word: w.word, picture: w.picture ?? '🖼️' });
          byInitial.set(key, group);
        }
        for (const [sound, choices] of byInitial) {
          const item: EnglishItem = {
            kind: 'same-initial-sound',
            skillId,
            source: 'own',
            sound,
            choices,
            answers: choices.map((c) => c.word),
          };
          const glossed = new Set(glossesFor(item).map((g) => g.word));
          for (const c of choices) expect(isGlossed(glossed, c.word)).toBe(true);
          checked += 1;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("the playing book's gloss wins on a collision", () => {
    const look: EnglishItem = {
      kind: 'listen-pick-picture',
      skillId: 'en-look-u1-words',
      source: 'own',
      word: 'orange',
      choices: [{ word: 'orange', picture: '🍊' }],
    };
    const cec: EnglishItem = {
      kind: 'listen-pick-picture',
      skillId: 'en-words-a-d',
      source: 'own',
      word: 'orange',
      choices: [{ word: 'orange', picture: '🍊' }],
    };
    expect(glossesFor(look)).toEqual([{ word: 'orange', vi: 'màu cam' }]);
    expect(glossesFor(cec)).toEqual([{ word: 'orange', vi: 'quả cam' }]);
  });

  it('a Look-only word is glossed (the reported bug)', () => {
    const item: EnglishItem = {
      kind: 'match-pairs',
      skillId: 'en-look-u1-words',
      source: 'own',
      pairs: [
        { word: 'book', picture: '📕' },
        { word: 'glue', picture: '🧴' },
        { word: 'sharpener', picture: '✏️' },
      ],
    };
    expect(glossesFor(item)).toHaveLength(3);
  });

  it('a plural falls back to the singular in either bank', () => {
    const item: EnglishItem = {
      kind: 'listen-pick-picture',
      skillId: 'en-words-a-d',
      source: 'own',
      word: 'dogs',
      choices: [{ word: 'dogs', picture: '🐶' }],
    };
    expect(glossesFor(item)).toEqual([{ word: 'dog', vi: 'con chó' }]);
  });

  it('a punctuated sentence still glosses its last word (R271 punctuation)', () => {
    // R271 punctuates listen-choose sentences, so the sentence's last word
    // carries '.' or '?'; the gloss lookup must strip it, or a sentence
    // whose only bank word is last (Look 11 "It's a pencil.") shows no gloss.
    const item: EnglishItem = {
      kind: 'listen-choose-sentence',
      skillId: 'en-look-listen-sentence',
      source: 'own',
      sentence: "It's a pencil.",
      choices: ["It's a pencil.", "It's a ruler.", "It's a bag."],
    };
    expect(glossesFor(item)).toEqual([{ word: 'pencil', vi: 'bút chì' }]);
    const question: EnglishItem = {
      kind: 'listen-choose-sentence',
      skillId: 'en-listen-sentence',
      source: 'own',
      sentence: 'Is it a pen?',
      choices: ['Is it a pen?', 'Is it a book?', 'Is it a bag?'],
    };
    expect(glossesFor(question)).toEqual([{ word: 'pen', vi: 'bút mực' }]);
  });
});

describe('speakTextFor (R304)', () => {
  it('same-initial-sound speaks the phonics key word, never the bare letter', () => {
    // Stage 12 is the letter 'c' unit; stage 10 is 'a'.
    const cat = generateItem(
      'en-initial-sound-match',
      'same-initial-sound',
      2,
      unitForStage(12),
      mulberry32(0),
    );
    expect(cat.kind).toBe('same-initial-sound');
    if (cat.kind !== 'same-initial-sound') return;
    expect(cat.sound).toBe('c');
    expect(speakTextFor(cat)).toBe('cat');
    const apple = generateItem(
      'en-initial-sound-match',
      'same-initial-sound',
      1,
      unitForStage(10),
      mulberry32(0),
    );
    expect(apple.kind).toBe('same-initial-sound');
    if (apple.kind !== 'same-initial-sound') return;
    expect(apple.sound).toBe('a');
    expect(speakTextFor(apple)).toBe('apple');
  });
});
