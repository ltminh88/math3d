import { describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { correctLabels, stepValue } from '../geometry/geometry-test-oracles';
import { sweepItem } from '../geometry/geometry-test-sweep';
import { mulberry32 } from '../learning/seeded-rng';
import { skillsOfFamily } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { CM2_ORACLES } from './area-cm2-oracles';
import { OBJECTS } from './length-everyday-objects';
import { MM_PER_UNIT } from './length-units';
import { PACKET_OBJECTS, SHARE_OBJECTS } from './mass-everyday-objects';
import { PICK_WEIGHT_OBJECTS } from './mass-volume-convert-generators';
import {
  ESTIMATE_MASS,
  ESTIMATE_TEMP,
  ESTIMATE_VOLUME,
  type EstimateObject,
} from './mass-volume-everyday-objects';
import { MEASUREMENT_SKILLS, measurementItemForSkill } from './measurement-item-for-skill';
import { PLACE_TEMP } from './measurement-ranges';
import { area, UNIT } from './measurement-test-oracles';

const p = (i: GeoItem, k: string) => Number(i.story.params?.[k]);
const scene = <K extends GeoItem['scene']['kind']>(i: GeoItem, kind: K) => {
  expect(i.scene.kind).toBe(kind);
  return i.scene as Extract<GeoItem['scene'], { kind: K }>;
};
/** Values of the number / quantity steps, in order (the unit-choice step is skipped). */
const values = (i: GeoItem) =>
  i.steps.filter((s) => s.prompt.key !== 'pickUnit').map((s) => stepValue(s));
const last = (i: GeoItem) => values(i).at(-1);
const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);
const correctKey = (i: GeoItem) => {
  const step = i.steps[0];
  if (step?.kind !== 'choice') throw new Error('needs a choice');
  return step.options.find((o) => o.correct)?.label;
};

const cellsOf = (i: GeoItem) => scene(i, 'cells').groups.map((g) => g.cells);

/** R254: a packet's realistic range contains the weight it is drawn with. */
const expectPacket = (item: string, grams: number) => {
  const obj = PACKET_OBJECTS.find((o) => o.item === item);
  expect(obj, `packet object for ${item}`).toBeDefined();
  expect(grams).toBeGreaterThanOrEqual(obj?.lo ?? 0);
  expect(grams).toBeLessThanOrEqual(obj?.hi ?? 0);
};

/** R254: a thermometer reading sits inside its place's own range. */
const expectPlaceReading = (r: { label: string; value: number }) => {
  const range = PLACE_TEMP[r.label];
  expect(range, `place range for ${r.label}`).toBeDefined();
  expect(r.value).toBeGreaterThanOrEqual(range?.[0] ?? 0);
  expect(r.value).toBeLessThanOrEqual(range?.[1] ?? 0);
};

/** R297 (4a): the noun fits its own length — no "stamp 9 cm", no "button
 * 92 mm". The object is a cm object from OBJECTS; the length is in mm. */
const expectObjectFits = (item: string, mm: number): void => {
  const obj = OBJECTS.find((o) => o.item === item);
  expect(obj, `OBJECTS entry for ${item}`).toBeDefined();
  expect(obj?.unit).toBe('cm');
  expect(mm, `${item} is ${mm} mm`).toBeGreaterThanOrEqual((obj?.lo ?? 0) * 10);
  expect(mm, `${item} is ${mm} mm`).toBeLessThanOrEqual((obj?.hi ?? 0) * 10);
};

/** R295 (B1): the object on the ruler is a real object and the drawn length
 * lies inside its true range — no "21 mm pencil", no "87 mm coin". */
const rulerObjectFits = (i: GeoItem): void => {
  const r = scene(i, 'ruler');
  const lenMm = r.toMm - r.fromMm;
  const obj = OBJECTS.find((o) => o.item === i.story.params?.item);
  expect(obj, `OBJECTS entry for ${String(i.story.params?.item)}`).toBeDefined();
  const factor = MM_PER_UNIT[obj?.unit ?? 'cm'];
  expect(lenMm, `${obj?.item} is ${obj?.lo}–${obj?.hi} ${obj?.unit}`).toBeGreaterThanOrEqual(
    (obj?.lo ?? 0) * factor,
  );
  expect(lenMm, `${obj?.item} is ${obj?.lo}–${obj?.hi} ${obj?.unit}`).toBeLessThanOrEqual(
    (obj?.hi ?? 0) * factor,
  );
};

