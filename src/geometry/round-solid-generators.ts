// Round solids (Math plan Phase 11, KNTT T1 B7 / B43 review): four solids A–D, one of each
// kind, and the child names the cylinder, the sphere, the cube or the box. Tier 3 shows one
// or two of the asked round solid among the others and asks for all of them. Cube and box
// keep their edge labels (a cube is told from a box by its edges); round solids show none.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoGenerator, SolidKind } from './geo-scene-types';
import { geoItem, LETTERS, letterOptions, scene } from './geometry-distractors';
import { SOLID_EDGE_MAX } from './geometry-ranges';

const KINDS: readonly SolidKind[] = ['cube', 'box', 'cylinder', 'sphere'];

function dimsOf(rng: Rng, kind: SolidKind): number[] {
  if (kind === 'cube') {
    const a = randInt(rng, 2, SOLID_EDGE_MAX);
    return [a, a, a];
  }
  if (kind === 'box') return shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  if (kind === 'cylinder') return [randInt(rng, 2, 8), randInt(rng, 2, SOLID_EDGE_MAX)];
  return [randInt(rng, 2, SOLID_EDGE_MAX)];
}

/** Tier 3: `count` of the asked kind plus distinct other kinds, four in all, shuffled. */
function kindsFor(rng: Rng, target: SolidKind, count: number): SolidKind[] {
  const others = shuffle(
    rng,
    KINDS.filter((k) => k !== target),
  ).slice(0, 4 - count);
  return shuffle(rng, [...Array.from({ length: count }, () => target), ...others]);
}

export const roundSolidsForm: GeoGenerator = (rng, tier) => {
  const many = tier === 3;
  const target = many ? pick(rng, ['cylinder', 'sphere'] as const) : pick(rng, KINDS);
  const kinds = many ? kindsFor(rng, target, randInt(rng, 1, 2)) : shuffle(rng, KINDS);
  const solids = kinds.map((solid, i) => ({
    label: LETTERS[i] as string,
    dims: dimsOf(rng, solid),
    solid,
  }));
  const options = letterOptions(
    kinds.map((k) => ({ correct: k === target, misconception: 'wrong-shape' as const })),
  );
  const step: ReasoningStep = many
    ? { kind: 'multi', prompt: ref(`pickAllSolid_${target}`), options }
    : { kind: 'choice', prompt: ref(`pickSolid_${target}`), options };
  const s = scene({ kind: 'solids', solids });
  return geoItem('geo-solid-identify', tier, ref('roundSolids'), [step], s, null);
};
