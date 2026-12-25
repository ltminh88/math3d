import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { EXTRA_KIND_ITEM_KIND, extraKindsForUnit } from '../../content/extra-kinds-by-stage';
import { casePairHint } from '../../content/look-wb/look-wb-case-pair';
import { ENGLISH_BOOKS } from '../../english-books';
import type { EnglishSkillId } from '../../english-types';
import { generateItem, poolFor } from '../item-generators';

const cec = ENGLISH_BOOKS.cec;
const look = ENGLISH_BOOKS.look;
/** Every block with things enough for a scene; Y–Z has only two. */
const CEC_SCENE_SKILLS: readonly EnglishSkillId[] = [
  'en-words-a-d',
  'en-words-e-h',
  'en-words-i-l',
  'en-words-m-p',
  'en-words-q-t',
  'en-words-u-x',
];

describe('extra kind generators', () => {
  it('case-pair at a CEC letter stage pairs the stage letter', () => {
    const unit = cec.unitForStage(12); // C
    for (let seed = 1; seed <= 30; seed++) {
      const item = generateItem('en-letters-a-d', 'case-pair', 1, unit, mulberry32(seed), {
        extraKind: 'case-pair',
      });
      if (item.kind !== 'case-pair') throw new Error('kind');
      expect(item.letter).toBe('c');
      expect(item.choices).toHaveLength(4);
      expect(new Set(item.choices).size).toBe(4);
      expect(item.choices[item.answer]).toBe('c');
      expect(unit.words.map((w) => w.word)).toContain(item.keyWord);
    }
  });

  it("case-pair names the word its spoken hint says, never another of the stage's words", () => {
    let seen = 0;
    for (let stage = 9; stage <= cec.stages; stage++) {
      const unit = cec.unitForStage(stage);
      const skillId = unit.skillIds.find((id) => id.startsWith('en-letters-'));
      if (skillId === undefined) continue;
      for (let seed = 1; seed <= 20; seed++) {
        const item = generateItem(skillId, 'case-pair', 1, unit, mulberry32(seed), {
          extraKind: 'case-pair',
        });
        if (item.kind !== 'case-pair') throw new Error('kind');
        expect(casePairHint(item.letter), `stage ${stage}`).toBe(
          `${item.letter.toUpperCase()} is for ${item.keyWord}.`,
        );
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(500);
  });

  it('case-pair at a recog stage stays inside the block letters', () => {
    const unit = cec.unitForStage(9);
    for (let seed = 1; seed <= 30; seed++) {
      const item = generateItem('en-letters-a-d', 'case-pair', 1, unit, mulberry32(seed), {
        extraKind: 'case-pair',
      });
      if (item.kind !== 'case-pair') throw new Error('kind');
      expect('abcd').toContain(item.letter);
      for (const choice of item.choices) expect('abcd').toContain(choice);
    }
  });

  it('spell-letters spells a 3–5 letter word of the stage, with its picture', () => {
    for (const [book, stage, skill] of [
      [cec, 10, 'en-words-a-d'],
      [cec, 34, 'en-words-q-t'],
      [look, 11, 'en-look-u1-words'],
    ] as const) {
      const unit = book.unitForStage(stage);
      for (let seed = 1; seed <= 40; seed++) {
        const item = generateItem(skill, 'order-words', 1, unit, mulberry32(seed), {
          extraKind: 'spell-letters',
        });
        if (item.kind !== 'order-words') throw new Error('kind');
        const word = item.words.join('');
        expect(word.length).toBeGreaterThanOrEqual(3);
        expect(word.length).toBeLessThanOrEqual(5);
        const entry = unit.words.find((w) => w.word === word);
        expect(entry, word).toBeDefined();
        expect(item.picture).toBe(entry?.picture);
      }
    }
  });

  it('a CEC round shows only words of the skill it scores', () => {
    const rounds = new Map<string, number>();
    for (let stage = 9; stage <= cec.stages; stage++) {
      const unit = cec.unitForStage(stage);
      const lent = extraKindsForUnit('cec', unit);
      for (const skillId of unit.skillIds) {
        const own = new Set(poolFor(skillId, unit).map((w) => w.picture));
        for (const extraKind of lent[skillId] ?? []) {
          if (extraKind === 'case-pair') continue;
          for (let seed = 1; seed <= 40; seed++) {
            const kind = EXTRA_KIND_ITEM_KIND[extraKind];
            const item = generateItem(skillId, kind, 1, unit, mulberry32(seed), { extraKind });
            const shown =
              item.kind === 'true-false'
                ? item.pictures
                : item.kind === 'order-words'
                  ? [item.picture ?? null]
                  : [];
            for (const picture of shown) {
              expect(own.has(picture), `stage ${stage} ${skillId} ${extraKind}`).toBe(true);
            }
            rounds.set(item.kind, (rounds.get(item.kind) ?? 0) + shown.length);
          }
        }
      }
    }
    expect(rounds.get('true-false')).toBeGreaterThan(500);
    expect(rounds.get('order-words')).toBeGreaterThan(500);
  });

  it('spells no word whose picture is only an example of it', () => {
    // An elephant stands for big and an ant for small.
    const unit = look.unitForStage(1);
    const spelled = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const item = generateItem(
        'en-look-starter-colors',
        'order-words',
        1,
        unit,
        mulberry32(seed),
        { extraKind: 'spell-letters' },
      );
      if (item.kind !== 'order-words') throw new Error('kind');
      spelled.add(item.words.join(''));
    }
    expect([...spelled].sort()).toEqual([
      'black',
      'blue',
      'brown',
      'green',
      'pink',
      'red',
      'white',
    ]);
  });

  it('true-false names only words of the stage', () => {
    for (const [book, stage, skill] of [
      [cec, 9, 'en-words-a-d'],
      [cec, 32, 'en-words-q-t'],
      [look, 11, 'en-look-u1-words'],
    ] as const) {
      const unit = book.unitForStage(stage);
      const known = new Set(unit.words.map((w) => w.word));
      for (let seed = 1; seed <= 60; seed++) {
        const item = generateItem(skill, 'true-false', 1, unit, mulberry32(seed), {
          extraKind: 'true-false',
        });
        if (item.kind !== 'true-false') throw new Error('kind');
        expect(item.pictures.length).toBeGreaterThanOrEqual(1);
        // Every content word of the sentence is a stage word (or its plural).
        const frame = new Set(['it', 'is', 'a', 'there', 'are', 'two', 'three', 'four']);
        for (const raw of item.sentence.replace('.', '').split(' ')) {
          const word = raw.toLowerCase().replace("'s", '');
          if (frame.has(word)) continue;
          const singular = word.endsWith('s') ? word.slice(0, -1) : word;
          expect(known.has(word) || known.has(singular), `${item.sentence}: ${word}`).toBe(true);
        }
        // Pictures shown are pictures of stage words.
        const pictures = new Set(unit.words.map((w) => w.picture));
        for (const picture of item.pictures) expect(pictures.has(picture)).toBe(true);
      }
    }
  });

  it('true-false never shows two look-alike pictures in one scene', () => {
    const unit = cec.unitForStage(8); // whole bank: every family is reachable
    const alike: readonly (readonly string[])[] = [
      ['yolk', 'egg'],
      ['ball', 'volleyball'],
      ['jug', 'kettle'],
      ['van', 'taxi'],
      ['uniform', 'shirt', 'vest'],
    ];
    const pictureOf = new Map(unit.words.map((w) => [w.picture, w.word]));
    for (let seed = 1; seed <= 600; seed++) {
      const skillId = CEC_SCENE_SKILLS[seed % CEC_SCENE_SKILLS.length] as EnglishSkillId;
      const item = generateItem(skillId, 'true-false', 1, unit, mulberry32(seed), {
        extraKind: 'true-false',
      });
      if (item.kind !== 'true-false') throw new Error('kind');
      const shown = [...new Set(item.pictures)].map((p) => pictureOf.get(p));
      for (const family of alike) {
        expect(shown.filter((w) => w !== undefined && family.includes(w)).length).toBeLessThan(2);
      }
      // No two different words share one picture in the scene.
      expect(new Set(item.pictures).size).toBe(shown.length);
    }
  });
});