/** Independent answers per story key, from the story params and the scene's raw data. */
const ORACLE: Record<string, (i: GeoItem) => void> = {
  rulerCm: (i) => {
    const r = scene(i, 'ruler');
    expect(r.fromMm).toBe(0);
    expect((last(i) as number) * 10).toBe(r.toMm);
    rulerObjectFits(i);
  },
  rulerMm: (i) => {
    expect(last(i)).toBe(scene(i, 'ruler').toMm - scene(i, 'ruler').fromMm);
    rulerObjectFits(i);
  },
  rulerShift: (i) => {
    expect(scene(i, 'ruler').fromMm).toBeGreaterThan(0);
    // Two number steps now (boost 1B): the cm part, then the mm part.
    const len = scene(i, 'ruler').toMm - scene(i, 'ruler').fromMm;
    expect(values(i)).toEqual([Math.floor(len / 10), len % 10]);
    rulerObjectFits(i);
  },
  // Phase 5 choose-drawing: one ruler, pick its length. T2 reads from 0;
  // T3 starts at a later mark, and the object's end is one of the options.
  rulerChooseDrawing: (i) => {
    const r = scene(i, 'ruler');
    const len = r.toMm - r.fromMm;
    expect(last(i)).toBe(len);
    const step = i.steps[0];
    if (step?.kind !== 'choice') throw new Error('needs a choice');
    const vals = step.options.map((o) => Number(o.label.params?.n));
    expect(new Set(vals).size).toBe(vals.length);
    expect(vals).toContain(len);
    for (const v of vals) expect(v).toBeGreaterThan(0);
    if (i.tier === 2) {
      expect(r.fromMm).toBe(0);
      expect(vals.every((v) => Math.abs(v - len) <= 10)).toBe(true);
    } else {
      expect(r.fromMm).toBeGreaterThan(0);
      expect(vals).toContain(r.toMm);
    }
    rulerObjectFits(i);
  },
  // R129: the T1 object must fit the number — its OBJECTS cm range contains n.
  cmToMm: (i) => {
    expect(last(i)).toBe(10 * p(i, 'n'));
    const obj = OBJECTS.find((o) => o.item === i.story.params?.item);
    expect(obj, `OBJECTS entry for ${String(i.story.params?.item)}`).toBeDefined();
    expect(obj?.unit).toBe('cm');
    expect(p(i, 'n')).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(p(i, 'n')).toBeLessThanOrEqual(obj?.hi ?? 0);
  },
  mmToCm: (i) => {
    expect((last(i) as number) * 10).toBe(p(i, 'm'));
    const obj = OBJECTS.find((o) => o.item === i.story.params?.item);
    expect(obj, `OBJECTS entry for ${String(i.story.params?.item)}`).toBeDefined();
    expect(obj?.unit).toBe('cm');
    expect(p(i, 'm') / 10).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(p(i, 'm') / 10).toBeLessThanOrEqual(obj?.hi ?? 0);
  },
  compareCmMm: (i) => {
    const [a, b] = [10 * p(i, 'a'), p(i, 'b')];
    const want = a === b ? 'sameLength' : a > b ? i.story.params?.x : i.story.params?.y;
    const label = correctKey(i);
    expect(label?.key === 'sameLength' ? 'sameLength' : label?.params?.item).toBe(want);
    // R297 (4a): each noun fits its own length.
    expectObjectFits(i.story.params?.x as string, a);
    expectObjectFits(i.story.params?.y as string, b);
  },
  diffCmMm: (i) => {
    expect(values(i)).toEqual([10 * p(i, 'a'), 10 * p(i, 'a') - p(i, 'b')]);
    // R297 (4a): each noun fits its own length.
    expectObjectFits(i.story.params?.x as string, 10 * p(i, 'a'));
    expectObjectFits(i.story.params?.y as string, p(i, 'b'));
  },
  // M4 (T28): the measuring-child story keeps the legacy params and answers,
  // so its key may be one of [legacy, story].
  rulerOwnCm: (i) => ORACLE.rulerCm?.(i),
  rulerOwnMm: (i) => ORACLE.rulerMm?.(i),
  rulerOwnShift: (i) => ORACLE.rulerShift?.(i),
  rulerOwnChoose: (i) => ORACLE.rulerChooseDrawing?.(i),
  compareCmMmKids: (i) => ORACLE.compareCmMm?.(i),
  diffCmMmKids: (i) => ORACLE.diffCmMm?.(i),
  // M3 (T28): the card, frame, flower-bed and paper stories keep the
  // legacy params and answers, so their keys reuse the legacy oracle —
  // except perimCardMissing, whose tier-3 form gives the perimeter and one
  // side (R351 nit 2) and has its own oracle below.
  perimCard: (i) => ORACLE.perimSum?.(i),
  // M3 (R351 nit 2): the card is a rectangle, so the missing form gives the
  // perimeter and one side and asks for the other side (b = P/2 − a). Both
  // b sides are hidden — a single hidden side would show its opposite twin.
  perimCardMissing: (i) => {
    const s = scene(i, 'side-polygon');
    expect(s.hidden).toEqual([1, 3]);
    expect(sum(s.sides)).toBe(p(i, 'p'));
    expect(s.sides[0]).toBe(p(i, 'a'));
    expect(s.sides[2]).toBe(p(i, 'a'));
    expect(s.sides[1]).toBe(s.sides[3]);
    expect(s.sides[0]).not.toBe(s.sides[1]);
    expect(last(i)).toBe(p(i, 'p') / 2 - p(i, 'a'));
    expect(last(i)).toBe(s.sides[1]);
  },
  rectFrame: (i) => ORACLE.rectPerim?.(i),
  rectFrameBack: (i) => ORACLE.rectPerimBack?.(i),
  rectFrameMixed: (i) => ORACLE.rectPerimMixed?.(i),
  fenceBed: (i) => ORACLE.fence?.(i),
  fenceBedGate: (i) => ORACLE.fenceGate?.(i),
  fenceBedWall: (i) => ORACLE.fenceWall?.(i),
  areaPaperBigger: (i) => ORACLE.areaBigger?.(i),
  areaPaperBiggerDiff: (i) => ORACLE.areaBiggerDiff?.(i),
  areaPaperEqual: (i) => ORACLE.areaEqual?.(i),
  rectAreaPaper: (i) => ORACLE.rectArea?.(i),
  rectPaperCut: (i) => ORACLE.rectCut?.(i),
  // M3 (T28): the same-place readings are labelled by time/day, not by place,
  // so the place's range comes from the story params, not the reading labels.
  tempSameDay: (i) => {
    const [a, b] = scene(i, 'thermometers').readings.map((r) => r.value) as [number, number];
    expect(a).not.toBe(b);
    expect(last(i)).toBe(Math.abs(a - b));
    // R254: the evening is warmer than the morning; M3 caps the rise at 8 °C
    // (a morning-to-evening rise above that is rare).
    expect((b ?? 0) - (a ?? 0)).toBeGreaterThanOrEqual(3);
    expect((b ?? 0) - (a ?? 0)).toBeLessThanOrEqual(8);
    const [lo, hi] = PLACE_TEMP[i.story.params?.place as string] ?? [5, 40];
    for (const v of [a, b]) {
      expect(v).toBeGreaterThanOrEqual(lo);
      expect(v).toBeLessThanOrEqual(hi);
    }
  },
  tempSameDays: (i) => {
    const readings = scene(i, 'thermometers').readings;
    const temps = readings.map((r) => r.value);
    const best = Math.max(...temps);
    const winners = readings.filter((r) => r.value === best).map((r) => r.label);
    expect(winners).toHaveLength(1);
    expect(correctLabels(i)).toEqual(winners);
    expect(last(i)).toBe(Math.max(...temps) - Math.min(...temps));
    const [lo, hi] = PLACE_TEMP[i.story.params?.place as string] ?? [5, 40];
    for (const v of temps) {
      expect(v).toBeGreaterThanOrEqual(lo);
      expect(v).toBeLessThanOrEqual(hi);
    }
  },
  tempDropSamePlace: (i) => {
    const [a, b, c, d] = [p(i, 'a'), p(i, 'b'), p(i, 'c'), p(i, 'd')];
    const [dx, dy] = [a - b, c - d];
    expect(dx).not.toBe(dy);
    const want = dx > dy ? 'Thứ hai' : 'Thứ ba';
    expect(correctLabels(i)).toEqual([want]);
    expect(last(i)).toBe(Math.abs(dx - dy));
    // R254: each drop is 3–12 °C and every reading sits inside the place's range.
    for (const drop of [dx, dy]) {
      expect(drop).toBeGreaterThanOrEqual(3);
      expect(drop).toBeLessThanOrEqual(12);
    }
    const [lo, hi] = PLACE_TEMP[i.story.params?.place as string] ?? [5, 40];
    for (const v of [a, b, c, d]) {
      expect(v).toBeGreaterThanOrEqual(lo);
      expect(v).toBeLessThanOrEqual(hi);
    }
  },
  balanceRead: (i) => {
    expect(scene(i, 'balance').count).toBe(1);
    expect(last(i)).toBe(sum(scene(i, 'balance').weights));
    // R258: the packet's realistic range contains the weight it is read at.
    expectPacket(i.story.params?.item as string, last(i) as number);
  },
  heavier: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(correctKey(i)?.params?.item).toBe(a > b ? i.story.params?.x : i.story.params?.y);
    expect(last(i)).toBe(Math.abs(a - b));
    // R258: each packet's realistic range contains its own weight.
    expectPacket(i.story.params?.x as string, a);
    expectPacket(i.story.params?.y as string, b);
  },
  balanceShare: (i) => {
    const b = scene(i, 'balance');
    expect(values(i)).toEqual([sum(b.weights), sum(b.weights) / b.count]);
    // R254: two equal objects, each inside its realistic range.
    expect(b.count).toBe(2);
    const obj = SHARE_OBJECTS.find((o) => o.item === b.item);
    expect(obj, `share object for ${b.item}`).toBeDefined();
    const per = sum(b.weights) / b.count;
    expect(per).toBeGreaterThanOrEqual(obj?.lo ?? 0);
    expect(per).toBeLessThanOrEqual(obj?.hi ?? 0);
  },
  gramTotal: (i) => {
    expect(values(i)).toEqual([p(i, 'a') + p(i, 'b')]);
    expect(sum(scene(i, 'balance').weights)).toBe(p(i, 'a') + p(i, 'b'));
    // R254: each packet's realistic range contains its weight.
    expectPacket(i.story.params?.x as string, p(i, 'a'));
    expectPacket(i.story.params?.y as string, p(i, 'b'));
  },
  gramTotalLeft: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    expect(values(i)).toEqual([a + b, a + b - c]);
    expect(sum(scene(i, 'balance').weights)).toBe(a + b);
    expectPacket(i.story.params?.x as string, a);
    expectPacket(i.story.params?.y as string, b);
  },
  // Math plan Phase 4: convert answers are the 1 000 boundary, both ways.
  // R254: gram scenes show a real 1 kg sugar bag, ml scenes a 1 000 ml jug.
  convertKgToG: (i) => {
    expect(last(i)).toBe(1000);
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  convertGToKg: (i) => {
    expect(last(i)).toBe(1);
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  convertLToMl: (i) => {
    expect(last(i)).toBe(1000);
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  convertMlToL: (i) => {
    expect(last(i)).toBe(1);
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  // Split form (R251): the answer is the rest of the 1 000 boundary.
  convertKgSplit: (i) => {
    expect(last(i)).toBe(1000 - p(i, 'a'));
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  convertLSplit: (i) => {
    expect(last(i)).toBe(1000 - p(i, 'a'));
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  gramCompareMixed: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signGt');
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  gramCompareMixedFlip: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signLt');
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  mlCompareMixed: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signGt');
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  mlCompareMixedFlip: (i) => {
    expect(correctKey(i)?.key).toBe(p(i, 'n') === 1000 ? 'signEq' : 'signLt');
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  gramUnitExpr: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    for (const n of [a, b, c]) expect(n % 50).toBe(0);
    expect(a + b).toBeLessThanOrEqual(1000);
    expect(c).toBeLessThan(a + b);
    expect(values(i)).toEqual([a + b, a + b - c]);
    expect(scene(i, 'balance').item).toBe('i:sugarBag');
  },
  mlUnitExpr: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    for (const n of [a, b]) expect(n % 10).toBe(0);
    expect(2 * a + b).toBeLessThanOrEqual(1000);
    expect(values(i)).toEqual([2 * a, 2 * a + b]);
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  gramPickWeights: (i) => {
    const step = i.steps[0];
    if (step?.kind !== 'multi') throw new Error('needs a multi step');
    expect(step.options).toHaveLength(4);
    const correct = step.options.filter((o) => o.correct);
    expect(correct).toHaveLength(2);
    expect(correct.reduce((s, o) => s + Number(o.label.params?.n), 0)).toBe(p(i, 'x'));
    for (const o of correct) expect(o.label.key).toBe('q_g');
    // R254: the weighed object matches its weight band, and the scale shows
    // the same object the story names.
    const band = PICK_WEIGHT_OBJECTS.find((b) => p(i, 'x') <= b.max);
    expect(band, `pick-weights band for ${p(i, 'x')} g`).toBeDefined();
    expect(band?.items).toContain(i.story.params?.item);
    expect(scene(i, 'balance').item).toBe(i.story.params?.item);
  },
  mlPickJugs: (i) => {
    const step = i.steps[0];
    if (step?.kind !== 'multi') throw new Error('needs a multi step');
    expect(step.options).toHaveLength(4);
    const sizes = step.options.map((o) => Number(o.label.params?.n));
    const correct = step.options.filter((o) => o.correct);
    expect(correct).toHaveLength(2);
    expect(correct.reduce((s, o) => s + Number(o.label.params?.n), 0)).toBe(p(i, 'x'));
    for (const o of step.options) expect(o.label.key).toBe('q_ml');
    // Exactly one pair on screen makes the amount.
    let pairs = 0;
    for (let a = 0; a < 4; a++)
      for (let b = a + 1; b < 4; b++)
        if ((sizes[a] as number) + (sizes[b] as number) === p(i, 'x')) pairs++;
    expect(pairs).toBe(1);
    expect(scene(i, 'jug').capacity).toBe(1000);
  },
  estimateKg: (i) => checkEstimate(i, ESTIMATE_MASS),
  estimateG: (i) => checkEstimate(i, ESTIMATE_MASS),
  estimateL: (i) => checkEstimate(i, ESTIMATE_VOLUME),
  estimateMl: (i) => checkEstimate(i, ESTIMATE_VOLUME),
  estimateTemp: (i) => checkEstimate(i, ESTIMATE_TEMP),
  jugRead: (i) => {
    const j = scene(i, 'jug');
    expect(last(i)).toBe((j.level * j.capacity) / j.marks);
  },
  jugMarks: (i) => {
    const j = scene(i, 'jug');
    expect(values(i)).toEqual([j.capacity / j.marks, (j.level * j.capacity) / j.marks]);
  },
  jugPour: (i) => {
    expect(values(i)).toEqual([
      p(i, 'cups') * p(i, 'per'),
      p(i, 'total') - p(i, 'cups') * p(i, 'per'),
    ]);
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(p(i, 'total'));
  },
  mlAdd: (i) => {
    const j = scene(i, 'jug');
    expect(last(i)).toBe(p(i, 'a') + p(i, 'b'));
    expect((j.level * j.capacity) / j.marks).toBe(p(i, 'a') + p(i, 'b'));
  },
  mlDiff: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(a).not.toBe(b);
    expect(last(i)).toBe(Math.abs(a - b));
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(Math.max(a, b));
  },
  mlFill: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    expect(values(i)).toEqual([a + b, 100 - (a + b)]);
    const j = scene(i, 'jug');
    expect((j.level * j.capacity) / j.marks).toBe(a + b);
  },
  tempRead: (i) => {
    const readings = scene(i, 'thermometers').readings;
    expect(last(i)).toBe(readings[0]?.value);
    // R262: a reading tube keeps the 50 °C default scale (max unset) so
    // 1 °C ticks stay readable; only estimate tubes use 100.
    expect(scene(i, 'thermometers').max).toBeUndefined();
    // R254: the reading is a multiple of 5 inside its place's own range.
    expect(readings).toHaveLength(1);
    const r = readings[0] as { label: string; value: number };
    expect(r.value % 5).toBe(0);
    expectPlaceReading(r);
  },
  tempHottest: (i) => checkExtreme(i, Math.max),
  tempColdest: (i) => checkExtreme(i, Math.min),
  tempDrop: (i) => {
    expect(last(i)).toBe(p(i, 'noon') - p(i, 'night'));
    // R254: an evening cools by 3–12 °C, not 5–30 °C.
    expect(last(i)).toBeGreaterThanOrEqual(3);
    expect(last(i)).toBeLessThanOrEqual(12);
  },
  tempCompare: (i) => {
    const [a, b] = scene(i, 'thermometers').readings.map((r) => r.value) as [number, number];
    expect(a).not.toBe(b);
    expect(last(i)).toBe(Math.abs(a - b));
    scene(i, 'thermometers').readings.forEach(expectPlaceReading);
  },
  tempHotDiff: (i) => {
    const readings = scene(i, 'thermometers').readings;
    const temps = readings.map((r) => r.value);
    const best = Math.max(...temps);
    const winners = readings.filter((r) => r.value === best).map((r) => r.label);
    expect(winners).toHaveLength(1);
    expect(correctLabels(i)).toEqual(winners);
    expect(last(i)).toBe(Math.max(...temps) - Math.min(...temps));
    readings.forEach(expectPlaceReading);
  },
  tempDropCompare: (i) => {
    const [a, b, c, d] = [p(i, 'a'), p(i, 'b'), p(i, 'c'), p(i, 'd')];
    const [dx, dy] = [a - b, c - d];
    expect(dx).not.toBe(dy);
    const want = dx > dy ? i.story.params?.x : i.story.params?.y;
    expect(correctLabels(i)).toEqual([want]);
    expect(last(i)).toBe(Math.abs(dx - dy));
    // R254: each drop is 3–12 °C and each noon/evening sits inside its own
    // place's range.
    for (const drop of [dx, dy]) {
      expect(drop).toBeGreaterThanOrEqual(3);
      expect(drop).toBeLessThanOrEqual(12);
    }
    const [x, y] = [i.story.params?.x as string, i.story.params?.y as string];
    const [xLo, xHi] = PLACE_TEMP[x] ?? [5, 40];
    const [yLo, yHi] = PLACE_TEMP[y] ?? [5, 40];
    for (const v of [a, b]) {
      expect(v).toBeGreaterThanOrEqual(xLo);
      expect(v).toBeLessThanOrEqual(xHi);
    }
    for (const v of [c, d]) {
      expect(v).toBeGreaterThanOrEqual(yLo);
      expect(v).toBeLessThanOrEqual(yHi);
    }
  },
  perimSum: (i) => {
    const s = scene(i, 'side-polygon');
    expect(s.hidden).toEqual([]);
    if (s.sides.length === 3)
      for (const side of s.sides) expect(side).toBeLessThan(sum(s.sides) - side);
    expect(last(i)).toBe(sum(s.sides));
  },
  perimMissing: (i) => {
    const s = scene(i, 'side-polygon');
    expect(s.hidden).toHaveLength(1);
    expect(sum(s.sides)).toBe(p(i, 'p'));
    expect(last(i)).toBe(s.sides[s.hidden[0] as number]);
  },
  rectPerim: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2),
  rectPerimBack: (i) => {
    expect(last(i)).toBe(p(i, 'p') / 2 - p(i, 'a'));
    expect(scene(i, 'rect').height).toBe(last(i));
  },
  // Phase 5 mixed-units: long side in dm, short side in cm. The scene hides
  // both labels, so the side lengths must come from the story.
  rectPerimMixed: (i) => {
    const [a, b] = [p(i, 'a'), p(i, 'b')];
    const widthCm = 10 * a;
    expect(values(i)).toEqual([widthCm, 2 * (widthCm + b)]);
    const r = scene(i, 'rect');
    expect(r.width).toBe(widthCm);
    expect(r.height).toBe(b);
    expect(widthCm).toBeGreaterThan(b);
    // R297: not too flat — the long/short ratio stays ≤ 8.
    expect(widthCm / b).toBeLessThanOrEqual(8);
  },
  squarePerim: (i) => expect(last(i)).toBe(4 * p(i, 's')),
  wireSquare: (i) => expect((last(i) as number) * 4).toBe(p(i, 'p')),
  areaCount: (i) => expect(last(i)).toBe(area(cellsOf(i)[0] ?? [])),
  areaUnit: (i) => expect(last(i)).toBe(area(cellsOf(i)[0] ?? [])),
  ...CM2_ORACLES,
  areaDiff: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(values(i)).toEqual([a, b, a - b]);
  },
  areaBigger: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    const want = a === b ? 'sameArea' : a > b ? 'A' : 'B';
    const label = correctKey(i);
    expect(label?.key === 'sameArea' ? 'sameArea' : label?.params?.l).toBe(want);
  },
  areaBiggerDiff: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(a).toBeGreaterThan(b);
    expect(last(i)).toBe(a - b);
  },
  areaEqual: (i) => {
    const [a, b] = cellsOf(i).map(area) as [number, number];
    expect(a).toBe(b);
    expect(correctKey(i)?.key).toBe('sameArea');
    expect(last(i)).toBe(a);
  },
  rectArea: (i) => expect(last(i)).toBe(p(i, 'a') * p(i, 'b')),
  rectCut: (i) => {
    const [a, b, c] = [p(i, 'a'), p(i, 'b'), p(i, 'c')];
    expect(c).toBeLessThan(Math.min(a, b));
    expect(values(i)).toEqual([a * b, c * c, a * b - c * c]);
  },
  squareArea: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareAreaTile: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareAreaCard: (i) => expect(last(i)).toBe(p(i, 's') * p(i, 's')),
  squareFromRect: (i) => {
    const r = p(i, 'a') * p(i, 'b');
    const side = values(i)[2] as number;
    expect(values(i)).toEqual([r, 2 * r, side]);
    expect(side * side).toBe(2 * r);
  },
  squareFromRectTile: (i) => {
    const r = p(i, 'a') * p(i, 'b');
    const side = values(i)[2] as number;
    expect(values(i)).toEqual([r, 2 * r, side]);
    expect(side * side).toBe(2 * r);
  },
  squareFromRectPaper: (i) => {
    const r = p(i, 'a') * p(i, 'b');
    const side = values(i)[2] as number;
    expect(values(i)).toEqual([r, 2 * r, side]);
    expect(side * side).toBe(2 * r);
  },
  // Phase 5 from-perimeter: the perimeter is given, the side then the area.
  squareFromPerim: (i) => {
    const s = p(i, 'p') / 4;
    expect(Number.isInteger(s)).toBe(true);
    expect(values(i)).toEqual([s, s * s]);
    const r = scene(i, 'rect');
    expect(r.width).toBe(s);
    expect(r.height).toBe(s);
  },
  fence: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2),
  fenceGate: (i) => expect(last(i)).toBe((p(i, 'a') + p(i, 'b')) * 2 - p(i, 'g')),
  fenceWall: (i) => {
    expect(scene(i, 'rect').wall).toBe(true);
    expect(last(i)).toBe(p(i, 'a') + 2 * p(i, 'b'));
  },
};

