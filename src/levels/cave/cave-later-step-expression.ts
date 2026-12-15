// The later step's own calculation for cave rung 3, per story key: from
// the story numbers and the answer already given, never the first
// calculation the child has already done.
import { afterPart } from '../shared/reasoning-round-hints';

/** The part of an expression done first: inside the brackets, else the first × or :. */
export function firstPart(text: string): string | null {
  const bracket = /\(([^()]+)\)/.exec(text);
  if (bracket) return bracket[1] as string;
  return /\d+ [×:] \d+/.exec(text)?.[0] ?? null;
}

type Params = Readonly<Record<string, number | string>>;

/** The later step's own calculation per story key, from the story numbers
 * and the answer already given (`done`, null when the first step chose
 * the expression instead of working it out). Null: the step has no
 * calculation of its own, so rung 3 falls back to the rung-2 rule. */
export const LATER_STEP: Readonly<
  Record<
    string,
    { ask: string | readonly string[]; build: (p: Params, done: number | null) => string | null }
  >
> = {
  // The whole expression with the part already worked out replaced by
  // its value: "44 + 2 × 3" becomes "44 + 6", "(3 + 3) × 3" "6 × 3".
  exprValue: {
    ask: 'askValue',
    build: (p, done) => {
      if (done === null) return null;
      const text = String(p.text);
      const part = firstPart(text);
      return part ? afterPart(text, part, done) : null;
    },
  },
  exprStoryEat: {
    ask: 'askLeftOver',
    build: (p, done) => (done !== null ? `${done} − ${p.e}` : `${p.n} × ${p.p} − ${p.e}`),
  },
  exprStoryBox: {
    ask: 'askLeftOver',
    build: (p, done) => (done !== null ? `${done} − ${p.e}` : `${p.n} × ${p.p} − ${p.e}`),
  },
  exprStoryShare: { ask: 'askEach', build: (p) => `(${p.a} + ${p.b}) : ${p.n}` },
  exprStoryShareFriends: { ask: 'askEachFriend', build: (p) => `(${p.a} + ${p.b}) : ${p.n}` },
  // The amount taken × how many times, as everywhere else in the game:
  // the diameter taken count times, the half-perimeter taken twice.
  circleRow: {
    ask: 'askRow',
    build: (p, done) => (done !== null ? `${done} × ${p.count}` : null),
  },
  // Asking which unit the answer uses has no calculation of its own.
  rectArea: { ask: 'pickUnit', build: () => null },
  rectPerim: { ask: 'askPerimRect', build: (_p, done) => (done !== null ? `${done} × 2` : null) },
  rectPerimBack: {
    ask: 'askWidth',
    build: (p, done) => (done !== null ? `${done} − ${p.a}` : null),
  },
  fenceGate: { ask: 'askFence', build: (p, done) => (done !== null ? `${done} − ${p.g}` : null) },
  // The remainder is always above zero, so needing one more car is the
  // full cars already worked out plus one; the leftover is what the
  // full boxes do not take (the amount in each box × how many boxes).
  divRemCeil: { ask: 'askNeed', build: (_p, done) => (done !== null ? `${done} + 1` : null) },
  divRemCeilCamp: { ask: 'askNeed', build: (_p, done) => (done !== null ? `${done} + 1` : null) },
  divRemCeilCinema: {
    ask: 'askNeed',
    build: (_p, done) => (done !== null ? `${done} + 1` : null),
  },
  divRemFloor: {
    ask: ['askLeft', 'askLeftCheck'],
    build: (p, done) => (done !== null ? `${p.total} − ${p.per} × ${done}` : null),
  },
  divRemFloorGroups: {
    ask: ['askLeft', 'askLeftCheck'],
    build: (p, done) => (done !== null ? `${p.total} − ${p.per} × ${done}` : null),
  },
  divRemFloorRope: {
    ask: ['askLeftMetres', 'askLeftCheckMetres'],
    build: (p, done) => (done !== null ? `${p.total} − ${p.per} × ${done}` : null),
  },
};
