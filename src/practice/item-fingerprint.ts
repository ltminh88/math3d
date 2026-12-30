// Item identity (anti-repeat Phase 2): the visible prompt of one generated item
// as a string, and its 32-bit fingerprint. A signature is what a child recognises
// as "the same question": the story (key + params), every step's prompt (key +
// params) and its correct answer, and — for geometry/measurement — the whole scene.
// Wrong options are NOT part of a signature. Moved here from tools/practice/
// pool-counting.ts so the runtime can use it; the meter re-imports it.
import type { GeoItem } from '../geometry/geo-scene-types';
import type { PromptRef, ReasoningItem, ReasoningStep } from '../reasoning/reasoning-types';

const refSig = (ref: PromptRef): string => {
  const params = ref.params
    ? Object.entries(ref.params)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => `${k}=${v}`)
        .join(',')
    : '';
  return `${ref.key}(${params})`;
};

const stepSig = (step: ReasoningStep, viet: boolean): string => {
  if (step.kind === 'number') return `n:${refSig(step.prompt)}=${step.answer}`;
  if (step.kind === 'verdict')
    return `v:${refSig(step.prompt)}|${refSig(step.statement)}=${step.answer}${
      step.fix ? `|fix=${step.fix.answer}` : ''
    }`;
  if (step.kind === 'set-clock') return `c:${refSig(step.prompt)}=${step.h}:${step.m}`;
  if (step.kind === 'order' && step.rows)
    // The three right cards only: where the decoys lie is no part of the question.
    return `o:${refSig(step.prompt)}|${step.answer
      .map((i) => refSig(step.tiles[i] as PromptRef))
      .join('+')}`;
  if (step.kind === 'order' && viet)
    // A Vietnamese sentence dealt again with its cards lying elsewhere is the same
    // question: only the right cards in their right order count, never where the
    // cards or any decoys lie. A maths card question keeps its shuffle, as pinned.
    return `o:${refSig(step.prompt)}|${step.answer
      .map((i) => refSig(step.tiles[i] as PromptRef))
      .join('+')}`;
  if (step.kind === 'order')
    return `o:${refSig(step.prompt)}|${step.tiles.map(refSig).join('+')}=${step.answer.join(',')}`;
  if (step.kind === 'match' && viet)
    // Only the pairs count, not where either side lies.
    return `m:${refSig(step.prompt)}|${step.left
      .map(
        (left, i) =>
          `${refSig(left)}=${refSig((step.right[step.pairs[i] as number] as (typeof step.right)[number]).label)}`,
      )
      .sort()
      .join('+')}`;
  if (step.kind === 'match')
    return `m:${refSig(step.prompt)}|${step.left.map(refSig).join('+')}|${step.right
      .map((o) => refSig(o.label))
      .join('+')}=${step.pairs.join(',')}`;
  const correct = step.options
    .filter((o) => o.correct)
    .map((o) => refSig(o.label))
    .sort();
  return `${step.kind}:${refSig(step.prompt)}|${step.options.length}|${correct.join('+')}`;
};

/** The visible prompt of one generated item, as a string. */
export function itemSignature(item: ReasoningItem): string {
  const viet = item.skillId.startsWith('viet1-');
  const base = `${item.skillId}|t${item.tier}|${refSig(item.story)}|${item.steps
    .map((step) => stepSig(step, viet))
    .join(';')}`;
  const scene = (item as GeoItem).scene;
  if (!scene) return base;
  // Where a picture strews its things is no part of the question: they lie elsewhere next time.
  const drawn = 'seed' in scene ? { ...scene, seed: undefined } : scene;
  return `${base}|${JSON.stringify(drawn)}`;
}

/** FNV-1a 32-bit hash of the item's signature, as an unsigned number. */
export function itemFingerprint(item: ReasoningItem): number {
  const sig = itemSignature(item);
  let hash = 0x811c9dc5;
  for (let i = 0; i < sig.length; i++) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
