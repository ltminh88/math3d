// Large add/sub unknown forms (Math plan Phase 3): find the unknown at
// 10 000 and 100 000, and the missing digit shown in the column layout.
import { pick, randInt } from '../learning/seeded-rng';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { columnsOf } from './add-sub-column-steps';
import { largeColumnPair } from './add-sub-large-column-pair';
import { pickAddPair, pickSubPair } from './add-sub-pair-pickers';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import type { ColumnCalcScene } from './column-calc-scene-types';

type LargeOp = 'add' | 'sub';

/**
 * Find the unknown (T2+): `? + b = c`, `a − ? = c`, `? − b = c`; role
 * picked by rng; answer on the pad. The story reuses the B3 unknown wordings
 * (`unknownEq` / `unknownEqFind` with the bare equation as text) so the
 * wrong-answer explanation parser (wrong-answer-unknown-form.ts) reads it
 * unchanged — no new explanation keys.
 */
export const findUnknownLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    // No operand or result ever equals maxSum (R244 cap, R239 spirit):
    // a + b = 10 000 would be one digit longer than the skill's range.
    const drawPair = (): [number, number] =>
      op === 'add' ? pickAddPair(rng, maxSum, tier) : pickSubPair(rng, maxSum, tier);
    const overCap = (x: number, y: number): boolean =>
      op === 'add' ? x + y >= maxSum : x >= maxSum;
    let [a, b] = drawPair();
    for (let t = 0; t < 50 && overCap(a, b); t++) [a, b] = drawPair();
    const c = op === 'add' ? a + b : a - b;
    // Add has one role (the unknown first addend); sub picks between the
    // unknown subtrahend and the unknown minuend.
    const role = op === 'add' ? 0 : randInt(rng, 0, 1);
    const [text, x] =
      op === 'add'
        ? [`? + ${b} = ${c}`, a]
        : role === 0
          ? [`${a} − ? = ${c}`, b]
          : [`? − ${b} = ${c}`, a];
    return arithmeticItem(
      skillId,
      tier,
      ref(pick(rng, ['unknownEq', 'unknownEqFind'] as const), { text }),
      [numberStep(ref('askUnknown'), x)],
    );
  };

type HiddenRow = 'top' | 'bottom' | 'result';
interface HiddenPos {
  readonly row: HiddenRow;
  readonly col: number;
  readonly digit: number;
}

const MISSING_DIGIT_PROMPTS = [
  'askMissingDigitOnes',
  'askMissingDigitTens',
  'askMissingDigitHundreds',
  'askMissingDigitThousands',
  'askMissingDigitTenThousands',
] as const;

/** A number with '?' at the given columns (0 = units). */
const withHidden = (n: number, cols: readonly number[]): string => {
  const ds = String(n).split('');
  for (const col of cols) {
    const idx = ds.length - 1 - col;
    if (idx >= 0) ds[idx] = '?';
  }
  return ds.join('');
};

/**
 * Missing digit in the column layout (T2+): one hidden digit at T2, one or
 * two at T3, in distinct columns so the place named in each prompt points
 * at exactly one '?'. A hidden digit is never trivially readable: hiding a
 * top digit when the other operand's digit is 0 and nothing carries in
 * would just copy the result digit, and hiding a bottom digit when the top
 * equals the result (no carry in) would just answer 0. The scene never
 * pre-draws carry marks (2A rule), so the regroup never gives it away
 * either. The pair comes from the tier ladder, so T3 always regroups
 * somewhere. One number step per hidden digit, units first.
 */
export const missingDigitColumnLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const { a, b } = largeColumnPair(rng, tier, skillId, maxSum, op);
    const result = op === 'add' ? a + b : a - b;
    const cols = columnsOf(a, b, op === 'add' ? '+' : '−');
    const digitCount = (n: number): number => String(n).length;
    const candidates: HiddenPos[] = [];
    for (const c of cols) {
      // Only columns where the row's number actually has a digit: hiding a
      // leading zero (a column past the operand's length) would show nothing.
      if (c.col < digitCount(a)) candidates.push({ row: 'top', col: c.col, digit: c.topDigit });
      if (c.col < digitCount(b))
        candidates.push({ row: 'bottom', col: c.col, digit: c.bottomDigit });
      if (c.col < digitCount(result))
        candidates.push({ row: 'result', col: c.col, digit: c.digit });
    }
    const trivial = (h: HiddenPos): boolean => {
      const c = cols[h.col];
      if (!c) return true;
      if (h.row === 'top') return c.bottomDigit === 0 && c.carryIn === 0;
      if (h.row === 'bottom') return c.topDigit === c.digit && c.carryIn === 0;
      return false;
    };
    const pool = candidates.filter((h) => !trivial(h));
    const usable = pool.length > 0 ? pool : candidates;
    // Shuffle by drawing without replacement: walk the pool in rng order.
    const order = [...usable];
    for (let i = order.length - 1; i > 0; i--) {
      const j = randInt(rng, 0, i);
      const tmp = order[i] as HiddenPos;
      order[i] = order[j] as HiddenPos;
      order[j] = tmp;
    }
    const want = tier === 3 && rng() < 0.5 ? 2 : 1;
    const chosen: HiddenPos[] = [];
    const usedCols = new Set<number>();
    for (const h of order) {
      if (chosen.length >= want) break;
      if (usedCols.has(h.col)) continue;
      usedCols.add(h.col);
      chosen.push(h);
    }
    chosen.sort((x, y) => x.col - y.col);
    const hiddenStr = chosen.map((h) => `${h.row}:${h.col}`).join(',');
    // The result row is given, so fill it: only the hidden digits show '?'
    // (R244: filled: [] drew the whole result row as '????' while the child
    // only has to find one digit). Digits least-significant-first.
    const filled = String(result).split('').reverse().map(Number);
    const scene: ColumnCalcScene = {
      kind: 'column-calc',
      op: op === 'add' ? '+' : '−',
      top: a,
      bottom: b,
      filled,
      carries: [],
      focusCol: chosen[0]?.col ?? 0,
      hidden: chosen.map((h) => ({ row: h.row, col: h.col })),
    };
    return arithmeticItem(
      skillId,
      tier,
      ref('missingDigitColumn', {
        top: withHidden(
          a,
          chosen.filter((h) => h.row === 'top').map((h) => h.col),
        ),
        op: op === 'add' ? '+' : '−',
        bottom: withHidden(
          b,
          chosen.filter((h) => h.row === 'bottom').map((h) => h.col),
        ),
        result: withHidden(
          result,
          chosen.filter((h) => h.row === 'result').map((h) => h.col),
        ),
        a,
        b,
        hidden: hiddenStr,
      }),
      chosen.map((h) => numberStep(ref(MISSING_DIGIT_PROMPTS[h.col] as string), h.digit)),
      [],
      scene,
    );
  };
