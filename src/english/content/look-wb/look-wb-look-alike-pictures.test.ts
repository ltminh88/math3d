// An independent check of what a child sees on a workbook board: it reads only the pictures the
// generators put out, never LOOK_ALIKE_FAMILIES, so a gap in the families cannot hide a leak.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItem } from '../../english-types';
import { lookWordByName } from '../look/look-units';
import { LOOK_WB_LAST_STAGE } from './look-wb-kind-support';
import { lookWbUnitForStage } from './look-wb-units';

const STAGES = Array.from({ length: LOOK_WB_LAST_STAGE }, (_, i) => i + 1);
const SEEDS = 200;
const BOARD_KINDS = [
  'match-pairs',
  'listen-pick-picture',
  'true-false',
  'fill-pattern',
  'place-sticker',
  'color-by-text',
  'value-check',
];

const pictureOf = (word: string): string | undefined =>
  lookWordByName(word)?.picture ?? lookWordByName(word.replace(/s$/, ''))?.picture ?? undefined;

/** Emoji pairs a child mixes up at a glance (a smiley head and a drawn face, a child and a boy). */
const SIMILAR: readonly (readonly [string, string])[] = [
  ['🙂', pictureOf('face') as string],
  ['🧒', '👦'],
  ['🧒', '🧑'],
  ['👦', '🧑'],
  ['🧑', '🧑‍🤝‍🧑'],
  ['🧒', '🧑‍🤝‍🧑'],
  ['👦', '🧑‍🤝‍🧑'],
  ['👨‍👩', '👨‍👩‍👧'],
  ['🐦', '🦆'],
  ['🐦', '🐔'],
  ['🦆', '🐔'],
  ['👩', '👧'],
  ['👨', '👦'],
  ['👖', pictureOf('jeans') as string],
  ['👗', pictureOf('skirt') as string],
  ['✋', '👆'],
  ['✋', pictureOf('thumb') as string],
  ['👆', pictureOf('thumb') as string],
];

/** A short label for a picture: the emoji, or "svg" for a drawn picture. */
const tag = (picture: string): string => (picture.startsWith('data:') ? 'svg' : picture);

const confusable = (a: string, b: string): boolean =>
  a === b || SIMILAR.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/** Pairs of pictures on the item that a child could take for each other. */
function confusablePictures(item: EnglishItem): string[] {
  const pairs = (pictures: readonly string[]): string[] =>
    pictures.flatMap((a, i) =>
      pictures.slice(i + 1).flatMap((b) => (confusable(a, b) ? [`${tag(a)}~${tag(b)}`] : [])),
    );
  switch (item.kind) {
    case 'match-pairs':
      return pairs(item.pairs.map((p) => p.picture));
    case 'listen-pick-picture':
      return pairs(item.choices.map((c) => c.picture));
    case 'fill-pattern': {
      const answer = item.sentence[item.blankIndex] as string;
      const wrong = item.options.filter((o) => o !== answer).map(pictureOf);
      return wrong.flatMap((p) =>
        p && item.picture && confusable(p, item.picture) ? [`${tag(item.picture)}~${tag(p)}`] : [],
      );
    }
    case 'place-sticker':
      return [
        ...pairs(item.stickers.map((s) => s.picture)),
        ...pairs(item.places.map((place) => place.picture)),
      ];
    case 'color-by-text':
      return [
        ...pairs(item.colors.map((c) => c.picture)),
        ...pairs(item.objects.map((o) => o.picture)),
      ];
    case 'value-check':
      return pairs(item.options.map((o) => o.picture));
    case 'true-false': {
      // A false sentence names a thing that is not on the card; its picture must not be either.
      const named = /^(?:It's a|There's a) (.+)\.$/.exec(item.sentence)?.[1];
      const picture = named ? pictureOf(named) : undefined;
      if (item.answer || !picture) return [];
      return item.pictures.flatMap((p) =>
        confusable(p, picture) ? [`${tag(p)}~${tag(picture)}`] : [],
      );
    }
    default:
      return [];
  }
}

function boardItems(stage: number): EnglishItem[] {
  const unit = lookWbUnitForStage(stage);
  const items: EnglishItem[] = [];
  for (const slot of unit.script ?? []) {
    if (!BOARD_KINDS.includes(slot.kind)) continue;
    if (slot.kind === 'fill-pattern' && !slot.pictureFill) continue;
    for (let seed = 0; seed < SEEDS; seed++) {
      const tier = ((seed % 3) + 1) as SkillTier;
      const rng = mulberry32(seed * 7919 + stage);
      items.push(
        generateItem(slot.skillId, slot.kind, tier, unit, rng, { pictureFill: slot.pictureFill }),
      );
    }
  }
  return items;
}

const show = (item: EnglishItem): string =>
  JSON.stringify(item.kind === 'match-pairs' ? item.pairs.map((p) => p.word) : item);

describe('LOOK workbook boards: no two pictures a child could mix up', () => {
  it('over every stage × 200 seeds of match, listen, true-false, sentence match, picture fill, place-sticker, color-by-text and value-check', () => {
    const leaks: string[] = [];
    for (const stage of STAGES) {
      for (const item of boardItems(stage)) {
        const found = confusablePictures(item);
        if (found.length > 0) leaks.push(`stage ${stage} ${found.join(',')} ${show(item)}`);
      }
    }
    const tally = new Map<string, number>();
    for (const leak of leaks) {
      for (const pair of (leak.split(' ')[2] as string).split(',')) {
        tally.set(pair, (tally.get(pair) ?? 0) + 1);
      }
    }
    expect(leaks.slice(0, 10), `${leaks.length} leaks: ${[...tally].join(' ')}`).toEqual([]);
  });

  it('a word board never shows a word whose picture names something else', () => {
    const SHOWS_SOMETHING_ELSE = ['driver', 'head', 'me', 'twins', 'kitchen', 'classroom'];
    const shown: string[] = [];
    for (const stage of STAGES) {
      for (const item of boardItems(stage)) {
        const words =
          item.kind === 'match-pairs' && item.skillId !== 'en-lwb-sentence-match'
            ? item.pairs.map((p) => p.word)
            : item.kind === 'listen-pick-picture'
              ? item.choices.map((c) => c.word)
              : [];
        for (const word of words) {
          if (SHOWS_SOMETHING_ELSE.includes(word)) shown.push(`stage ${stage}: ${word}`);
        }
      }
    }
    expect([...new Set(shown)]).toEqual([]);
  });
});
