import type { SkillTier } from '../../src/learning/skill-tiers';

export interface VarietyAllowEntry {
  readonly tiers: readonly SkillTier[];
  readonly reason: string;
}

const NOTES = 'Vietnamese money has only a few note values';
const ROMAN = 'grade 3 Roman numerals stop at XX';
const FRACTION = 'unit fractions 1/2 to 1/9 only';
const CLOCK = 'the clock faces and months are a finite set';
const SMALL_GEO = 'numbers up to 100 leave few number sets for this figure';
const MENTAL = 'the round-number mental range is bounded';
const ACCEPTED = 'accepted thin cell in repeat-after.md (anti-repeat plan)';

const all: readonly SkillTier[] = [1, 2, 3];

export const VARIETY_ALLOW: Readonly<Record<string, VarietyAllowEntry>> = {
  'money-recognize': { tiers: all, reason: NOTES },
  'money-exchange': { tiers: all, reason: NOTES },
  'money-total-notes': { tiers: all, reason: NOTES },
  'roman-to-number': { tiers: all, reason: ROMAN },
  'number-to-roman': { tiers: all, reason: ROMAN },
  'roman-clock-hour': { tiers: all, reason: `${ROMAN}; twelve clock hours` },
  'fraction-read': { tiers: all, reason: FRACTION },
  'fraction-shaded': { tiers: all, reason: FRACTION },
  'fraction-of-set-circle': { tiers: all, reason: `${FRACTION}; one-frame skill` },
  'clock-read-hour-half': { tiers: all, reason: CLOCK },
  'clock-read-5min': { tiers: [1], reason: CLOCK },
  'months-days-count': { tiers: all, reason: CLOCK },
  'time-set-clock': { tiers: [1], reason: CLOCK },
  'clock-sang-chieu-24h': { tiers: [1], reason: CLOCK },
  'time-unit-convert': { tiers: [1], reason: 'content rule caps conversions (owner answer Q34)' },
  'geo-midpoint': { tiers: all, reason: SMALL_GEO },
  'geo-midpoint-length': { tiers: all, reason: SMALL_GEO },
  'geo-radius-diameter': { tiers: [1, 3], reason: SMALL_GEO },
  'geo-solid-parts': { tiers: [1], reason: SMALL_GEO },
  'meas-perimeter-square': { tiers: all, reason: SMALL_GEO },
  'meas-area-square': { tiers: all, reason: SMALL_GEO },
  'meas-area-rect': { tiers: all, reason: `${SMALL_GEO}; one-frame skill` },
  'mul-tens-mental': { tiers: [1, 2], reason: MENTAL },
  'div-tens-mental': { tiers: [1, 2], reason: MENTAL },
  'mul-hundreds-mental': { tiers: [1, 2], reason: MENTAL },
  'div-hundreds-mental': { tiers: [1, 2], reason: MENTAL },
  'mul-thousands-mental': { tiers: all, reason: MENTAL },
  'div-thousands-mental': { tiers: all, reason: MENTAL },
  'num-neighbors-1000': { tiers: all, reason: `${ACCEPTED}; one-frame skill` },
  'div-reduce-times': { tiers: all, reason: `${ACCEPTED}; one-frame skill` },
  'chance-dice': { tiers: [1], reason: ACCEPTED },
  'meas-ml': { tiers: [1, 2], reason: ACCEPTED },
  'meas-temperature': { tiers: [1], reason: ACCEPTED },
};

export type VarietyPhase = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8' | 'unassigned';

export const VARIETY_TODO: Readonly<Record<VarietyPhase, readonly string[]>> = {
  M1: [
    'div-rem-floor',
    'pattern-add',
    'pattern-sub',
    'pattern-skip-count',
    'expr-order',
    'expr-brackets',
    'choose-all-correct',
    'expr-choose-sign',
  ],
  M2: [
    'mul-2d-1d-wp',
    'div-2d-1d-wp',
    'money-change-back',
    'money-pick-notes',
    'money-wp',
    'tally-count',
    'table-fill-missing',
    'chance-bag',
  ],
  M3: [
    'geo-circle-parts',
    'geo-right-angle',
    'geo-count-right-angles',
    'geo-collinear',
    'meas-perimeter-polygon',
    'meas-perimeter-rect',
    'meas-wp-fence',
    'meas-temperature-compare',
    'meas-area-equal',
  ],
  M4: [
    'meas-ruler-read',
    'meas-len-ladder',
    'meas-len-convert',
    'meas-len-convert-far',
    'meas-len-compare',
    'meas-len-order',
    'meas-len-choose-unit',
    'meas-len-mixed',
  ],
  M5: [
    'clock-read-minute',
    'times-order-digital',
    'calendar-weekday',
    'calendar-days-between',
    'fraction-of-set-number',
  ],
  M6: [
    'num-compare-1000',
    'num-compare-10000',
    'num-compare-100000',
    'num-sequence-1000',
    'num-expand-100000',
    'round-which-place',
  ],
  M7: [
    'add-sub-mental-round',
    'add-sub-1000-chain',
    'add-missing-digit',
    'add-sub-number-line',
    'add-sub-match',
    'mul-chain-operators',
    'mul-div-zero-one',
    'table-facts-compare',
  ],
  M8: [
    'mul-3d-1d',
    'mul-4d-1d',
    'mul-5d-1d',
    'div-3d-1d',
    'div-4d-1d',
    'div-5d-1d',
    'div-2d-1d-remainder',
    'div-3d-1d-remainder',
    'div-4d-1d-remainder',
    'div-5d-1d-remainder',
  ],
  unassigned: [
    'meas-mm-convert',
    'unknown-add-sub-wp',
    'unknown-mul-div-wp',
    'num-order-100000',
    'table-max-min',
  ],
};
