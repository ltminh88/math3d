// Real objects for the length story situations (question-variety M4): each
// object has its true length range in millimetres, the units a teacher would
// really state its length in, and whether a child can own one ("Bạn Mai có
// một sợi ruy băng…" yes; "…có một sân trường…" no). A story only names an
// object when the drawn length falls inside its range in a natural unit, so a
// "15 dm pencil" or a "3 mm schoolyard" is never written. `wide` objects
// (thread, rope, strips…) fit almost any length, so they weigh WIDE_WEIGHT
// against NARROW_WEIGHT for the rest: they fill gaps without crowding out.
import type { Rng } from '../learning/seeded-rng';
import type { LengthUnit } from './length-units';

export interface LengthObject {
  readonly item: string;
  readonly loMm: number;
  readonly hiMm: number;
  readonly units: readonly LengthUnit[];
  readonly own: boolean;
  readonly wide: boolean;
}

const WIDE_WEIGHT = 1;
const NARROW_WEIGHT = 4;

const o = (
  item: string,
  loMm: number,
  hiMm: number,
  units: readonly LengthUnit[],
  own: boolean,
  wide = false,
): LengthObject => ({ item, loMm, hiMm, units, own, wide });

export const LENGTH_OBJECTS: readonly LengthObject[] = [
  o('i:sesame', 2, 3, ['mm'], false),
  o('i:ant', 2, 5, ['mm'], false),
  o('i:rice', 5, 7, ['mm'], false),
  o('i:button', 10, 25, ['mm', 'cm'], true),
  o('i:coin', 20, 30, ['mm', 'cm'], true),
  o('i:stamp', 20, 40, ['mm', 'cm'], true),
  o('i:paperclip', 25, 50, ['mm', 'cm'], true),
  o('i:eraser', 30, 60, ['mm', 'cm'], true),
  o('i:key', 50, 70, ['mm', 'cm'], true),
  o('i:chalk', 60, 90, ['mm', 'cm'], true),
  o('i:crayon', 80, 110, ['mm', 'cm'], true),
  o('i:handspan', 100, 150, ['cm', 'dm'], false),
  o('i:pencil', 120, 180, ['mm', 'cm'], true),
  o('i:toothbrush', 150, 190, ['mm', 'cm'], true),
  o('i:ruler', 150, 300, ['mm', 'cm', 'dm'], true),
  o('i:thread', 100, 1000, ['mm', 'cm', 'dm', 'm'], true, true),
  o('i:paperStrip', 100, 1000, ['mm', 'cm', 'dm'], true, true),
  o('i:woodStick', 100, 1000, ['mm', 'cm', 'dm', 'm'], true, true),
  o('i:towel', 300, 500, ['cm', 'dm'], true),
  o('i:umbrella', 600, 900, ['cm', 'dm'], true),
  o('i:scarf', 800, 1200, ['cm', 'dm'], true),
  o('i:yarn', 100, 3000, ['cm', 'dm', 'm'], true, true),
  o('i:notebook', 200, 250, ['mm', 'cm', 'dm'], true),
  o('i:book', 200, 300, ['mm', 'cm', 'dm'], true),
  o('i:schoolbagLen', 300, 450, ['cm', 'dm'], true),
  o('i:pillow', 400, 600, ['cm', 'dm'], true),
  o('i:ribbon', 300, 1000, ['cm', 'dm', 'm'], true, true),
  o('i:metreStick', 1000, 1000, ['mm', 'cm', 'dm', 'm'], false, true),
  o('i:desk', 1000, 1500, ['cm', 'dm', 'm'], true),
  o('i:bed', 1800, 2000, ['cm', 'dm', 'm'], true),
  o('i:curtain', 1500, 3000, ['cm', 'dm', 'm'], false),
  o('i:carpet', 1000, 3000, ['cm', 'dm', 'm'], false),
  o('i:cloth', 1000, 5000, ['dm', 'm'], true),
  o('i:rope', 1000, 10000, ['cm', 'dm', 'm'], true, true),
  o('i:jumpRope', 2000, 3000, ['cm', 'dm', 'm'], true),
  o('i:blackboard', 2000, 4000, ['cm', 'dm', 'm'], false),
  o('i:clothesline', 3000, 8000, ['cm', 'dm', 'm'], false),
  o('i:wall', 4000, 10000, ['dm', 'm'], false),
  o('i:hose', 3000, 15000, ['m'], false),
  o('i:classroom', 6000, 10000, ['m'], false),
  o('i:corridor', 20000, 60000, ['m'], false),
  o('i:swimPool', 25000, 50000, ['m'], false),
  o('i:schoolyard', 30000, 100000, ['m'], false),
];

export interface FitQuery {
  /** Every length (in mm) the one object must really have. */
  readonly mms: readonly number[];
  /** Every unit the story states its length in. */
  readonly units: readonly LengthUnit[];
  readonly ownable?: boolean;
  readonly exclude?: readonly string[];
}

/** True when the object really has every length, each unit is a natural one for it. */
export function objectFits(obj: LengthObject, q: FitQuery): boolean {
  return (
    q.mms.every((mm) => obj.loMm <= mm && mm <= obj.hiMm) &&
    q.units.every((u) => obj.units.includes(u)) &&
    (!q.ownable || obj.own) &&
    !(q.exclude ?? []).includes(obj.item)
  );
}

/** One fitting object's key (one weighted rng draw), or null when none fits
 * (the caller keeps the plain wording). */
export function pickFittingObject(rng: Rng, q: FitQuery): string | null {
  const fits = LENGTH_OBJECTS.filter((obj) => objectFits(obj, q));
  if (fits.length === 0) return null;
  const weight = (obj: LengthObject) => (obj.wide ? WIDE_WEIGHT : NARROW_WEIGHT);
  let roll = rng() * fits.reduce((sum, obj) => sum + weight(obj), 0);
  for (const obj of fits) {
    roll -= weight(obj);
    if (roll < 0) return obj.item;
  }
  return (fits[fits.length - 1] as LengthObject).item;
}

/** The `i:` key of a unit's spoken name ("đề-xi-mét"), rendered through item_uw_*. */
export const unitWord = (unit: LengthUnit): string => `i:uw_${unit}`;
