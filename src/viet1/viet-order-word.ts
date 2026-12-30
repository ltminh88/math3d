// Order a two-syllable word (stage 6: tier 2 one spare card, tier 3 two), written ahead
// of the real word table: the table comes in as a parameter. A word whose reverse also
// names a picture is never asked, nor one drawn with two pictures. A spare card makes no
// other name of the picture with either half, and is never a blocked syllable.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE_SOUNDS } from './stage-sounds';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, pickMostlyFresh, shuffled, soundAlike } from './viet-pick';
import type { VietWord } from './words-types';

const hint = (key: string): PromptRef => ({ key });

/** A picture drawn with two drawings side by side, not one drawing. */
const twoPictures = (picture: string): boolean =>
  !picture.startsWith('svg:') &&
  !picture.includes('\u200d') &&
  [...picture].filter((letter) => letter !== '\ufe0f').length > 1;

const SPARES = new WeakMap<readonly VietWord[], WeakMap<VietWord, string[]>>();

/** The spare cards for one word, kept per word like wrongCached in viet-fill-last. */
function sparesCached(table: readonly VietWord[], target: VietWord): string[] {
  let byWord = SPARES.get(table);
  if (!byWord) {
    byWord = new WeakMap();
    SPARES.set(table, byWord);
  }
  let spares = byWord.get(target);
  if (!spares) {
    spares = sparesOf(table, target);
    byWord.set(target, spares);
  }
  return spares;
}

function sparesOf(table: readonly VietWord[], target: VietWord): string[] {
  const [first, second] = target.word.split(' ') as [string, string];
  const names = new Set([target.word, ...(target.alsoCalled ?? [])]);
  const syllables = new Set(table.flatMap((entry) => entry.word.split(' ')));
  return [...syllables].filter(
    (spare) =>
      spare !== first &&
      spare !== second &&
      !soundAlike(spare, first) &&
      !soundAlike(spare, second) &&
      !isBlockedSyllable(spare) &&
      !names.has(`${spare} ${second}`) &&
      !names.has(`${first} ${spare}`) &&
      !names.has(`${spare} ${first}`) &&
      !names.has(`${second} ${spare}`),
  );
}

const TARGETS = new WeakMap<readonly VietWord[], Map<number, VietWord[]>>();

export function orderWord(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly VietWord[],
): VietItem {
  const spareCount = tier >= 3 ? 2 : 1;
  const picturedNames = new Set(
    table
      .filter((entry) => entry.picture)
      .flatMap((entry) => [entry.word, ...(entry.alsoCalled ?? [])]),
  );
  let bySpares = TARGETS.get(table);
  if (!bySpares) {
    bySpares = new Map();
    TARGETS.set(table, bySpares);
  }
  let targets = bySpares.get(spareCount);
  if (!targets) {
    targets = table.filter((entry) => {
      if (!entry.picture || twoPictures(entry.picture)) return false;
      const parts = entry.word.split(' ');
      if (parts.length !== 2) return false;
      // A card stands alone, so neither half may read like a blocked syllable.
      if (parts.some((part) => isBlockedSyllable(part))) return false;
      if (picturedNames.has(`${parts[1]} ${parts[0]}`)) return false;
      return sparesCached(table, entry).length >= spareCount;
    });
    bySpares.set(spareCount, targets);
  }
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const target = pickMostlyFresh(
    rng,
    targets,
    targets.filter((entry) =>
      entry.word.split(' ').some((part) => freshRhymes.has(headOf(part)?.rhyme ?? '')),
    ),
  );
  const halves = target.word.split(' ');
  const spares = shuffled(rng, sparesCached(table, target)).slice(0, spareCount);
  let tiles = shuffled(
    rng,
    [...halves, ...spares].map((card, at) => ({ card, at })),
  );
  // The right two cards never stand first already in their right order.
  for (let tries = 0; tries < 100 && tiles[0]?.at === 0 && tiles[1]?.at === 1; tries++)
    tiles = shuffled(
      rng,
      [...halves, ...spares].map((card, at) => ({ card, at })),
    );
  return makeVietItem(
    stage,
    tier,
    'order-word',
    target.word,
    { key: 'orderWord' },
    [
      {
        kind: 'order',
        prompt: { key: '' },
        tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile.card } })),
        answer: halves.map((_, at) => tiles.findIndex((tile) => tile.at === at)),
        solved: { key: 'word', params: { word: target.word } },
      },
    ],
    [hint('hintPicture'), hint('hintOrderWord')],
    { pictures: target.picture ? [target.picture] : [] },
  );
}
