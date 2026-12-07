// Second situations for the perimeter skills (question-variety M3), dialog only:
// the workshop keeps drawing the legacy items (its digests are pinned). Unlike
// the other M3 story swaps, these two forms draw their own numbers: a photo
// frame is tens of centimetres (R333) and a card's sides are 5–20 cm, so the
// legacy ranges (a rectangle 3 × 1 cm, a polygon side of 2 cm) would not be
// real objects. The steps, prompts, distractors and scenes mirror the legacy
// forms exactly.
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { pickLengthForm } from './length-forms';
import { measPerimeterPolygon, measPerimeterRect, rectScene } from './perimeter-generators';

type StoryForm = 'legacy' | 'story';

const HALF: readonly FormOption<StoryForm>[] = [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier: 1 },
];

const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);

/** A card's sides: 5–20 cm (a greeting card is ~10–15 cm), opposite sides
 * equal — a greeting card is a rectangle, not a skewed quadrilateral
 * (R350 nit). Side-polygons are drawn from a fixed outline, so the equal
 * labels are what make it a rectangle. */
const CARD_MIN = 5;
const CARD_MAX = 20;

function cardSides(rng: Rng): number[] {
  const a = randInt(rng, CARD_MIN, CARD_MAX);
  const b = randInt(rng, CARD_MIN, CARD_MAX);
  return [a, b, a, b];
}

const perimCardForm = (rng: Rng, tier: SkillTier): GeoItem => {
  const sides = cardSides(rng);
  const p = sum(sides);
  if (tier === 3) {
    // Give the perimeter and one side, ask for the other side (b = P/2 − a).
    // The old form hid one side, but its opposite side showed the same
    // length, so the answer was readable off the figure (R351 nit 2). Both
    // b sides are hidden now, and a ≠ b, or the answer would equal the shown
    // side. Work mirrors rectFrameBack: half-perimeter, then the other side.
    let card = sides;
    while (card[0] === card[1]) card = cardSides(rng);
    const [a, b] = [card[0] as number, card[1] as number];
    const p3 = sum(card);
    const s = scene({ kind: 'side-polygon', sides: card, hidden: [1, 3] });
    const step = numberStep(ref('askMissing'), b);
    return geoItem(
      'meas-perimeter-polygon',
      tier,
      ref('perimCardMissing', { p: p3, a }),
      [step],
      s,
      'cm',
      [p3 / 2, b],
    );
  }
  const prompt = ref('askPerim');
  const step =
    tier === 1
      ? numberStep(prompt, p)
      : qtyChoiceStep(rng, prompt, p, 'cm', [
          { value: p - pick(rng, sides), misconception: 'one-side-missed' },
          { value: p + pick(rng, sides), misconception: 'wrong-step' },
        ]);
  const s = scene({ kind: 'side-polygon', sides, hidden: [] });
  return geoItem('meas-perimeter-polygon', tier, ref('perimCard'), [step], s, 'cm', [p]);
};

export const measPerimeterPolygonForms: GeoGenerator = (rng, tier) => {
  if (pickForm(rng, tier, HALF) === 'legacy') return measPerimeterPolygon(rng, tier);
  return perimCardForm(rng, tier);
};

/** A photo frame: 10–20 cm long, 5 cm or wider (a frame is tens of
 * centimetres, and never a thin strip). */
function frameSides(rng: Rng): [number, number] {
  const a = randInt(rng, 10, 20);
  return [a, randInt(rng, 5, a - 1)];
}

/** Mixed-units frame: the long side 1–2 dm (10–20 cm), the short side 5–9 cm. */
function rectFrameMixedForm(rng: Rng, tier: SkillTier): GeoItem {
  const a = randInt(rng, 1, 2);
  const b = randInt(rng, 5, 9);
  const widthCm = 10 * a;
  const p = 2 * (widthCm + b);
  const steps = [numberStep(ref('askDmToCm'), widthCm), numberStep(ref('askPerimRect'), p)];
  const s = rectScene(widthCm, b, 'cm', { showWidth: false, showHeight: false });
  return geoItem('meas-perimeter-rect', tier, ref('rectFrameMixed', { a, b }), steps, s, 'cm', [
    widthCm,
    p,
  ]);
}

const rectFrameForm = (rng: Rng, tier: SkillTier): GeoItem => {
  if (pickLengthForm(rng, tier, 'meas-perimeter-rect') === 'mixed-units')
    return rectFrameMixedForm(rng, tier);
  const [a, b] = frameSides(rng);
  const half = a + b;
  const p = 2 * half;
  if (tier === 3) {
    const steps = [
      numberStep(ref('askHalfPerim'), half),
      qtyChoiceStep(rng, ref('askWidth'), b, 'cm', [
        { value: half, misconception: 'one-step-only' },
        { value: p - a, misconception: 'half-perimeter' },
        { value: p / 4, misconception: 'square-times-two' },
      ]),
    ];
    const s = rectScene(a, b, 'cm', { showHeight: false });
    return geoItem('meas-perimeter-rect', tier, ref('rectFrameBack', { p, a }), steps, s, 'cm', [
      half,
      b,
    ]);
  }
  const ask = ref('askPerimRect');
  const steps =
    tier === 1
      ? [numberStep(ref('askHalfPerim'), half), numberStep(ask, p)]
      : [
          qtyChoiceStep(rng, ask, p, 'cm', [
            { value: half, misconception: 'half-perimeter' },
            { value: a * b, misconception: 'area-not-perimeter' },
            { value: a + b + a, misconception: 'one-side-missed' },
          ]),
        ];
  return geoItem(
    'meas-perimeter-rect',
    tier,
    ref('rectFrame', { a, b }),
    steps,
    rectScene(a, b, 'cm'),
    'cm',
    [half, p],
  );
};

export const measPerimeterRectForms: GeoGenerator = (rng, tier) => {
  if (pickForm(rng, tier, HALF) === 'legacy') return measPerimeterRect(rng, tier);
  return rectFrameForm(rng, tier);
};
