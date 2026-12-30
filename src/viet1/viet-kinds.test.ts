// Each kind of question on its own: the right answer stands in every place, no wrong word
// comes too often, a wrong button never sounds like the right one, every row of cards holds
// a card a child easily mixes up with the right one, and ordering cards make a sentence
// that is not already in order.
import { describe, expect, it } from 'vitest';
import { learnedBy } from './learning-order';
import { ORDER_SENTENCES } from './order-sentences';
import { splitSyllable } from './syllable';
import { renderVietPrompt } from './viet-strings';
import { choiceOf, items, TIERS } from './viet-test-sweep';
import { wordsUpTo } from './words';

/** First sounds read the same in some region: a wrong button is never one of these. */
const SAME_SOUND: readonly (readonly string[])[] = [
  ['c', 'k'],
  ['g', 'gh'],
  ['ng', 'ngh'],
  ['gi', 'd', 'r', 'v'],
  ['tr', 'ch'],
  ['s', 'x'],
  ['l', 'n'],
];
const alike = (a: string, b: string): boolean =>
  SAME_SOUND.some((group) => group.includes(a) && group.includes(b));

/** Cards a child easily mixes up, row by row. */
const CONFUSABLE_INITIALS: readonly (readonly string[])[] = [
  ['b', 'd', 'đ'],
  ['c', 'k', 'ch', 'kh'],
  ['g', 'gh', 'gi'],
  ['n', 'm', 'nh', 'ng', 'ngh'],
  ['t', 'th', 'tr'],
];
const CONFUSABLE_RHYMES: readonly (readonly string[])[] = [
  ['o', 'ô', 'ơ'],
  ['e', 'ê'],
  ['u', 'ư'],
  ['ia', 'ua', 'ưa'],
];
const CONFUSABLE_TONES: readonly string[] = ['hỏi', 'ngã', 'nặng'];
const confusableWith = (
  groups: readonly (readonly string[])[],
  right: string,
  cards: readonly string[],
  taught: ReadonlySet<string>,
): boolean => {
  const group = groups.find((one) => one.includes(right));
  if (!group?.some((one) => one !== right && taught.has(one))) return true;
  return cards.some((card) => card !== right && group.includes(card));
};

