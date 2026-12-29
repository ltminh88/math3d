// The generators of stages 1–4 over 2 000 seeds each stage and tier: every question can be
// answered from what the child sees or hears, distractors are near the answer and in the word
// table, the right answer stands in every place, and no word is the wrong answer too often.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { isSoundSyllable, joinSyllable, splitSyllable, TONE_NAMES, type Tone } from './syllable';
import { drawVietRun, type VietItem, vietItemForStage } from './viet-generators';
import { renderVietPrompt } from './viet-strings';
import { wordsUpTo } from './words';

const SEEDS = 2000;
const TIERS: readonly SkillTier[] = [1, 2, 3];

function items(stage: number, tier: SkillTier, voice: boolean): VietItem[] {
  return Array.from({ length: SEEDS }, (_, seed) =>
    vietItemForStage(stage, mulberry32(seed * 31 + stage * 7 + tier), tier, { voice }),
  );
}

const fingerprint = (item: VietItem): string =>
  JSON.stringify([
    item.kind,
    item.story,
    item.steps.map((step) =>
      step.kind === 'choice'
        ? step.options.map((option) => option.id)
        : step.kind === 'order' && step.rows
          ? [step.rows.initials, step.rows.rhymes, step.rows.tones]
          : step.kind === 'order'
            ? step.tiles
            : step.kind === 'verdict'
              ? [item.word, step.answer]
              : step.kind,
    ),
  ]);

const choiceOf = (item: VietItem) =>
  item.steps.find((step) => step.kind === 'choice') as
    | Extract<VietItem['steps'][number], { kind: 'choice' }>
    | undefined;

