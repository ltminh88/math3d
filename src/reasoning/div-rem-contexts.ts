// Story contexts for div-rem-floor (M1): the same division with remainder as packing
// boxes, sharing into groups, or cutting a rope. Each context carries the nouns
// that fit its frame — groups leave out live animals, rope needs no noun at all
// (its story counts centimetres, not things).
import { GENERIC_NOUNS } from './reasoning-distractors';
import type { WpContext } from './word-problem-contexts';

/** Nouns that fit a box, basket or group — never a live animal (R319 B6:
 * pickNoun could put a chicken or a fish in a box). Shared by the choose-sign
 * stories and the worded logic statements. */
export const GROUP_NOUNS = [
  'i:marble',
  'i:candy',
  'i:ball',
  'i:book',
  'i:apple',
  'i:orange',
  'i:cake',
  'i:banana',
  'i:mango',
  'i:pencil',
  'i:notebook',
  'i:eraser',
  'i:crayon',
  'i:flower',
] as const;

/** The group nouns that also fit inside a box or a basket (R321: flowers and
 * books do not go in a box or a basket). Used wherever the story packs the
 * noun into a container — choose-sign box stories, the worded statements. */
export const BOX_NOUNS = GROUP_NOUNS.filter((n) => n !== 'i:flower' && n !== 'i:book');

export const WP_DIV_REM_FLOOR: readonly WpContext[] = [
  { key: 'divRemFloor', nouns: GENERIC_NOUNS, lesson: 'T1 B25' },
  { key: 'divRemFloorGroups', nouns: GROUP_NOUNS, lesson: 'T1 B25' },
  { key: 'divRemFloorRope', nouns: ['i:rope'], lesson: 'T1 B25' },
];
