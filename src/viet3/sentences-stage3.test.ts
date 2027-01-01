import { describe, expect, it } from 'vitest';
import { CALLS, QUESTIONS, STATEMENTS } from './sentences-stage3';

/** The names a sentence may use: nobody who plays this game is called so. */
const NAMES = ['Nam', 'Hà', 'Lan', 'Bình', 'Chi', 'Tú', 'Lan Anh', 'Thu Hà', 'Hải Yến', 'Bảo An'];
const ASKS = /(^| )(gì|mấy|ai|đâu|bao giờ|vì sao|chưa|nào|bao nhiêu|có phải|làm thế nào)( |$)/i;
const BURSTS_OUT = /^(Ôi|Chà|A|Ái chà|Chao ôi|Hoan hô|Ồ|Ô|Eo ơi),|(^| )(quá|ơi là)( |,|$)/;

const textOf = (cards: readonly string[]): string => cards.join(' ');
const statements = STATEMENTS.map(({ cards }) => textOf(cards));
const all = [...statements, ...QUESTIONS, ...CALLS];

describe('the sentences of stage 3', () => {
  it('holds sixteen statements of each kind, sixteen questions and sixteen calls, none twice', () => {
    for (const kind of ['introduces', 'action', 'quality'])
      expect(STATEMENTS.filter((one) => one.kind === kind)).toHaveLength(16);
    expect(QUESTIONS).toHaveLength(16);
    expect(CALLS).toHaveLength(16);
    expect(new Set(all.map((one) => one.toLowerCase())).size).toBe(all.length);
  });

  it('begins every sentence with a capital letter and leaves its end mark out', () => {
    for (const one of all) {
      expect(one, one).toMatch(/^\p{Lu}/u);
      expect(one, one).not.toMatch(/[.?!…:;]|^\s|\s$|\s\s/);
    }
  });

  it('keeps every sentence short enough for two lines on a phone', () => {
    for (const one of all) expect(one.length, one).toBeLessThanOrEqual(43);
  });

  it('introduces with "là", and only then', () => {
    for (const { kind, cards } of STATEMENTS)
      expect(cards.includes('là'), textOf(cards)).toBe(kind === 'introduces');
  });

  it('cuts every statement into four cards with one capital letter, on the first', () => {
    for (const { cards } of STATEMENTS) {
      expect(cards, textOf(cards)).toHaveLength(4);
      expect(new Set(cards).size, textOf(cards)).toBe(4);
      for (const card of cards.slice(1)) expect(card, textOf(cards)).not.toMatch(/\p{Lu}/u);
      for (const card of cards) expect(card.length, card).toBeLessThanOrEqual(18);
    }
  });

  it('asks in every question, and nowhere else', () => {
    for (const one of QUESTIONS) expect(one, one).toMatch(ASKS);
    for (const one of [...statements, ...CALLS]) expect(one, one).not.toMatch(ASKS);
  });

  it('bursts out in every call, and nowhere else', () => {
    for (const one of CALLS) expect(one, one).toMatch(BURSTS_OUT);
    for (const one of [...statements, ...QUESTIONS]) expect(one, one).not.toMatch(BURSTS_OUT);
  });

  it('calls people only by the names of the list', () => {
    for (const one of all)
      for (const [, name] of one.matchAll(
        /(?:Bác|Bạn|Cô|Chú|bạn|cô|chú) (\p{Lu}\p{Ll}*(?: \p{Lu}\p{Ll}*)?)/gu,
      ))
        expect(NAMES, one).toContain(name);
  });
});
