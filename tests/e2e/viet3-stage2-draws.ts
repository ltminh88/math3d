// The cards the stage-2 fit spec plays: the widest-worded of every kind in the stage, and
// the first practice draw of each new way, with the shell each is shown in.
import type { Page } from '@playwright/test';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { viet3ItemForStage } from '../../src/viet3/viet3-generators';
import type { Viet3Item } from '../../src/viet3/viet3-item';

export interface Shell {
  root: string;
  hint: string;
  show(): Promise<void>;
}

/** The widest word an item puts on a button, in rough letter widths: the
    word that overflows first is the one to measure, not the longest JSON. */
function widestWord(item: Viet3Item): number {
  const step = item.steps[0];
  const words =
    step?.kind === 'choice' || step?.kind === 'multi'
      ? step.options.map((one) => String(one.label.params?.sentence ?? one.id))
      : step?.kind === 'match'
        ? step.left.map((one) => String(one.params?.sentence ?? ''))
        : [];
  const width = (word: string) =>
    [...word].reduce(
      (sum, letter) =>
        sum + (letter === 'm' || letter === 'w' ? 0.92 : letter === ' ' ? 0.28 : 0.55),
      0,
    );
  return Math.max(0, ...words.map(width));
}

/** How much of a card an item fills: a sentence tapped in its words fills it
    by its whole length, so the longest sentence of the kind is the one to
    measure; the other kinds fill it by their widest word. */
function fills(item: Viet3Item): number {
  const step = item.steps[0];
  return (step?.kind === 'choice' || step?.kind === 'multi') && step.inText
    ? String(item.numbers).length
    : widestWord(item);
}

/** One of every kind stage 2 asks, the fullest of four hundred draws each. */
export function longestOfEachKind(): Viet3Item[] {
  const byKind = new Map<string, Viet3Item>();
  for (const tier of [1, 2] as const)
    for (let seed = 1; seed <= 400; seed++) {
      const item = viet3ItemForStage(2, mulberry32(seed * 31 + tier), tier);
      const held = byKind.get(item.kind);
      if (
        !held ||
        fills(item) > fills(held) ||
        (fills(item) === fills(held) && JSON.stringify(item).length > JSON.stringify(held).length)
      )
        byKind.set(item.kind, item);
    }
  return [...byKind.values()];
}

/** The first practice draw of each new way, as the practice box deals it. */
export function practiceDraws(): { item: Viet3Item; seed: number; tier: 1 | 2 }[] {
  const found = new Map<string, { item: Viet3Item; seed: number; tier: 1 | 2 }>();
  for (const tier of [1, 2] as const)
    for (let seed = 1; seed <= 200 && found.size < 3; seed++) {
      const item = viet3ItemForStage(2, mulberry32(seed), tier);
      if (['word-in-sentence', 'two-in-sentence', 'sort-words'].includes(item.kind))
        if (!found.has(item.kind)) found.set(item.kind, { item, seed, tier });
    }
  return [...found.values()];
}

export function shellFor(
  page: Page,
  where: 'stage' | 'practice',
  item: Viet3Item,
  draw?: { seed: number; tier: 1 | 2 },
): Shell {
  return where === 'stage'
    ? {
        root: '.viet1-panel',
        hint: '.numberfort-hint-button',
        show: async () => {
          await page.evaluate(
            (given) =>
              (window as unknown as { __viet3: { show(i: unknown): void } }).__viet3.show(given),
            item,
          );
        },
      }
    : {
        root: '#dialog-content',
        hint: '.daily-hint',
        show: async () => {
          await page.evaluate(
            (given) => window.__game?.openPracticeItem('viet3-stage2', given.seed, given.tier),
            draw as { seed: number; tier: 1 | 2 },
          );
        },
      };
}

/** The window ranges at their ends and middles, and the windows that have caught a card out. */
export const WINDOWS: readonly (readonly [number, number])[] = [
  [360, 592],
  [390, 700],
  [430, 932],
  [360, 932],
  [430, 592],
  [640, 340],
  [740, 390],
  [844, 430],
  [932, 340],
  [932, 430],
  [744, 694],
  [834, 1000],
  [1024, 810],
  [1194, 1180],
  [1366, 694],
  [1366, 1180],
  [438, 670],
  [570, 900],
  [704, 1194],
  [438, 1194],
  [704, 670],
  [375, 647],
  [360, 616],
  [694, 748],
  [748, 720],
  [667, 375],
  [740, 360],
  [812, 375],
  [744, 1109],
  [768, 1000],
  [1080, 786],
];
