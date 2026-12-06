// Real objects for the length story situations (question-variety M4): each
// object has its true length range in millimetres, the units a teacher would
// really state its length in, and whether a child can own one ("Bạn Mai có
// một sợi ruy băng…" yes; "…có một sân trường…" no). A story only names an
// object when the drawn length falls inside its range in a natural unit, so a
// "15 dm pencil" or a "3 mm schoolyard" is never written.
import { pick, type Rng } from '../learning/seeded-rng';
import type { LengthUnit } from './length-units';

export interface LengthObject {
  readonly item: string;
  readonly loMm: number;
  readonly hiMm: number;
  readonly units: readonly LengthUnit[];
  readonly own: boolean;
}

const o = (
  item: string,
  loMm: number,
  hiMm: number,
  units: readonly LengthUnit[],
  own: boolean,
): LengthObject => ({ item, loMm, hiMm, units, own });

export const LENGTH_OBJECTS: readonly LengthObject[] = [
  o('i:sesame', 2, 3, ['mm'], false),
  o('i:ant', 3, 8, ['mm'], false),
  o('i:rice', 5, 7, ['mm'], false),
  o('i:button', 10, 25, ['mm', 'cm'], true),
  o('i:coin', 18, 26, ['mm'], true),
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
  o('i:thread', 100, 1000, ['mm', 'cm', 'dm'], true),
  o('i:towel', 300, 500, ['cm', 'dm'], true),
  o('i:umbrella', 600, 900, ['cm', 'dm'], true),
  o('i:scarf', 800, 1200, ['cm', 'dm'], true),
  o('i:yarn', 100, 3000, ['cm', 'dm', 'm'], true),
  o('i:notebook', 200, 250, ['cm', 'dm'], true),
  o('i:book', 200, 300, ['cm', 'dm'], true),
  o('i:schoolbagLen', 300, 450, ['cm', 'dm'], true),
  o('i:pillow', 400, 600, ['cm', 'dm'], true),
  o('i:ribbon', 300, 1000, ['cm', 'dm', 'm'], true),
  o('i:metreStick', 1000, 1000, ['mm', 'cm', 'dm', 'm'], false),
  o('i:desk', 1000, 1500, ['cm', 'dm', 'm'], true),
  o('i:bed', 1800, 2000, ['cm', 'dm', 'm'], true),
  o('i:curtain', 1500, 3000, ['cm', 'dm', 'm'], false),
  o('i:carpet', 1000, 3000, ['cm', 'dm', 'm'], false),
  o('i:cloth', 1000, 5000, ['dm', 'm'], true),
  o('i:rope', 1000, 10000, ['cm', 'dm', 'm'], true),
  o('i:jumpRope', 2000, 3000, ['cm', 'dm', 'm'], true),
  o('i:blackboard', 2000, 4000, ['dm', 'm'], false),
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

/** One fitting object's key, or null when none fits (the caller keeps the plain wording). */
export function pickFittingObject(rng: Rng, q: FitQuery): string | null {
  const fits = LENGTH_OBJECTS.filter((obj) => objectFits(obj, q));
  return fits.length === 0 ? null : pick(rng, fits).item;
}

/** The `i:` key of a unit's spoken name ("đề-xi-mét"), rendered through item_uw_*. */
export const unitWord = (unit: LengthUnit): string => `i:uw_${unit}`;
