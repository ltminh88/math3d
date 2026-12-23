// Table generators (phase 15): tally marks, one- and two-row tables, and the class table
// with a cell to fill. All contexts and numbers are invented (copyright rule); table
// values run to 3 digits (B73), never past 999.
import { randInt, shuffle } from '../learning/seeded-rng';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { Candidate } from '../reasoning/reasoning-distractors';
import { ref } from '../reasoning/reasoning-distractors';
import { dataChoiceStep, dataSceneItem, tableScene, tallyScene } from './data-distractors';
import { TALLY_MAX_MARKS, TALLY_MIN_MARKS } from './data-ranges';
import type { DataGenerator } from './data-scene-types';
import { type HeaderGroup, TABLE_STORY } from './data-topics';
import { pickGroup, pickHeaders, tableFillMissing, tableMaxMin } from './table-fill-max-generators';

const WEEKS = ['l:week_last', 'l:week_this'] as const;

/** The likes group with week rows is about joining over two weeks, not liking: its story says
 *  "tham gia", not "thích". */
const TWO_WEEK_STORY: Partial<Record<HeaderGroup, string>> = {
  likes: 'tableStoryJoin',
  farm: 'tableStoryFarmWeeks',
  toys: 'tableStoryToysWeeks',
  savings: 'tableStorySavingsWeeks',
};

const twoWeekStory = (group: HeaderGroup): string => TWO_WEEK_STORY[group] ?? TABLE_STORY[group];

/** Tally: a strip of O (hit) / X (miss) marks — count the O's. */
/** M2: a second situation — vehicles passing the school gate, not ball throws. */
const TALLY_FORMS: readonly FormOption<'ball' | 'vehicles'>[] = [
  { form: 'ball', minTier: 1 },
  { form: 'vehicles', minTier: 1 },
];

export const tallyCount: DataGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, TALLY_FORMS);
  const len =
    tier === 1
      ? randInt(rng, TALLY_MIN_MARKS, 10)
      : tier === 2
        ? randInt(rng, 10, 18)
        : randInt(rng, 18, TALLY_MAX_MARKS);
  const hits = randInt(rng, 2, len - 1);
  const marks = shuffle(
    rng,
    Array.from({ length: len }, (_, i) => i < hits),
  );
  const step = dataChoiceStep(rng, ref('askTally'), hits, [
    { value: len, misconception: 'counted-all' },
    { value: len - hits, misconception: 'counted-miss' },
  ]);
  return dataSceneItem(
    'tally-count',
    tier,
    ref(form === 'vehicles' ? 'tallyStoryVehicles' : 'tallyStory'),
    [step],
    tallyScene(marks),
    [hits],
  );
};

/** The money context of the read/sums tables: friends saving, in thousands of
 *  đồng, beside the plain count tables. One form draw per item. */
const TABLE_FORMS: readonly FormOption<'plain' | 'savings'>[] = [
  { form: 'plain', minTier: 1 },
  { form: 'savings', minTier: 1 },
];

/** Read one cell of a 1-row (T1/T2) or 2-row (T3) table, all of one topic. */
export const tableRead: DataGenerator = (rng, tier) => {
  const savings = pickForm(rng, tier, TABLE_FORMS) === 'savings';
  const group = savings ? 'savings' : pickGroup(rng, tier === 2 ? 4 : 3);
  const headers =
    tier === 1
      ? pickHeaders(rng, group, 3)
      : tier === 2
        ? pickHeaders(rng, group, 4)
        : pickHeaders(rng, group, 3);
  const value = (min: number, max: number): number => randInt(rng, min, max);
  // Savings cells are thousands of đồng a child saves in a week: a few
  // thousand at T1, up to a few tens of thousands above that.
  const drawCell = (): number =>
    savings
      ? tier === 1
        ? value(2, 20)
        : value(5, 50)
      : tier === 1
        ? value(5, 50)
        : value(10, 99);
  const rows =
    tier === 3 ? [headers.map(drawCell), headers.map(drawCell)] : [headers.map(drawCell)];
  const r = tier === 3 ? randInt(rng, 0, 1) : 0;
  const c = randInt(rng, 0, headers.length - 1);
  const cell = (rows[r] as readonly number[])[c] as number;
  const prompt =
    tier === 3
      ? ref('askTableCellRow', { row: WEEKS[r] as string, header: headers[c] as string })
      : ref('askTableCell', { header: headers[c] as string });
  const other = (rows[r] as readonly number[]).find((_, i) => i !== c) as number;
  const rowSum = (rows[r] as readonly number[]).reduce((a, b) => a + b, 0);
  const step = dataChoiceStep(rng, prompt, cell, [
    { value: other, misconception: 'wrong-cell' },
    { value: rowSum, misconception: 'wrong-total' },
  ]);
  return dataSceneItem(
    'table-read',
    tier,
    ref(tier === 3 ? twoWeekStory(group) : TABLE_STORY[group]),
    [step],
    tableScene(headers, rows, tier === 3 ? [...WEEKS] : undefined),
    [cell],
  );
};

