// The two T3 polyline forms (Math plan Phase 10): a polyline with cm and mm sides (answer in
// mm, ≤ 100) and comparing two polylines (one time in four they are equally long).
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoItem } from './geo-scene-types';
import { geoItem, qtyChoiceStep } from './geometry-distractors';
import {
  cmLengths,
  type Drawn,
  fitScene,
  LETTER_SETS,
  labelsOf,
  onePath,
  POLYLINE_ID,
  partialSums,
  pathScene,
  sum,
} from './polyline-scene-builders';

/** A mm side that is not a whole number of cm (12–48 mm). */
function pickMm(rng: Rng): number {
  for (;;) {
    const v = randInt(rng, 12, 48);
    if (v % 10 !== 0) return v;
  }
}

/** Three sides, cm and mm mixed (drawn in mm); the answer is in mm. */
export function mixedUnits(rng: Rng, tier: SkillTier, letters: readonly string[]): GeoItem {
  const {
    d,
    values,
    mm,
    scene: s,
  } = fitScene(() => {
    const units = shuffle(rng, ['cm', 'mm', pick(rng, ['cm', 'mm'] as const)] as const);
    const values = units.map((u) => (u === 'cm' ? randInt(rng, 2, 5) : pickMm(rng)));
    const mm = values.map((v, i) => (units[i] === 'cm' ? v * 10 : v));
    if (sum(mm) > 100) return null;
    const d = onePath(rng, mm, letters);
    return d ? { d, values, mm, scene: pathScene([d], labelsOf(d, values, units)) } : null;
  });
  const name = d.letters.join('');
  const total = sum(mm);
  const step = qtyChoiceStep(rng, ref('askPolyLenMm', { name }), total, 'mm', [
    { value: sum(values), misconception: 'ignore-unit' },
    { value: total - (mm[0] ?? 0), misconception: 'one-side-missed' },
  ]);
  return geoItem(POLYLINE_ID, tier, ref('polyMixed', { name }), [step], s, 'mm', partialSums(mm));
}

const option = (id: string, label: ChoiceOption['label'], correct: boolean): ChoiceOption =>
  correct
    ? { id, label, correct: true }
    : { id, label, correct: false, misconception: 'one-side-missed' };

/** Two polylines (ABC… above MNP…), sides 2–9 cm. */
export function compareTwo(rng: Rng, tier: SkillTier): GeoItem {
  const same = rng() < 0.25;
  const {
    totals,
    names,
    scene: s,
  } = fitScene(() => {
    const l1 = cmLengths(rng, randInt(rng, 2, 3), 4);
    const l2 = cmLengths(rng, randInt(rng, 2, 3), 4);
    if ((sum(l1) === sum(l2)) !== same) return null;
    const p1 = onePath(rng, l1, LETTER_SETS[0]);
    const p2 = onePath(rng, l2, LETTER_SETS[1]);
    if (!p1 || !p2) return null;
    const h1 = Math.max(...p1.vs.map((v) => v[1]));
    const w1 = Math.max(...p1.vs.map((v) => v[0]));
    const w2 = Math.max(...p2.vs.map((v) => v[0]));
    const dy = h1 + Math.ceil(Math.max(...l1, ...l2) / 2) + 1;
    const dx = Math.round((w1 - w2) / 2);
    const moved: Drawn = { letters: p2.letters, vs: p2.vs.map(([x, y]) => [x + dx, y + dy]) };
    const labels = [...labelsOf(p1, l1, []), ...labelsOf(moved, l2, [])];
    const names = [p1.letters.join(''), p2.letters.join('')] as const;
    return { totals: [sum(l1), sum(l2)], names, scene: pathScene([p1, moved], labels) };
  });
  const [t1, t2] = totals as [number, number];
  const options: ChoiceOption[] = [
    option('o0', ref('pathName', { s: names[0] }), t1 > t2),
    option('o1', ref('pathName', { s: names[1] }), t2 > t1),
    same
      ? { id: 'o2', label: ref('polySame'), correct: true }
      : { id: 'o2', label: ref('polySame'), correct: false, misconception: 'near-miss' },
  ];
  const step: ReasoningStep = {
    kind: 'choice',
    prompt: ref('askPolyLonger'),
    options: shuffle(rng, options),
  };
  const story = ref('polyCompare', { p: names[0], q: names[1] });
  return geoItem(POLYLINE_ID, tier, story, [step], s, 'cm', [t1, t2]);
}