function checkExtreme(i: GeoItem, pickFn: (...n: number[]) => number): void {
  const readings = scene(i, 'thermometers').readings;
  const best = pickFn(...readings.map((r) => r.value));
  const winners = readings.filter((r) => r.value === best).map((r) => r.label);
  expect(winners).toHaveLength(1);
  expect(correctLabels(i)).toEqual(winners);
  // R254: every reading sits inside its own place's range.
  readings.forEach(expectPlaceReading);
}

/** Math plan Phase 4 estimate oracle: the correct option is the object's
 * realistic measure (in range, on step); the two wrong options sit ×10 /
 * ÷10 away in absolute value (kg/l converted to g/ml). */
function checkEstimate(i: GeoItem, list: readonly EstimateObject[]): void {
  const key = (i.story.params?.item ?? i.story.params?.situation) as string;
  const obj = list.find((o) => o.item === key);
  expect(obj, `estimate object for ${key}`).toBeDefined();
  const step = i.steps[0];
  if (step?.kind !== 'choice') throw new Error('needs a choice step');
  expect(step.options).toHaveLength(3);
  const correct = step.options.find((o) => o.correct);
  expect(correct?.label.key).toBe(`q_${obj?.unit}`);
  const n = Number(correct?.label.params?.n);
  expect(n).toBeGreaterThanOrEqual(obj?.lo ?? 0);
  expect(n).toBeLessThanOrEqual(obj?.hi ?? 0);
  expect(n % (obj?.step ?? 1)).toBe(0);
  const toBase = (v: number, u: string) => (u === 'kg' || u === 'l' ? v * 1000 : v);
  const base = toBase(n, obj?.unit ?? '');
  const wrongs = step.options
    .filter((o) => !o.correct)
    .map((o) => toBase(Number(o.label.params?.n), String(o.label.key).slice(2)))
    .sort((x, y) => x - y);
  expect(wrongs).toEqual([base / 10, base * 10]);
  // R254: the scene draws the right instrument for the object — a platform
  // scale for kilograms, an unlabelled litre-scale jug for litres, one
  // empty thermometer tube (a 100 °C reading cannot be drawn).
  const s = i.scene;
  if (obj?.unit === 'degC') {
    expect(s.kind).toBe('thermometers');
    if (s.kind === 'thermometers') {
      expect(s.readings).toHaveLength(1);
      expect(s.readings[0]?.value).toBe(0);
      // R262: only the estimate tube runs 0–100 °C.
      expect(s.max).toBe(100);
    }
  } else if (obj?.unit === 'kg') {
    expect(s.kind).toBe('balance');
    if (s.kind === 'balance') expect(s.platform).toBe(true);
  } else if (obj?.unit === 'g') {
    expect(s.kind).toBe('balance');
    if (s.kind === 'balance') expect(s.platform).toBeUndefined();
  } else if (obj?.unit === 'l') {
    expect(s.kind).toBe('jug');
    if (s.kind === 'jug') {
      expect(s.capacity).toBe(1000);
      expect(s.hideCapacity).toBe(true);
    }
  } else if (obj?.unit === 'ml') {
    expect(s.kind).toBe('jug');
    if (s.kind === 'jug') {
      expect(s.capacity).toBe(100);
      expect(s.hideCapacity).toBeUndefined();
    }
  }
}

