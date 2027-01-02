import { describe, expect, it } from 'vitest';
import { MARK_SENTENCES, MOMENTS, PURPOSE_SENTENCES } from './sentences-stage8';

/** The names a sentence may use: nobody who plays this game is called so. */
const NAMES = ['Nam', 'Hà', 'Lan', 'Bình', 'Chi', 'Tú', 'Lan Anh', 'Thu Hà', 'Hải Yến', 'Bảo An'];
const ASKS = /(^| )(gì|mấy|ai|đâu|bao giờ|vì sao|chưa|nào|bao nhiêu|không|khi nào|làm sao)( |$)/i;
const TELLS = /(^| )(hãy|đừng|nhé|đi|thôi)( |,|!|$)/i;
const BURSTS_OUT = /^(Ôi|Chà|A|Hoan hô|Ồ|Ô|Thích quá|Thôi rồi),|(^| )(quá|thật)( |,|!|$)/;

const byKind = (kind: string): string[] =>
  PURPOSE_SENTENCES.filter((one) => one.kind === kind).map(({ text }) => text);
const questions = byKind('question');
const imperatives = byKind('imperative');
const exclamations = byKind('exclamatory');
const purpose = PURPOSE_SENTENCES.map(({ text }) => text);
const marks = MARK_SENTENCES.map(({ before, mark, after }) => `${before}${mark} ${after}`);
const moments = MOMENTS.flatMap(({ moment, right, wrongs }) => [moment, right, ...wrongs]);
const all = [...purpose, ...marks, ...moments];

describe('the sentences of stage 8', () => {
  it('holds sixteen questions, imperatives and exclamations, none twice', () => {
    expect(questions).toHaveLength(16);
    expect(imperatives).toHaveLength(16);
    expect(exclamations).toHaveLength(16);
    expect(new Set(purpose.map((one) => one.toLowerCase())).size).toBe(purpose.length);
  });

  it('begins every purpose sentence with a capital letter and leaves its end mark out', () => {
    for (const one of purpose) {
      expect(one, one).toMatch(/^\p{Lu}/u);
      expect(one, one).not.toMatch(/[.?!…:;]|^\s|\s$|\s\s/);
      expect(one.length, one).toBeLessThanOrEqual(36);
    }
  });

  it('asks in every question, and never asks for a favour', () => {
    for (const one of questions) {
      expect(one, one).toMatch(ASKS);
      expect(one, one).not.toMatch(/(^| )(hãy|đừng|nhé)( |$)|được không|giúp mình/);
    }
  });

  it('tells in every imperative, with a word that says so', () => {
    for (const one of imperatives) expect(one, one).toMatch(TELLS);
  });

  it('bursts out in every exclamation', () => {
    for (const one of exclamations) expect(one, one).toMatch(BURSTS_OUT);
  });

  it('puts "nhé" in sentences that are not imperatives too', () => {
    const elsewhere = [...exclamations, ...marks].filter((one) => /(^| )nhé(!| |$)/.test(one));
    expect(elsewhere.length).toBeGreaterThanOrEqual(2);
  });
});

describe('the sentences with a mark left out', () => {
  it('holds twelve colons, six commas and six full stops', () => {
    const count = (mark: string) => MARK_SENTENCES.filter((one) => one.mark === mark).length;
    expect(count(':')).toBe(12);
    expect(count(',')).toBe(6);
    expect(count('.')).toBe(6);
    expect(new Set(marks).size).toBe(marks.length);
  });

  it('leaves the gap in the middle, with words on both sides', () => {
    for (const { before, after } of MARK_SENTENCES) {
      expect(before, before).toMatch(/^\p{Lu}/u);
      expect(before.length, before).toBeGreaterThan(8);
      expect(after.length, after).toBeGreaterThan(8);
      expect(`${before} ${after}`.length, `${before} ${after}`).toBeLessThanOrEqual(60);
    }
  });

  it('stands a capital letter after a full stop and a small one after a comma', () => {
    for (const { mark, after } of MARK_SENTENCES) {
      if (mark === '.') expect(after, after).toMatch(/^\p{Lu}/u);
      if (mark === ',') expect(after, after).toMatch(/^\p{Ll}/u);
    }
  });
});

describe('the moments', () => {
  it('holds eighteen moments, the right sentence asking, telling and bursting out in turn', () => {
    expect(MOMENTS).toHaveLength(18);
    const rights = MOMENTS.map(({ right }) => right);
    // The table stands in three groups of six: asking, telling, bursting out. An
    // exclamation may end in "đi" or "thôi" to strengthen it, so it is the group, not
    // one word, that says which kind the right sentence is.
    for (const one of rights.slice(0, 6)) expect(one, one).toMatch(/\?$/);
    for (const one of rights.slice(6, 12)) {
      expect(one, one).toMatch(/!$/);
      expect(one, one).toMatch(TELLS);
    }
    for (const one of rights.slice(12)) {
      expect(one, one).toMatch(/!$/);
      expect(one, one).not.toMatch(/(^| )(hãy|đừng|nhé)( |,|!|$)/i);
      expect(one, one).toMatch(BURSTS_OUT);
    }
    expect(new Set(moments).size).toBe(moments.length);
  });

  it('keeps the moment short and the three sentences near one length', () => {
    for (const { moment, right, wrongs } of MOMENTS) {
      expect(moment.length, moment).toBeLessThanOrEqual(45);
      for (const one of [right, ...wrongs]) {
        expect(one.length, one).toBeLessThanOrEqual(36);
        expect(Math.abs(one.length - right.length), `${right} / ${one}`).toBeLessThanOrEqual(6);
      }
    }
  });

  it('calls people only by the names of the list', () => {
    for (const one of all)
      for (const [, name] of one.matchAll(
        /(?:Bác|Bạn|Cô|Chú|bạn|cô|chú) (\p{Lu}\p{Ll}*(?: \p{Lu}\p{Ll}*)?)/gu,
      ))
        expect(NAMES, one).toContain(name);
  });
});
