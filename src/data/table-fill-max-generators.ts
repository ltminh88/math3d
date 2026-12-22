// Table fill-missing + max-min generators (split from table-generators.ts, M2 —
// no behavior change). The shared pick helpers live here too; table-generators.ts
// imports them back for table-read and table-sums.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { Candidate } from '../reasoning/reasoning-distractors';
import { ref } from '../reasoning/reasoning-distractors';
import {
  dataChoiceStep,
  dataSceneItem,
  headerRef,
  labelChoiceStep,
  tableScene,
} from './data-distractors';
import type { DataGenerator } from './data-scene-types';
import { HEADER_GROUPS, type HeaderGroup, TABLE_STORY } from './data-topics';

const CLASS_ROWS = ['l:row_boys', 'l:row_girls', 'l:row_all'] as const;

/** M2: the same class table with class rows instead of boy/girl rows. */
const CLASS_ROWS_CLASSES = ['l:row_class_a', 'l:row_class_b', 'l:row_grade'] as const;

/** Pick a topic group with at least `minSize` headers, then `n` of its headers.
 *  The savings group is never picked here: its cells carry a money unit, so only
 *  the read/sums generators draw it, through their own form table. */
export function pickGroup(rng: Rng, minSize: number): HeaderGroup {
  const groups = (Object.keys(HEADER_GROUPS) as HeaderGroup[]).filter(
    (g) => g !== 'savings' && HEADER_GROUPS[g].length >= minSize,
  );
  return pick(rng, groups);
}

export function pickHeaders(rng: Rng, group: HeaderGroup, n: number): string[] {
  return shuffle(rng, [...HEADER_GROUPS[group]]).slice(0, n);
}

/** `n` distinct integers in [min, max] (a unique most/least needs distinct values). */
export function distinctValues(rng: Rng, n: number, min: number, max: number): number[] {
  const pool: number[] = [];
  for (let v = min; v <= max; v++) pool.push(v);
  return shuffle(rng, pool).slice(0, n);
}

/** Which category has the most / fewest — a label choice, never a number. */
/** M2: at T3 a second situation — the books table (3 columns) instead of the
 *  farm table (5 columns). T1/T2 already have several groups, so only T3 picks. */
const MAXMIN_T3_FORMS: readonly FormOption<'farm' | 'books'>[] = [
  { form: 'farm', minTier: 3 },
  { form: 'books', minTier: 3 },
];

export const tableMaxMin: DataGenerator = (rng, tier) => {
  const form = tier === 3 ? pickForm(rng, tier, MAXMIN_T3_FORMS) : 'farm';
  const group = form === 'books' ? 'books' : pickGroup(rng, tier === 1 ? 3 : tier === 2 ? 4 : 5);
  const headers =
    form === 'books'
      ? pickHeaders(rng, group, 3)
      : tier === 1
        ? pickHeaders(rng, group, 3)
        : tier === 2
          ? pickHeaders(rng, group, 4)
          : pickHeaders(rng, group, 5);
  const values =
    tier === 1
      ? distinctValues(rng, headers.length, 5, 50)
      : distinctValues(rng, headers.length, 10, 99);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const asked =
    tier === 3 ? (['most', 'least'] as const) : ([pick(rng, ['most', 'least'] as const)] as const);
  const steps = asked.map((which) => {
    const target = which === 'most' ? max : min;
    const col = values.indexOf(target);
    const others = headers
      .filter((_, i) => i !== col)
      .map((h) => ({ value: headerRef(h), misconception: 'wrong-category' as const }));
    // The books table asks about groups, not kinds (review B4) — whichever
    // tier drew it, so the question follows the group, not the form.
    const askKey =
      which === 'most'
        ? group === 'books'
          ? 'askMostBooks'
          : 'askMost'
        : group === 'books'
          ? 'askLeastBooks'
          : 'askLeast';
    const ask = group === 'books' ? ref(askKey) : ref(askKey, { kind: `l:${which}_${group}` });
    return labelChoiceStep(rng, ask, headerRef(headers[col] as string), others);
  });
  return dataSceneItem(
    'table-max-min',
    tier,
    ref(TABLE_STORY[group]),
    steps,
    tableScene(headers, [values]),
    asked.map((which) => (which === 'most' ? max : min)),
  );
};

/** Fill the empty cell of the class table (Nam + Nữ = Cả lớp per column). The columns
 * are activities children can like (bơi / cờ vua / vẽ) — never animals. */
/** M2: a second situation — the same activities, split by class (3A / 3B / Cả khối)
 *  instead of by gender. */
const FILL_FORMS: readonly FormOption<'likes' | 'classes'>[] = [
  { form: 'likes', minTier: 1 },
  { form: 'classes', minTier: 1 },
];

export const tableFillMissing: DataGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, FILL_FORMS);
  const rowLabels = form === 'classes' ? CLASS_ROWS_CLASSES : CLASS_ROWS;
  const headers = pickHeaders(rng, 'likes', 3);
  const value = (min: number, max: number): number => randInt(rng, min, max);
  // R328 B4: one primary class has at most 35 children in an activity — the
  // classes form caps its rows at 35 (the grade total then stays ≤ 70). The
  // likes form keeps the old ranges: its rows are boys/girls splits, and the
  // reviewer flagged only the class rows.
  const [lo, hi] =
    form === 'classes'
      ? tier === 1
        ? [5, 20]
        : tier === 2
          ? [10, 35]
          : [20, 35]
      : tier === 1
        ? [5, 20]
        : tier === 2
          ? [10, 40]
          : [20, 60];
  const boys = headers.map(() => value(lo, hi));
  const girls = headers.map(() => value(lo, hi));
  const all = headers.map((_, i) => (boys[i] as number) + (girls[i] as number));
  // T1 hides a total-row cell (add); T2/T3 hide a first/second-row cell (subtract).
  const row = tier === 1 ? 2 : randInt(rng, 0, 1);
  const col = randInt(rng, 0, 2);
  const missing =
    row === 2
      ? (all[col] as number)
      : (all[col] as number) - (row === 0 ? (girls[col] as number) : (boys[col] as number));
  const rows: (readonly (number | null)[])[] = [
    boys.map((v, i) => (row === 0 && i === col ? null : v)),
    girls.map((v, i) => (row === 1 && i === col ? null : v)),
    all.map((v, i) => (row === 2 && i === col ? null : v)),
  ];
  const candidates: Candidate<number>[] =
    row === 2
      ? [{ value: boys[col] as number, misconception: 'wrong-cell' }]
      : [
          { value: all[col] as number, misconception: 'wrong-total' },
          {
            value: (row === 0 ? girls : boys)[col] as number,
            misconception: 'wrong-cell',
          },
        ];
  const step = dataChoiceStep(rng, ref('askFill'), missing, candidates);
  return dataSceneItem(
    'table-fill-missing',
    tier,
    ref(form === 'classes' ? 'tableStoryClasses' : 'tableStoryLikes'),
    [step],
    tableScene(headers, rows, [...rowLabels], { row, col }),
    [missing],
  );
};