/** M7: the five mass/volume/temperature skills may show numbers up to 1 000
 * (kg↔g, l↔ml); every other measurement skill stays ≤ 100. */
const M7_IDS = new Set([
  'meas-gram',
  'meas-gram-calc',
  'meas-ml',
  'meas-ml-calc',
  'meas-temperature',
]);

describe('measurement generators', () => {
  it('cover every meas-* skill of the catalog', () => {
    // The length-ladder ids have their own dispatcher (boost 1B) and sweep:
    // they are not GeoItems, so the shared <=100 sweep cannot cover them.
    expect([...MEASUREMENT_SKILLS].sort()).toEqual(
      skillsOfFamily('measurement')
        .filter((id) => !id.startsWith('meas-len-') && id !== 'meas-kg-read')
        .sort(),
    );
  });

  for (const skillId of MEASUREMENT_SKILLS)
    it(`${skillId}: exact answers, unique options, numbers <= ${M7_IDS.has(skillId) ? 1000 : 100}, deterministic`, () => {
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 1000; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          sweepItem(item, skillId, tier, seed, M7_IDS.has(skillId) ? 1000 : 100);
          const key = item.story.key;
          expect(ORACLE[key], `oracle for ${key}`).toBeDefined();
          ORACLE[key]?.(item);
          expect(item.unit, key).toBe(UNIT[key]);
          if (seed < 20)
            expect(measurementItemForSkill(skillId, mulberry32(seed), tier)).toEqual(item);
        }
    });

  it('Phase 4 forms: each skill draws every new form, fingerprints distinct (M5)', () => {
    const expected: Record<string, readonly string[]> = {
      'meas-gram': [
        'convertKgToG',
        'convertGToKg',
        'convertKgSplit',
        'gramCompareMixed',
        'gramCompareMixedFlip',
        'estimateKg',
        'estimateG',
      ],
      'meas-gram-calc': [
        'convertKgToG',
        'convertGToKg',
        'convertKgSplit',
        'gramCompareMixed',
        'gramCompareMixedFlip',
        'gramUnitExpr',
        'gramPickWeights',
        'estimateKg',
        'estimateG',
      ],
      'meas-ml': [
        'convertLToMl',
        'convertMlToL',
        'convertLSplit',
        'mlCompareMixed',
        'mlCompareMixedFlip',
        'estimateL',
        'estimateMl',
      ],
      'meas-ml-calc': [
        'convertLToMl',
        'convertMlToL',
        'convertLSplit',
        'mlCompareMixed',
        'mlCompareMixedFlip',
        'mlUnitExpr',
        'estimateL',
        'estimateMl',
      ],
      'meas-temperature': ['estimateTemp'],
    };
    for (const [skillId, keys] of Object.entries(expected)) {
      const firstByKey = new Map<string, GeoItem>();
      const printsByKey = new Map<string, Set<number>>();
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 2000; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          const set = printsByKey.get(item.story.key) ?? new Set<number>();
          set.add(itemFingerprint(item));
          printsByKey.set(item.story.key, set);
        }
      for (const k of keys) expect(firstByKey.has(k), `${skillId} draws ${k}`).toBe(true);
      // Different forms fingerprint distinctly; one form is many fingerprints.
      const firstPrints = [...firstByKey.entries()]
        .filter(([k]) => keys.includes(k))
        .map(([, item]) => itemFingerprint(item));
      expect(new Set(firstPrints).size).toBe(firstPrints.length);
      for (const k of keys) expect(printsByKey.get(k)?.size ?? 0).toBeGreaterThan(1);
    }
  });

  it('Phase 5 forms: each skill draws its new form, fingerprints distinct (M5)', () => {
    // The legacy keys are listed too: the new form must fingerprint
    // distinctly from every legacy form of the same skill.
    const expected: Record<string, readonly string[]> = {
      'meas-ruler-read': ['rulerCm', 'rulerMm', 'rulerShift', 'rulerChooseDrawing'],
      'meas-perimeter-rect': ['rectPerim', 'rectPerimBack', 'rectPerimMixed'],
      'meas-area-square': [
        'squareArea',
        'squareAreaTile',
        'squareAreaCard',
        'squareFromRect',
        'squareFromRectPaper',
        'squareFromPerim',
      ],
    };
    for (const [skillId, keys] of Object.entries(expected)) {
      const firstByKey = new Map<string, GeoItem>();
      const printsByKey = new Map<string, Set<number>>();
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 2000; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          const set = printsByKey.get(item.story.key) ?? new Set<number>();
          set.add(itemFingerprint(item));
          printsByKey.set(item.story.key, set);
        }
      for (const k of keys) expect(firstByKey.has(k), `${skillId} draws ${k}`).toBe(true);
      const firstPrints = [...firstByKey.entries()]
        .filter(([k]) => keys.includes(k))
        .map(([, item]) => itemFingerprint(item));
      expect(new Set(firstPrints).size).toBe(firstPrints.length);
      for (const k of keys) expect(printsByKey.get(k)?.size ?? 0).toBeGreaterThan(1);
    }
  });

  it('estimate objects carry reviewer-approved realistic ranges (R254)', () => {
    // R251/R254: a child who picks the real-life right answer must be marked
    // right. This pins every object + range, so a future range change fails
    // loudly and needs a fresh review — do not "fix" it by editing the
    // expectation. A 50 kg rice bag is real, so the ×10 distractor of a 4–6 kg
    // "rice pouch" was right in real life; a 300–800 g puppy is real; a 500 g
    // Tet candy bag is real; a real spoon is 5 ml. The replacements are
    // objects whose ×10 distractor is genuinely wrong (a plastic chair, a
    // grapefruit, a mandarin, a teacup); a schoolbag counts only full of books.
    const approved = (list: readonly EstimateObject[]) =>
      list.map((o) => [o.item, o.unit, o.lo, o.hi, o.step]);
    expect(approved(ESTIMATE_MASS)).toEqual([
      ['i:plasticChair', 'kg', 1, 2, 1],
      ['i:watermelon', 'kg', 2, 5, 1],
      ['i:schoolbag', 'kg', 2, 4, 1],
      ['i:grapefruit', 'kg', 1, 2, 1],
      ['i:lemon', 'g', 40, 60, 10],
      ['i:egg', 'g', 40, 60, 10],
      ['i:mandarin', 'g', 60, 100, 10],
    ]);
    expect(approved(ESTIMATE_VOLUME)).toEqual([
      ['i:yogurtCup', 'ml', 100, 100, 10],
      ['i:teaCup', 'ml', 30, 50, 10],
      ['i:eyeDrops', 'ml', 10, 10, 10],
      ['i:bigBottle', 'l', 1, 2, 1],
      ['i:bucket', 'l', 5, 10, 1],
      ['i:pot', 'l', 3, 5, 1],
    ]);
    expect(approved(ESTIMATE_TEMP)).toEqual([
      ['i:boilingWater', 'degC', 100, 100, 10],
      ['i:hotNoon', 'degC', 30, 30, 10],
      ['i:coolMorning', 'degC', 20, 20, 10],
      ['i:warmBath', 'degC', 40, 40, 10],
    ]);
  });

  it('R254 pins the packet, share, pick-weights and place-temperature tables', () => {
    // Every object + range the reviewer approved for the legacy questions.
    // The egg share range is capped at 50 (reviewer: 40–60) so two eggs stay
    // ≤ 100, the skill's number cap.
    expect(PACKET_OBJECTS.map((o) => [o.item, o.lo, o.hi])).toEqual([
      ['i:candyBag', 30, 90],
      ['i:cookieBag', 30, 90],
      ['i:seedBag', 30, 90],
      ['i:noodleBag', 65, 85],
    ]);
    expect(SHARE_OBJECTS.map((o) => [o.item, o.lo, o.hi])).toEqual([
      ['i:shareCandy', 3, 10],
      ['i:shareGrape', 5, 10],
      ['i:shareCookie', 10, 20],
      ['i:shareEgg', 40, 50],
    ]);
    expect(PICK_WEIGHT_OBJECTS.map((b) => [b.max, [...b.items]])).toEqual([
      [10, ['i:candy', 'i:grape', 'i:weighPencil']],
      [30, ['i:weighEraser', 'i:cookie']],
      [70, ['i:egg', 'i:lemon', 'i:weighCandyBag']],
    ]);
    expect(PLACE_TEMP).toEqual({
      'Hà Nội': [10, 40],
      'Lào Cai': [10, 38],
      'Sa Pa': [5, 25],
      Huế: [15, 38],
      'Đà Lạt': [10, 25],
      'Cần Thơ': [20, 35],
    });
  });

  it('refuses skills it has no generator for', () => {
    expect(() => measurementItemForSkill('geo-midpoint', mulberry32(1), 1)).toThrow();
  });
});
