// KNTT B7/B8/B43/B58: length of a polyline (đường gấp khúc) = the sum of its sides. Sides
// are 2–15 cm (12–48 mm in the cm + mm form), drawn to scale (point-path-templates), so the
// picture always agrees with the numbers. Every scene is checked by the layout before use.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { GeoGenerator } from './geo-scene-types';
import { geoItem, qtyChoiceStep } from './geometry-distractors';
import { pickPolylineForm } from './point-path-forms';
import { compareTwo, mixedUnits } from './polyline-mixed-compare-generators';
import {
  cmLengths,
  fitScene,
  POLYLINE_ID as ID,
  LETTER_SETS,
  labelsOf,
  onePath,
  partialSums,
  pathScene,
  sum,
} from './polyline-scene-builders';

const sideName = (letters: readonly string[], i: number) => `${letters[i]}${letters[i + 1]}`;

const lenStep = (rng: Rng, name: string, total: number, lengths: readonly number[]) =>
  qtyChoiceStep(rng, ref('askPolyLen', { name }), total, 'cm', [
    { value: total - (lengths.at(-1) ?? 0), misconception: 'one-side-missed' },
    { value: total - (lengths[0] ?? 0), misconception: 'one-side-missed' },
  ]);

export const geoPolylineLength: GeoGenerator = (rng, tier) => {
  const form = pickPolylineForm(rng, tier);
  const letters = pick(rng, LETTER_SETS);
  if (form === 'mixed-units') return mixedUnits(rng, tier, letters);
  if (form === 'compare-two') return compareTwo(rng, tier);
  const count = form === 'text-sum' ? randInt(rng, 2, 4) : randInt(rng, 3, 4);
  const n = randInt(rng, 3, 5);
  const a = randInt(rng, 2, n === 5 ? 6 : 8);
  const {
    d,
    lengths,
    scene: s,
  } = fitScene(() => {
    const lengths = form === 'equal-sides' ? Array(n).fill(a) : cmLengths(rng, count);
    const d = onePath(rng, lengths, letters);
    const labels = form === 'scene-sum' && d ? labelsOf(d, lengths, []) : [];
    return d ? { d, lengths, scene: pathScene([d], labels) } : null;
  });
  const name = d.letters.join('');
  const total = sum(lengths);
  const work = partialSums(lengths);
  if (form === 'equal-sides') {
    const step = qtyChoiceStep(rng, ref('askPolyLen', { name }), total, 'cm', [
      { value: a + n, misconception: 'add-instead-of-times' },
      { value: a, misconception: 'one-step-only' },
      { value: total - a, misconception: 'one-side-missed' },
    ]);
    return geoItem(ID, tier, ref('polyEqual', { name, n, a }), [step], s, 'cm', [total]);
  }
  if (form === 'scene-sum') {
    const steps = [lenStep(rng, name, total, lengths)];
    return geoItem(ID, tier, ref('polyScene', { name }), steps, s, 'cm', work);
  }
  const params: Record<string, string | number> = { name };
  for (const [i, len] of lengths.entries()) {
    params[`s${i + 1}`] = sideName(d.letters, i);
    params['abcd'[i] as string] = len;
  }
  const step = numberStep(ref('askPolyLen', { name }), total);
  return geoItem(ID, tier, ref(`polyText${lengths.length}`, params), [step], s, 'cm', work);
};