/** Sums: one row (T1), one column (T2), the whole table (T3), all of one topic. */
export const tableSums: DataGenerator = (rng, tier) => {
  const savings = pickForm(rng, tier, TABLE_FORMS) === 'savings';
  const group = savings ? 'savings' : pickGroup(rng, 3);
  const headers = pickHeaders(rng, group, 3);
  const value = (min: number, max: number): number => randInt(rng, min, max);
  // Savings totals stay in the tier's adding range, so the per-cell cap
  // shrinks as more cells join the sum (row, then column, then whole table).
  const drawCell = (): number =>
    savings
      ? tier === 1
        ? value(2, 15)
        : tier === 2
          ? value(5, 40)
          : value(5, 30)
      : tier === 1
        ? value(5, 20)
        : tier === 2
          ? value(10, 50)
          : value(10, 99);
  const rows = [headers.map(drawCell), headers.map(drawCell)];
  const rowsN = rows as readonly (readonly number[])[];
  const rowSum = (r: number): number => (rowsN[r] as readonly number[]).reduce((a, b) => a + b, 0);
  const colSum = (c: number): number => (rowsN[0]?.[c] as number) + (rowsN[1]?.[c] as number);
  const total = rowSum(0) + rowSum(1);
  let prompt: ReturnType<typeof ref>;
  let answer: number;
  let candidates: Candidate<number>[];
  if (tier === 1) {
    const r = randInt(rng, 0, 1);
    prompt = ref('askRowSum', { row: WEEKS[r] as string });
    answer = rowSum(r);
    candidates = [
      { value: rowSum(1 - r), misconception: 'wrong-row' },
      { value: colSum(randInt(rng, 0, 2)), misconception: 'wrong-column' },
    ];
  } else if (tier === 2) {
    const c = randInt(rng, 0, 2);
    prompt = ref('askColSum', { header: headers[c] as string });
    answer = colSum(c);
    candidates = [
      { value: colSum((c + 1) % 3), misconception: 'wrong-column' },
      { value: rowSum(randInt(rng, 0, 1)), misconception: 'wrong-row' },
    ];
  } else {
    prompt = ref('askTableSum');
    answer = total;
    const drop = (rowsN[randInt(rng, 0, 1)] as readonly number[])[randInt(rng, 0, 2)] as number;
    candidates = [
      { value: rowSum(randInt(rng, 0, 1)), misconception: 'wrong-row' },
      { value: total - drop, misconception: 'missed-one' },
    ];
  }
  const step = dataChoiceStep(rng, prompt, answer, candidates);
  return dataSceneItem(
    'table-sums',
    tier,
    ref(twoWeekStory(group)),
    [step],
    tableScene(headers, rows, [...WEEKS]),
    [answer],
  );
};

export const tableGenerators: Readonly<Record<string, DataGenerator>> = Object.freeze({
  'tally-count': tallyCount,
  'table-read': tableRead,
  'table-max-min': tableMaxMin,
  'table-sums': tableSums,
  'table-fill-missing': tableFillMissing,
});
