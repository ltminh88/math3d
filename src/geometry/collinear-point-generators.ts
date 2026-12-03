// KNTT B7/B16 (and B8/B22/B79 through their mixes): three points in a straight line (ba điểm
// thẳng hàng). Points sit on an integer grid; "in a line" is an exact cross product of 0, and
// every other triple is bent by at least one grid unit (collinear-point-templates), so the
// picture never shows a near-straight trap. Letters skip F, as Vietnamese textbooks do.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { optionsFrom, ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import {
  allTriples,
  drawCollinearSet,
  isCollinear,
  type Triple,
} from './collinear-point-templates';
import type { GeoGenerator, GeoScene } from './geo-scene-types';
import { geoItem, scene } from './geometry-distractors';
import { pickCollinearForm } from './point-path-forms';
import { layoutPointPath } from './point-path-layout';
import type { Vec } from './point-path-templates';

const ID = 'geo-collinear';
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'G', 'H'] as const;

const pointsScene = (pts: readonly Vec[], letters: readonly string[]): GeoScene =>
  scene({
    kind: 'point-path',
    points: pts.map(([x, y], i) => ({ label: letters[i] as string, x, y })),
    paths: [],
    sideLabels: [],
  });

const laysOut = (pts: readonly Vec[]) => {
  const s = pointsScene(pts, LETTERS);
  return s.kind === 'point-path' && layoutPointPath(s) !== null;
};

interface PointSet {
  readonly pts: readonly Vec[];
  readonly letters: readonly string[];
  readonly straight: readonly Triple[];
  readonly bent: readonly Triple[];
}

function pointSet(rng: Rng, lines: number, total: number): PointSet {
  const pts = drawCollinearSet(rng, lines, total, laysOut);
  const letters = shuffle(rng, LETTERS).slice(0, total);
  const triples = allTriples(total);
  return {
    pts,
    letters,
    straight: triples.filter((t) => isCollinear(pts, t)),
    bent: triples.filter((t) => !isCollinear(pts, t)),
  };
}

/** Letters of a triple in alphabetical order: "A, D, G". */
const tripleParams = (set: PointSet, t: Triple) => {
  const [a, b, c] = t.map((i) => set.letters[i] as string).sort();
  return { a: a as string, b: b as string, c: c as string };
};

const shared = (t: Triple, u: Triple) => t.filter((i) => u.includes(i)).length;

/** Bent triples that share two points with a straight one first (the tempting ones). */
const tempting = (rng: Rng, set: PointSet): Triple[] => {
  const near = set.bent.filter((t) => set.straight.some((s) => shared(s, t) === 2));
  const far = set.bent.filter((t) => !near.includes(t));
  return [...shuffle(rng, near), ...shuffle(rng, far)];
};

export const geoCollinear: GeoGenerator = (rng, tier) => {
  const form = pickCollinearForm(rng, tier);
  if (form === 'pick-line') {
    const set = pointSet(rng, 1, 5);
    const right = set.straight[0] as Triple;
    const figures: ChoiceOption[] = [
      { id: 'o0', label: ref('triple', tripleParams(set, right)), correct: true },
      ...tempting(rng, set)
        .slice(0, 3)
        .map(
          (t, i): ChoiceOption => ({
            id: `o${i + 1}`,
            label: ref('triple', tripleParams(set, t)),
            correct: false,
            misconception: 'near-miss',
          }),
        ),
    ];
    const step: ReasoningStep = {
      kind: 'choice',
      prompt: ref('askColPick'),
      options: shuffle(rng, figures),
    };
    return geoItem(ID, tier, ref('colPickLook'), [step], pointsScene(set.pts, set.letters), null);
  }
  if (form === 'true-false') {
    const lines = pick(rng, [1, 1, 2]);
    const set = pointSet(rng, lines, lines === 2 ? 6 : 5);
    const truth = rng() < 0.5;
    const t = truth ? pick(rng, set.straight) : (tempting(rng, set)[0] as Triple);
    const step: ReasoningStep = {
      kind: 'verdict',
      prompt: ref('isItTrue'),
      statement: ref('stmtCol', tripleParams(set, t)),
      answer: truth,
    };
    return geoItem(ID, tier, ref('colCheckLook'), [step], pointsScene(set.pts, set.letters), null);
  }
  const lines = randInt(rng, 1, 3);
  const set = pointSet(rng, lines, 6);
  const candidates = [1, 2, 3, 4]
    .filter((v) => v !== lines)
    .map((value) => ({ value, misconception: 'missed-count' as const }));
  const options = optionsFrom(rng, lines, candidates, (n) => ref('num', { n }));
  const step: ReasoningStep = { kind: 'choice', prompt: ref('askColCount'), options };
  return geoItem(ID, tier, ref('colCountLook'), [step], pointsScene(set.pts, set.letters), null, [
    lines,
  ]);
};
