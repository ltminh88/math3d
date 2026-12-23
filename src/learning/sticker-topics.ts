// Sticker book topics (phase 12): the topic order and the skill list behind
// each topic page. Pure data — the book itself (derivation, progress,
// earning tracker) lives in sticker-book.ts.
import { ENGLISH_SKILL_IDS } from '../english/english-skill-entries';
import { LOOK_SKILL_IDS } from '../english/look-skill-ids';
import { skillsOfFamily } from './skill-catalog';

export type StickerTopic =
  | 'tables'
  | 'remainder'
  | 'unknown-pattern'
  | 'expression-logic'
  | 'geometry'
  | 'measurement'
  | 'number'
  | 'arithmetic'
  | 'fraction'
  | 'time'
  | 'money'
  | 'data'
  | 'english'
  | 'english-look';

/** Book order of the topic pages (family topics stay hidden until their skills exist). */
export const STICKER_TOPICS: readonly StickerTopic[] = [
  'tables',
  'remainder',
  'unknown-pattern',
  'expression-logic',
  'geometry',
  'measurement',
  'number',
  'arithmetic',
  'fraction',
  'time',
  'money',
  'data',
  'english',
  'english-look',
];

/** Skill stickers per topic (the tables' division facts already count toward Bảng nhân). */
export const TOPIC_SKILLS: Readonly<Record<Exclude<StickerTopic, 'tables'>, readonly string[]>> = {
  remainder: ['div-rem-floor', 'div-rem-ceil'],
  'unknown-pattern': [
    'unknown-add-sub',
    'unknown-mul-div',
    'unknown-add-sub-wp',
    'unknown-mul-div-wp',
    'pattern-add',
    'pattern-sub',
    'pattern-skip-count',
  ],
  'expression-logic': [
    'expr-order',
    'expr-brackets',
    'expr-from-story',
    'choose-all-correct',
    'tf-explain',
    'wp-times-then-add',
    'wp-divide-then-add',
    'wp-times-then-sub',
    'wp-divide-then-sub',
    'wp-more-less-then-total',
    'wp-unit-then-times',
    'wp-times-compare',
    'wp-difference-compare',
    'times-more-vs-times',
    'expr-choose-sign',
  ],
  geometry: [
    'geo-midpoint',
    'geo-midpoint-length',
    'geo-circle-parts',
    'geo-radius-diameter',
    'geo-right-angle',
    'geo-count-right-angles',
    'geo-shape-classify',
    'geo-shape-count',
    'geo-solid-identify',
    'geo-solid-parts',
    'geo-polyline-length',
    'geo-collinear',
  ],
  measurement: [
    'meas-ruler-read',
    'meas-mm-convert',
    'meas-kg-read',
    'meas-gram',
    'meas-gram-calc',
    'meas-ml',
    'meas-ml-calc',
    'meas-temperature',
    'meas-temperature-compare',
    'meas-perimeter-polygon',
    'meas-perimeter-rect',
    'meas-perimeter-square',
    'meas-area-count',
    'meas-area-equal',
    'meas-area-rect',
    'meas-area-square',
    'meas-wp-fence',
    // Boost, Phase 1B: the length ladder (measurement is a hardcoded list here).
    'meas-len-ladder',
    'meas-len-convert',
    'meas-len-convert-far',
    'meas-len-compare',
    'meas-len-order',
    'meas-len-choose-unit',
    'meas-len-mixed',
    'meas-len-add-sub',
  ],
  // New families: the topic is the family — no per-skill edits when a family phase lands.
  number: skillsOfFamily('number'),
  arithmetic: skillsOfFamily('arithmetic'),
  fraction: skillsOfFamily('fraction'),
  time: skillsOfFamily('time'),
  money: skillsOfFamily('money'),
  data: skillsOfFamily('data'),
  // English is two books on two pages: CEC's 45 skills stay on the English
  // page; the 33 Look skills get their own "Look 1" page (Phase 4).
  english: ENGLISH_SKILL_IDS,
  'english-look': LOOK_SKILL_IDS,
};
