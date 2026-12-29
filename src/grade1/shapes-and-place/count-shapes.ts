// "Có mấy hình vuông?": a picture built of flat shapes, and the child counts one kind of them by
// touching every piece. Some pieces come and go, so the same picture asks a new question; the
// kind asked for is never a lone piece, and never the rectangle where a square stands, because a
// square counted as a rectangle would make two answers right. The answer is always chosen among
// three numbers, so the pieces keep their room for a finger at every tier. At the upper tiers
// the number is chosen first, 3, 4 and 5 evenly and 6 now and then, and only then a picture
// that holds that many; the last tier's pictures hold nine or ten pieces.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import { FLAT_SHAPE_KINDS, type FlatShapeKind } from './flat-shape-forms';
import { shapeParam } from './shape-names';
import { SHAPE_PICTURES, type ShapePicture, type ShapePiece } from './shape-pictures';

/** The pieces of a picture that are in it this time, by their places in its list. */
export const piecesPresent = (
  picture: ShapePicture,
  places: readonly number[],
): readonly ShapePiece[] =>
  places.map((place) => picture.pieces[place]).filter((one) => one !== undefined);

export const countOfKind = (
  picture: ShapePicture,
  kind: FlatShapeKind,
  places?: readonly number[],
): number =>
  (places ? piecesPresent(picture, places) : picture.pieces).filter((one) => one.shape === kind)
    .length;

interface Asked {
  readonly picture: ShapePicture;
  /** The places of the pieces that are in the picture this time. */
  readonly places: readonly number[];
  readonly asked: FlatShapeKind;
  readonly count: number;
}

/** Every way a picture can be asked at a tier: which pieces stand in it, and for which kind. */
function waysToAsk(picture: ShapePicture, tier: SkillTier): readonly Asked[] {
  const [least, most] = tier === 1 ? [2, 4] : [3, 6];
  const [fewest, mostPieces] = tier === 3 ? [9, 10] : [7, 10];
  const coming = picture.pieces.flatMap((one, place) => (one.optional ? [place] : []));
  const always = picture.pieces.flatMap((one, place) => (one.optional ? [] : [place]));
  const ways: Asked[] = [];
  for (let mask = 0; mask < 2 ** coming.length; mask++) {
    const places = [...always, ...coming.filter((_place, i) => mask & (1 << i))].sort(
      (a, b) => a - b,
    );
    if (places.length < fewest || places.length > mostPieces) continue;
    for (const asked of FLAT_SHAPE_KINDS) {
      const count = countOfKind(picture, asked, places);
      if (count < least || count > most) continue;
      if (asked === 'rectangle' && countOfKind(picture, 'square', places) > 0) continue;
      ways.push({ picture, places, asked, count });
    }
  }
  return ways;
}

/**
 * Three numbers to choose among. The answer is not always the middle one, and where rectangles
 * stand beside the squares asked for, one wrong number is the count with the rectangles counted
 * in, the slip a child makes.
 */
function optionsOf(rng: Rng, { asked, count, picture, places }: Asked): ChoiceOption[] {
  const rectangles = asked === 'square' ? countOfKind(picture, 'rectangle', places) : 0;
  const roll = rng();
  let offered: number[];
  if (roll < 0.35) offered = [count - 1, count, count + Math.max(1, rectangles)];
  else if (roll < 0.65)
    offered =
      rectangles > 2 ? [count, count + 1, count + rectangles] : [count, count + 1, count + 2];
  else offered = count >= 3 ? [count - 2, count - 1, count] : [count, count + 2, count + 3];
  return shuffle(
    rng,
    offered.map((n) => ({
      id: String(n),
      label: { key: 'n', params: { n } },
      correct: n === count,
    })),
  );
}

const ASKABLE = new Map<SkillTier, readonly (readonly Asked[])[]>();
/** The table of a tier never changes, and a run draws from it hundreds of times. */
function askableAt(tier: SkillTier): readonly (readonly Asked[])[] {
  const known = ASKABLE.get(tier);
  if (known) return known;
  const askable = SHAPE_PICTURES.map((picture) => waysToAsk(picture, tier)).filter(
    (ways) => ways.length > 0,
  );
  ASKABLE.set(tier, askable);
  return askable;
}

export const countShapes: Grade1Generator = (rng, tier) => {
  const askable = askableAt(tier);
  let way: Asked;
  if (tier === 1) {
    way = pick(rng, pick(rng, askable));
  } else {
    // The number first, so 3 does not crowd out 5 merely because more pictures hold three.
    const target = pick(rng, [3, 3, 3, 4, 4, 4, 5, 5, 5, 6] as const);
    const holding = askable
      .map((ways) => ways.filter((one) => one.count === target))
      .filter((ways) => ways.length > 0);
    way = holding.length > 0 ? pick(rng, pick(rng, holding)) : pick(rng, pick(rng, askable));
  }
  const shape = shapeParam(way.asked);
  const hints: Grade1StepHints = [
    { key: 'lookTouchPieces', params: { shape } },
    { key: 'planOnlyAsked', params: { shape } },
  ];
  return {
    skillId: 'g1-count-shapes',
    tier,
    story: { key: 'howManyShapes', params: { shape } },
    steps: [{ kind: 'choice' as const, prompt: NO_PROMPT, options: optionsOf(rng, way) }],
    work: [],
    scene: {
      kind: 'g1-shape-picture' as const,
      picture: way.picture.id,
      asked: way.asked,
      pieces: way.places,
      // Colour and mirroring only: the same pieces in other colours are the same question.
      seed: Math.floor(rng() * 1_000_000),
    },
    hints: [hints],
    asks: [way.asked, String(way.count)],
    numbers: `${way.picture.id}:${way.asked}:${way.places.join('')}`,
  };
};