describe('each kind of Vietnamese question', () => {
  it('the right answer stands in every place, and no wrong word too often', () => {
    const places = [0, 0, 0];
    const wrongByKind = new Map<string, { total: number; counts: Map<string, number> }>();
    for (const stage of [1, 2, 3, 4])
      for (const tier of TIERS)
        for (const item of items(stage, tier, true)) {
          const choice = choiceOf(item);
          if (choice?.options.length !== 3) continue;
          const at = choice.options.findIndex((option) => option.correct);
          places[at] = (places[at] as number) + 1;
          const entry = wrongByKind.get(item.kind) ?? { total: 0, counts: new Map() };
          entry.total += 1;
          for (const option of choice.options)
            if (!option.correct) {
              const word = String(option.label.params?.word ?? option.id);
              entry.counts.set(word, (entry.counts.get(word) ?? 0) + 1);
            }
          wrongByKind.set(item.kind, entry);
        }
    const total = places.reduce((sum, n) => sum + n, 0);
    for (const place of places) {
      expect(place / total).toBeGreaterThanOrEqual(0.25);
      expect(place / total).toBeLessThanOrEqual(0.42);
    }
    for (const [kind, entry] of wrongByKind)
      if (kind !== 'fill-initial')
        for (const [word, count] of entry.counts)
          expect(count / entry.total, `${kind}: ${word}`).toBeLessThanOrEqual(0.1);
  });

  it('asking for a first sound never offers that sound or one read the same', () => {
    for (const stage of [1, 2, 3, 4])
      for (const item of items(stage, 3, true)) {
        if (item.kind !== 'find-initial') continue;
        const asked = String(item.story.params?.initial);
        expect(asked).not.toBe('');
        for (const option of choiceOf(item)?.options ?? []) {
          if (option.correct) continue;
          const initial = splitSyllable(String(option.label.params?.word))?.initial ?? '';
          expect(initial).not.toBe(asked);
          expect(alike(asked, initial), `${asked} / ${initial}`).toBe(false);
        }
      }
  });

  it('filling a first sound: wrong buttons sound different, one is easily mixed up', () => {
    const taught = learnedBy(2).initials;
    let seen = 0;
    for (const tier of TIERS)
      for (const item of items(2, tier, true)) {
        if (item.kind !== 'fill-initial') continue;
        seen += 1;
        const right = splitSyllable(item.word)?.initial ?? '';
        const wrong = (choiceOf(item)?.options ?? [])
          .filter((option) => !option.correct)
          .map((option) => option.id);
        expect(wrong).toHaveLength(2);
        for (const initial of wrong)
          expect(alike(right, initial), `${right}/${initial}`).toBe(false);
        expect(confusableWith(CONFUSABLE_INITIALS, right, wrong, taught), item.word).toBe(true);
      }
    expect(seen).toBeGreaterThan(0);
  });

  it('every row of build cards holds a card easily mixed up with the right one', () => {
    for (const stage of [1, 2, 3, 4]) {
      const known = learnedBy(stage);
      for (const tier of TIERS)
        for (const item of items(stage, tier, true, 800)) {
          const step = item.steps.find((one) => one.kind === 'order' && one.rows);
          if (step?.kind !== 'order' || !step.rows) continue;
          const head = splitSyllable(item.word) as NonNullable<ReturnType<typeof splitSyllable>>;
          const { initials, rhymes, tones } = step.rows;
          expect(
            confusableWith(CONFUSABLE_INITIALS, head.initial, initials, known.initials),
            `${item.word} initials`,
          ).toBe(true);
          expect(
            confusableWith(CONFUSABLE_RHYMES, head.rhyme, rhymes, known.rhymes),
            `${item.word} rhymes`,
          ).toBe(true);
          const rightTone = tones[step.answer[2] as number] as string;
          if (CONFUSABLE_TONES.includes(rightTone))
            expect(
              tones.some((tone) => tone !== rightTone && CONFUSABLE_TONES.includes(tone)),
              `${item.word} tones`,
            ).toBe(true);
        }
    }
  });

  it('choosing by tone: one wrong word carries a tone easily mixed up', () => {
    for (const stage of [1, 2, 3])
      for (const item of items(stage, 2, true)) {
        if (item.kind !== 'picture-word-tone') continue;
        const right = splitSyllable(item.word)?.tone;
        if (right !== 'hoi' && right !== 'nga' && right !== 'nang') continue;
        const wrongTones = (choiceOf(item)?.options ?? [])
          .filter((option) => !option.correct)
          .map((option) => splitSyllable(String(option.label.params?.word))?.tone);
        expect(
          wrongTones.some((tone) => tone === 'hoi' || tone === 'nga' || tone === 'nang'),
          item.word,
        ).toBe(true);
      }
  });

  it('finding a sound never gives the answer away in print or aloud', () => {
    // What the speaker reads for each first sound, written by hand; a rhyme is read as
    // written and a tone by its name.
    const spokenInitial: Record<string, string> = {
      b: 'bờ',
      c: 'cờ',
      d: 'dờ',
      đ: 'đờ',
      g: 'gờ',
      h: 'hờ',
      k: 'cờ',
      l: 'lờ',
      m: 'mờ',
      n: 'nờ',
      r: 'rờ',
      s: 'sờ',
      t: 'tờ',
      v: 'vờ',
      x: 'xờ',
      ch: 'chờ',
      gh: 'gờ',
      gi: 'dờ',
      kh: 'khờ',
      ng: 'ngờ',
      ngh: 'ngờ',
      nh: 'nhờ',
      ph: 'phờ',
      qu: 'quờ',
      th: 'thờ',
      tr: 'trờ',
    };
    for (const stage of [1, 2, 3, 4])
      for (const item of items(stage, 3, true)) {
        if (!item.kind.startsWith('find-')) continue;
        const params = item.story.params ?? {};
        const asked = String(params.initial ?? params.rhyme ?? params.tone ?? 'không dấu');
        const spoken = item.kind === 'find-initial' ? (spokenInitial[asked] as string) : asked;
        expect(item.word, `${item.kind} asks ${asked}`).not.toBe(asked);
        expect(item.word, `${item.kind} asks ${asked}`).not.toBe(spoken);
      }
  });

  it('stage 3 spelling has at least 24 different questions', () => {
    const seen = new Set(
      [...items(3, 2, true), ...items(3, 3, true)]
        .filter((item) => item.kind === 'fix-spelling')
        .map((item) =>
          JSON.stringify([
            item.word,
            (choiceOf(item)?.options ?? []).map((option) => option.id).sort(),
          ]),
        ),
    );
    expect(seen.size).toBeGreaterThanOrEqual(24);
  });

  it('at least half of stage 2 picture questions ask a sound new to the stage', () => {
    const fresh = new Set(
      wordsUpTo(2)
        .slice(wordsUpTo(1).length)
        .map((word) => word.word),
    );
    let picture = 0;
    let freshCount = 0;
    for (const tier of TIERS)
      for (const item of items(2, tier, true))
        if (
          ['picture-word', 'word-picture', 'listen-picture', 'fill-initial'].includes(item.kind)
        ) {
          picture += 1;
          if (fresh.has(item.word)) freshCount += 1;
        }
    expect(freshCount / picture).toBeGreaterThanOrEqual(0.5);
  });

  it('listening is stage 2 with a voice, pictures to choose, word not written', () => {
    for (const stage of [1, 2, 3, 4])
      for (const tier of TIERS) {
        for (const item of items(stage, tier, false)) expect(item.needsVoice ?? false).toBe(false);
        for (const item of items(stage, tier, true))
          if (item.kind === 'listen-picture') {
            expect(stage).toBe(2);
            expect(item.spoken).toBeTruthy();
            expect(renderVietPrompt(item.story)).not.toContain(item.spoken as string);
            for (const option of choiceOf(item)?.options ?? [])
              expect(option.drawing?.startsWith('picture:')).toBe(true);
          }
      }
  });

  it('ordering cards: a table sentence, two pictures, never already in order', () => {
    const known = learnedBy(4);
    const table = new Set(ORDER_SENTENCES.map((sentence) => sentence.cards.join(' ')));
    let seen = 0;
    for (const tier of TIERS)
      for (const item of items(4, tier, true)) {
        if (item.kind !== 'order') continue;
        seen += 1;
        const step = item.steps[0];
        expect(step?.kind).toBe('order');
        if (step?.kind !== 'order') continue;
        const tiles = step.tiles.map((tile) => String(tile.params?.word));
        expect(tiles.length).toBeGreaterThanOrEqual(3);
        expect(tiles.length).toBeLessThanOrEqual(4);
        const sentence = step.answer.map((at) => tiles[at] as string);
        expect(sentence.join(' ')).toBe(item.word);
        expect(table.has(item.word), item.word).toBe(true);
        expect(tiles.join(' ')).not.toBe(sentence.join(' '));
        for (const card of tiles) {
          expect(card).toBe(card.toLowerCase());
          expect(card).not.toContain('.');
          for (const syllable of card.split(' ')) {
            const split = splitSyllable(syllable);
            expect(split && known.initials.has(split.initial), syllable).toBe(true);
            expect(split && known.rhymes.has(split.rhyme), syllable).toBe(true);
          }
        }
        expect(item.scene?.kind).toBe('g1-word-picture');
        if (item.scene?.kind === 'g1-word-picture') {
          expect(item.scene.pictures).toHaveLength(2);
          expect(new Set(item.scene.pictures).size).toBe(2);
        }
      }
    expect(seen).toBeGreaterThan(0);
  });
});
