// The two table-fact skills of Math plan Phase 8, spread into the arithmetic
// dispatcher: mul-div-zero-one (B8) and table-facts-compare (B4, B10, B12; B15
// through its mix). Forms go through pickForm, one table per skill; M7 adds
// compare-teams (T1+, the compare-two facts told as two class groups).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import { compareTwo, factorPair, filterThreshold } from './table-facts-compare-generators';
import { compareTeams } from './table-facts-compare-team-story';
import { gridRead } from './table-grid-read-generator';
import { mulDivZeroOne } from './table-zero-one-generators';

type TableCompareForm =
  | 'compare-two'
  | 'filter-threshold'
  | 'factor-pair'
  | 'grid-read'
  | 'compare-teams';

export const TABLE_COMPARE_FORMS: readonly FormOption<TableCompareForm>[] = [
  { form: 'compare-two', minTier: 1 },
  { form: 'filter-threshold', minTier: 2 },
  { form: 'factor-pair', minTier: 2 },
  { form: 'grid-read', minTier: 3 },
  { form: 'compare-teams', minTier: 1 },
];

const FORM_GENERATORS: Readonly<
  Record<TableCompareForm, (rng: Rng, tier: SkillTier) => PracticeItem>
> = {
  'compare-two': compareTwo,
  'filter-threshold': filterThreshold,
  'factor-pair': factorPair,
  'grid-read': gridRead,
  'compare-teams': compareTeams,
};

const tableFactsCompare = (rng: Rng, tier: SkillTier): PracticeItem =>
  FORM_GENERATORS[pickForm(rng, tier, TABLE_COMPARE_FORMS)](rng, tier);

export const TABLE_EXTRA_GENERATORS: Readonly<
  Record<string, (rng: Rng, tier: SkillTier) => PracticeItem>
> = {
  'mul-div-zero-one': mulDivZeroOne,
  'table-facts-compare': tableFactsCompare,
};