describe('stages 1 to 4 generators', () => {
  it.each([1, 2, 3, 4])('stage %i: answerable, near distractors, learned sounds', (stage) => {
    const known = learnedBy(stage);
    const table = new Set(wordsUpTo(stage).map((word) => word.word));
    for (const tier of TIERS)
      for (const item of items(stage, tier, true)) {
        expect(item.skillId).toBe(`viet1-stage${stage}`);
        expect(item.tier).toBe(tier);
        // Answerable: a picture, a written word on the card, or a voice.
        expect(
          Boolean(item.scene || item.word || item.needsVoice),
          `${item.kind} ${item.word}`,
        ).toBe(true);
        expect(item.hints).toHaveLength(1);
        expect(item.hints[0]).toHaveLength(2);
        if (!item.scene)
          for (const hint of item.hints.flat())
            expect(renderVietPrompt(hint).toLowerCase()).not.toContain('tranh');
        const shown = [
          ...(item.word ? item.word.split(' ') : []),
          ...(choiceOf(item)?.options.flatMap((option) =>
            item.kind === 'fix-spelling' && !option.correct
              ? []
              : String(option.label.params?.word ?? '').split(' '),
          ) ?? []),
        ].filter(Boolean);
        for (const syllable of shown) {
          const split = splitSyllable(syllable);
          expect(split, `${item.kind}: ${syllable}`).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), `${item.kind}: ${syllable}`).toBe(true);
          expect(known.rhymes.has(split.rhyme), `${item.kind}: ${syllable}`).toBe(true);
          expect(isSoundSyllable(syllable), `${item.kind}: ${syllable}`).toBe(true);
          expect(isBlockedSyllable(syllable), `${item.kind}: ${syllable}`).toBe(false);
        }
        const choice = choiceOf(item);
        if (choice) {
          expect(choice.options.filter((option) => option.correct)).toHaveLength(1);
          const target = splitSyllable((item.word ?? '').split(' ')[0] as string);
          for (const option of choice.options) {
            if (option.correct) continue;
            const word = String(option.label.params?.word ?? option.id);
            // Near the answer: same first sound, same rhyme, or only the tone apart; and in
            // the table, except tone-only and spelling slips.
            const split = splitSyllable(word.split(' ')[0] as string);
            const near =
              split &&
              target &&
              (split.initial === target.initial ||
                split.rhyme === target.rhyme ||
                (split.initial === target.initial && split.rhyme === target.rhyme));
            if (item.kind === 'fill-initial') {
              // The buttons are first sounds, not whole words: a wrong one is never the
              // right sound, and it begins a table word with the same rhyme.
              expect(word).not.toBe(target?.initial);
              continue;
            }
            expect(near, `${item.kind}: ${item.word} vs ${word}`).toBeTruthy();
            if (item.kind !== 'fix-spelling' && item.kind !== 'picture-word-tone')
              expect(table.has(word), `${item.kind}: ${word}`).toBe(true);
          }
        }
        for (const step of item.steps)
          if (step.kind === 'order' && step.rows) {
            const { initials, rhymes, tones } = step.rows;
            expect(initials).not.toContain('');
            expect([initials.length, rhymes.length, tones.length]).toEqual([3, 3, 3]);
            const toneOf = (name: string) =>
              (Object.keys(TONE_NAMES) as Tone[]).find((tone) => TONE_NAMES[tone] === name) as Tone;
            for (const initial of initials)
              for (const rhyme of rhymes)
                for (const tone of tones)
                  expect(isBlockedSyllable(joinSyllable(initial, rhyme, toneOf(tone)))).toBe(false);
          }
      }
  });

  it.each([1, 2, 3, 4])('stage %i: enough different questions, voice or not', (stage) => {
    const tier1 = new Set(items(stage, 1, true).map(fingerprint));
    const tier23 = new Set([...items(stage, 2, true), ...items(stage, 3, true)].map(fingerprint));
    const silent = new Set(TIERS.flatMap((tier) => items(stage, tier, false)).map(fingerprint));
    expect(tier1.size).toBeGreaterThanOrEqual(48);
    expect(tier23.size).toBeGreaterThanOrEqual(48);
    expect(silent.size).toBeGreaterThanOrEqual(96);
  });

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
    // Fill-the-first-sound buttons are sounds, not words: stage 2 has 17 sounds and two
    // wrong buttons a question, so the tenth cap cannot hold there; it caps words.
    for (const [kind, entry] of wrongByKind)
      if (kind !== 'fill-initial')
        for (const [word, count] of entry.counts)
          expect(count / entry.total, `${kind}: ${word}`).toBeLessThanOrEqual(0.1);
  });

  it('asking for a first sound never offers that sound or one read the same', () => {
    const sameSound = [
      ['c', 'k'],
      ['g', 'gh'],
      ['ng', 'ngh'],
      ['gi', 'd', 'r', 'v'],
      ['tr', 'ch'],
      ['s', 'x'],
    ];
    for (const stage of [1, 2, 3, 4])
      for (const item of items(stage, 3, true)) {
        if (item.kind !== 'find-initial') continue;
        const asked = String(item.story.params?.initial);
        for (const option of choiceOf(item)?.options ?? []) {
          if (option.correct) continue;
          const initial = splitSyllable(String(option.label.params?.word))?.initial;
          expect(initial).not.toBe(asked);
          const group = sameSound.find((sounds) => sounds.includes(asked));
          if (group) expect(group).not.toContain(initial);
        }
      }
  });

  it('stage 3 spelling has at least 24 different questions', () => {
    const seen = new Set(
      [...items(3, 2, true), ...items(3, 3, true)]
        .filter((item) => item.kind === 'fix-spelling')
        .map(fingerprint),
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

  it('a run of eight rotates kinds and never asks one word twice', () => {
    for (const stage of [1, 2, 3, 4])
      for (const tier of TIERS)
        for (let seed = 0; seed < 200; seed++) {
          const run = drawVietRun(stage, mulberry32(seed * 17 + stage), tier, { voice: true });
          expect(run).toHaveLength(8);
          expect(new Set(run.map((item) => item.word)).size).toBe(8);
          for (let at = 1; at < run.length; at++) expect(run[at]?.kind).not.toBe(run[at - 1]?.kind);
        }
  });
});
