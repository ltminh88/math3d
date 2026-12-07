// Table-fact explainers (Math plan Phase 8): one per new misconception. The rule
// explainers read the shape of the item ("n × 0", "1 × n", …) from its story; the
// grid explainers read the hidden cell's row and column numbers from the scene.
// Data only, like wrong-answer-add-sub-bug: the imports from the router are types.
import type { DataTableScene } from '../data/data-scene-types';
import type { Misconception } from '../reasoning/reasoning-types';
import type {
  BugExplainer,
  WrongAnswerContext,
  WrongAnswerExplanation,
} from './wrong-answer-explanation';

const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);

function ruleExplainer(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  const p = ctx.item.story.params;
  const a = num(p?.a);
  const b = num(p?.b);
  if (!ctx.item.story.key.startsWith('zeroOne') || a === undefined || b === undefined) return null;
  if (p?.op === ':')
    return a === 0
      ? { key: 'ruleZeroDivided', params: { n: b } }
      : { key: 'ruleDividedByOne', params: { n: a } };
  if (b === 0) return { key: 'ruleTimesZero', params: { n: a } };
  if (a === 0) return { key: 'ruleZeroTimes', params: { n: b } };
  if (b === 1) return { key: 'ruleTimesOne', params: { n: a } };
  return { key: 'ruleOneTimes', params: { n: b } };
}

const compareFactors: BugExplainer = (ctx) => (ctx.option ? { key: 'tableCompareFactors' } : null);

const sumNotProduct: BugExplainer = (ctx) => {
  const a = num(ctx.option?.label.params?.a);
  const b = num(ctx.option?.label.params?.b);
  const p = num(ctx.item.story.params?.p);
  if (a === undefined || b === undefined || p === undefined) return null;
  return { key: 'factorPairSum', params: { a, b, p } };
};

function hiddenHeaders(ctx: WrongAnswerContext): { r: number; c: number } | null {
  const scene = ctx.item.scene as DataTableScene | undefined;
  const cell = scene?.kind === 'data-table' ? scene.hiddenCell : undefined;
  if (!scene || !cell) return null;
  const r = Number(scene.rowLabels?.[cell.row]?.slice(2));
  const c = Number(scene.headers[cell.col]?.slice(2));
  return Number.isInteger(r) && Number.isInteger(c) ? { r, c } : null;
}

const gridRow: BugExplainer = (ctx) => {
  const h = hiddenHeaders(ctx);
  return h ? { key: 'gridWrongRow', params: { r: h.r } } : null;
};

const gridColumn: BugExplainer = (ctx) => {
  const h = hiddenHeaders(ctx);
  return h ? { key: 'gridWrongColumn', params: { c: h.c } } : null;
};

export const TABLE_FACT_EXPLAINERS: ReadonlyMap<Misconception, BugExplainer> = new Map([
  ['zero-rule', ruleExplainer],
  ['one-rule', ruleExplainer],
  ['compare-factors', compareFactors],
  ['sum-not-product', sumNotProduct],
  ['grid-wrong-row', gridRow],
  ['grid-wrong-column', gridColumn],
]);
