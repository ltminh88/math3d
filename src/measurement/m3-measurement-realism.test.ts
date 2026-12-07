// M3 measurement realism (6 skills × 3 tiers × 2000 seeds): the new situation is
// really drawn at every tier, and its numbers stay inside their real ranges —
// a card's sides are 5–20 cm, a photo frame is 10–20 cm long and 5 cm or wider,
// a flower bed is 3–6 m with a 1 m path, temperatures stay in the place's
// own range with a 3–8 °C morning-to-evening rise, three days around one base
// temperature (spread ≤ 8 °C) and 3–12 °C drops whose noon readings sit
// within 6 °C, paper sheets hold AREA_CELLS cells, and a coloured paper sheet
// is 3–10 cm by 2–9 cm. The range table is the test: every new story key names
// the range its numbers must fit.
import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { measurementItemForSkill } from './measurement-item-for-skill';
import { AREA_CELLS, PLACE_TEMP } from './measurement-ranges';
import { renderMeasurementPrompt } from './measurement-strings';

afterEach(() => setLanguage('vi'));

const SKILLS = [
  'meas-perimeter-polygon',
  'meas-perimeter-rect',
  'meas-wp-fence',
  'meas-temperature-compare',
  'meas-area-equal',
  'meas-area-rect',
] as const;
const NEW_KEYS: Readonly<Record<(typeof SKILLS)[number], readonly string[]>> = {
  'meas-perimeter-polygon': ['perimCard', 'perimCardMissing'],
  'meas-perimeter-rect': ['rectFrame', 'rectFrameMixed', 'rectFrameBack'],
  'meas-wp-fence': ['fenceBed', 'fenceBedGate', 'fenceBedWall'],
  'meas-temperature-compare': ['tempSameDay', 'tempSameDays', 'tempDropSamePlace'],
  'meas-area-equal': ['areaPaperBigger', 'areaPaperBiggerDiff', 'areaPaperEqual'],
  'meas-area-rect': ['rectAreaPaper', 'rectPaperCut'],
};
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

type P = Record<string, string | number>;
const params = (item: ReasoningItem): P => (item.story.params ?? {}) as P;
const num = (item: ReasoningItem, k: string) => Number(params(item)[k]);
const inRange = (v: number, lo: number, hi: number, where: string, what: string) => {
  expect(v, `${where} ${what} ≥ ${lo}`).toBeGreaterThanOrEqual(lo);
  expect(v, `${where} ${what} ≤ ${hi}`).toBeLessThanOrEqual(hi);
};

function checkItem(item: ReasoningItem, tier: SkillTier, where: string): void {
  const key = item.story.key;
  const scene = (item as GeoItem).scene;
  if (key === 'perimCard' || key === 'perimCardMissing') {
    expect(scene.kind, where).toBe('side-polygon');
    if (scene.kind !== 'side-polygon') return;
    for (const s of scene.sides) inRange(s, 5, 20, where, 'card side (cm)');
    if (key === 'perimCardMissing')
      expect(num(item, 'p'), `${where} story perimeter`).toBe(
        scene.sides.reduce((a, b) => a + b, 0),
      );
  }
  if (key === 'rectFrame' || key === 'rectFrameBack') {
    const a = num(item, 'a');
    inRange(a, 10, 20, where, 'frame length (cm)');
    const b = key === 'rectFrame' ? num(item, 'b') : num(item, 'p') / 2 - a;
    inRange(b, 5, a - 1, where, 'frame width (cm)');
  }
  if (key === 'rectFrameMixed') {
    inRange(num(item, 'a'), 1, 2, where, 'frame length (dm)');
    inRange(num(item, 'b'), 5, 9, where, 'frame width (cm)');
  }
  if (key.startsWith('fenceBed')) {
    const a = num(item, 'a');
    const b = num(item, 'b');
    inRange(a, 3, 6, where, 'bed length (m)');
    inRange(b, 2, a - 1, where, 'bed width (m)');
    if (key === 'fenceBedGate') expect(num(item, 'g'), `${where} path is 1 m`).toBe(1);
  }
  if (key === 'tempSameDay' || key === 'tempSameDays' || key === 'tempDropSamePlace') {
    const place = String(params(item).place);
    const [lo, hi] = PLACE_TEMP[place] ?? [5, 40];
    expect(scene.kind, where).toBe('thermometers');
    if (scene.kind !== 'thermometers') return;
    for (const r of scene.readings) inRange(r.value, lo, hi, where, `${place} reading (°C)`);
    if (key === 'tempSameDay') {
      const [morning, evening] = scene.readings.map((r) => r.value) as [number, number];
      inRange(evening - morning, 3, 8, where, 'morning → evening rise (°C)');
    }
    if (key === 'tempSameDays') {
      expect(new Set(scene.readings.map((r) => r.value)).size, `${where} distinct days`).toBe(3);
      const values = scene.readings.map((r) => r.value);
      expect(
        Math.max(...values) - Math.min(...values),
        `${where} three days around one base temperature: spread ≤ 8 °C`,
      ).toBeLessThanOrEqual(8);
    }
    if (key === 'tempDropSamePlace') {
      const [a, b, c, d] = [num(item, 'a'), num(item, 'b'), num(item, 'c'), num(item, 'd')];
      inRange(a - b, 3, 12, where, 'Monday drop (°C)');
      inRange(c - d, 3, 12, where, 'Tuesday drop (°C)');
      expect(a - b, `${where} the two drops differ`).not.toBe(c - d);
      expect(
        Math.abs(a - c),
        `${where} noon readings one day apart: within 6 °C`,
      ).toBeLessThanOrEqual(6);
    }
  }
  if (key.startsWith('areaPaper')) {
    expect(scene.kind, where).toBe('cells');
    if (scene.kind !== 'cells') return;
    const [lo, hi] = AREA_CELLS[tier];
    for (const g of scene.groups) inRange(g.cells.length, lo, hi, where, 'paper cells');
  }
  if (key === 'rectAreaPaper' || key === 'rectPaperCut') {
    const a = num(item, 'a');
    const b = num(item, 'b');
    inRange(a, 3, 10, where, 'paper length (cm)');
    inRange(b, 2, a - 1, where, 'paper width (cm)');
    if (key === 'rectPaperCut') inRange(num(item, 'c'), 1, b - 1, where, 'cut side (cm)');
  }
}

describe('M3 measurement realism', () => {
  for (const skillId of SKILLS)
    for (const tier of TIERS)
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        let fresh = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = measurementItemForSkill(skillId, mulberry32(seed), tier);
          const where = `${skillId} t${tier} #${seed} ${item.story.key}`;
          if (NEW_KEYS[skillId].includes(item.story.key)) fresh++;
          checkItem(item, tier, where);
          const text = renderMeasurementPrompt(item.story);
          expect(text, where).not.toMatch(/còn lại 0|item_|\{/);
        }
        // The new situation must really be drawn at this tier.
        expect(fresh, `${skillId} t${tier} new situation`).toBeGreaterThanOrEqual(200);
      });
});
