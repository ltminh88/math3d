// Filtering expressions by a threshold: four expressions, choose every one
// whose value passes the threshold. The threshold is a round number strictly
// between the second and third smallest values, so exactly two pass and the
// threshold never equals a value the child works out.
import { type Rng, randInt } from '../learning/seeded-rng';
import { bracketExpr, product } from './expression-generators';
import { reasoningItem, ref } from './reasoning-distractors';
import type { ChoiceOption, ReasoningGenerator } from './reasoning-types';

interface Candidate {
  text: string;
  value: number;
}

/** One expression mixing + or − with × or :, value within 0..100. */
function orderCandidate(rng: Rng): Candidate {
  const form = randInt(rng, 0, 5);
  if (form <= 2) {
    const [b, c] = product(rng, 90);
    const bc = b * c;
    if (form === 0) {
      const a = randInt(rng, 1, 100 - bc);
      return { text: `${a} + ${b} × ${c}`, value: a + bc };
    }
    if (form === 1) {
      const a = randInt(rng, bc, 100);
      return { text: `${a} − ${b} × ${c}`, value: a - bc };
    }
    const a = randInt(rng, 1, bc);
    return { text: `${b} × ${c} − ${a}`, value: bc - a };
  }
  const c = randInt(rng, 2, 9);
  const q = randInt(rng, 2, 9);
  const b = q * c;
  if (form === 3) {
    const a = randInt(rng, 1, 100 - q);
    return { text: `${a} + ${b} : ${c}`, value: a + q };
  }
  if (form === 4) {
    const a = randInt(rng, q, 100);
    return { text: `${a} − ${b} : ${c}`, value: a - q };
  }
  const a = randInt(rng, 1, 100 - q);
  return { text: `${b} : ${c} + ${a}`, value: q + a };
}

const FALLBACK: Record<'order' | 'brackets', Candidate[]> = {
  order: [
    { text: '4 + 2 × 3', value: 10 },
    { text: '2 + 3 × 6', value: 20 },
    { text: '45 − 2 × 5', value: 35 },
    { text: '2 + 6 × 8', value: 50 },
  ],
  brackets: [
    { text: '(2 + 3) × 2', value: 10 },
    { text: '(3 + 2) × 4', value: 20 },
    { text: '(4 + 3) × 5', value: 35 },
    { text: '(5 + 5) × 5', value: 50 },
  ],
};

/** A round threshold (a ten, else a five) strictly between the 2nd and 3rd
 *  smallest of four values, or undefined when none fits. */
function roundThreshold(cs: readonly Candidate[]): number | undefined {
  const v = cs.map((c) => c.value).sort((a, b) => a - b);
  const lo = v[1] as number;
  const hi = v[2] as number;
  for (const u of [10, 5]) {
    const x = Math.floor((hi - 1) / u) * u;
    if (x > lo) return x;
  }
  return undefined;
}

function drawFour(rng: Rng, kind: 'order' | 'brackets'): Candidate[] {
  const out: Candidate[] = [];
  for (let t = 0; t < 200 && out.length < 4; t++) {
    const c =
      kind === 'order'
        ? orderCandidate(rng)
        : (() => {
            const e = bracketExpr(rng, 2);
            return { text: e.text, value: e.value };
          })();
    if (!out.some((o) => o.value === c.value)) out.push(c);
  }
  return out.length === 4 ? out : [...FALLBACK[kind]];
}

const filterForm =
  (skillId: string, kind: 'order' | 'brackets'): ReasoningGenerator =>
  (rng, tier) => {
    let cs = drawFour(rng, kind);
    for (let t = 0; t < 50 && roundThreshold(cs) === undefined; t++) cs = drawFour(rng, kind);
    if (roundThreshold(cs) === undefined) cs = [...FALLBACK[kind]];
    const x = roundThreshold(cs) as number;
    const greater = rng() < 0.5;
    const options: ChoiceOption[] = cs.map((c) => {
      const correct = greater ? c.value > x : c.value < x;
      return {
        id: c.text,
        label: ref('exprFilterExpr', { expr: c.text }),
        correct,
        ...(correct ? {} : { misconception: 'near-miss' as const }),
      };
    });
    const [e1, e2, e3, e4] = cs.map((c) => c.text);
    return reasoningItem(
      skillId,
      tier,
      ref('exprFilterStory', {
        expr1: e1 ?? '',
        expr2: e2 ?? '',
        expr3: e3 ?? '',
        expr4: e4 ?? '',
      }),
      [
        {
          kind: 'multi',
          prompt: ref(greater ? 'exprFilterGreater' : 'exprFilterSmaller', { x }),
          options,
        },
      ],
      cs.map((c) => c.value),
    );
  };

export const exprFilterOrder: ReasoningGenerator = filterForm('expr-order', 'order');
export const exprFilterBrackets: ReasoningGenerator = filterForm('expr-brackets', 'brackets');
