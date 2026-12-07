// M3 measurement forms: the second situation of each skill is drawn at every tier,
// fingerprints are distinct per story key, every prompt renders fully in vi and
// en, and the new-logic forms hold their oracles over 2000 seeds per tier:
// the card perimeter is the sum of the scene sides, the frame perimeter is
// 2 × (a + b) from the story, the same-place temperatures stay in the place's
// own range with a 3–8 °C morning-to-evening rise, three days within 8 °C of
// each other and 3–12 °C drops whose noon readings sit within 6 °C, the paper
// areas match the cell counts, and the paper area is a × b.
import { afterEach, describe, expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { promptsOf, UNRENDERED } from '../geometry/geometry-test-prompts';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { measurementItemForSkill } from './measurement-item-for-skill';
import { PLACE_TEMP } from './measurement-ranges';
import { renderMeasurementPrompt } from './measurement-strings';

afterEach(() => setLanguage('vi'));

const TIERS = [1, 2, 3] as SkillTier[];
const draw = (id: string, seed: number, tier: SkillTier) =>
  measurementItemForSkill(id, mulberry32(seed), tier);

const KEYS: Readonly<Record<string, Readonly<Record<SkillTier, readonly string[]>>>> = {
  'meas-perimeter-polygon': {
    1: ['perimSum', 'perimCard'],
    2: ['perimSum', 'perimCard'],
    3: ['perimMissing', 'perimCardMissing'],
  },
  'meas-perimeter-rect': {
    1: ['rectPerim', 'rectFrame'],
    2: ['rectPerim', 'rectPerimMixed', 'rectFrame', 'rectFrameMixed'],
    3: ['rectPerimBack', 'rectPerimMixed', 'rectFrameBack', 'rectFrameMixed'],
  },
  'meas-wp-fence': {
    1: ['fence', 'fenceBed'],
    2: ['fenceGate', 'fenceBedGate'],
    3: ['fenceWall', 'fenceBedWall'],
  },
  'meas-temperature-compare': {
    1: ['tempCompare', 'tempSameDay'],
    2: ['tempHotDiff', 'tempSameDays'],
    3: ['tempDropCompare', 'tempDropSamePlace'],
  },
  'meas-area-equal': {
    1: ['areaBigger', 'areaPaperBigger'],
    2: ['areaBiggerDiff', 'areaPaperBiggerDiff'],
    3: ['areaEqual', 'areaPaperEqual'],
  },
  'meas-area-rect': {
    1: ['rectArea', 'rectAreaPaper'],
    2: ['rectArea', 'rectAreaPaper'],
    3: ['rectCut', 'rectPaperCut'],
  },
};

/** The numeric answer of a number step, or of a choice step with one correct quantity. */
const numericAnswer = (step: ReasoningStep): number | null => {
  if (step.kind === 'number') return step.answer;
  if (step.kind === 'choice' || step.kind === 'multi') {
    const correct = step.options.filter((o) => o.correct);
    if (correct.length !== 1) return null;
    const n = correct[0]?.label.params?.n;
    return typeof n === 'number' ? n : null;
  }
  return null;
};

/** The label of the single correct option of a choice step. */
const correctLabel = (step: ReasoningStep): PromptRef | null => {
  if (step.kind !== 'choice' && step.kind !== 'multi') return null;
  const correct = step.options.filter((o) => o.correct);
  return correct.length === 1 ? (correct[0]?.label ?? null) : null;
};

const cellCounts = (item: GeoItem): { a: number; b: number } | null => {
  const scene = item.scene;
  if (scene.kind !== 'cells') return null;
  const a = scene.groups.find((g) => g.label === 'A')?.cells.length;
  const b = scene.groups.find((g) => g.label === 'B')?.cells.length;
  if (a === undefined || b === undefined) return null;
  return { a, b };
};

describe('M3 measurement forms', () => {
  it('tiers gate the forms; every form is drawn and fingerprints distinctly', {
    timeout: 30_000,
  }, () => {
    for (const [id, byTier] of Object.entries(KEYS))
      for (const tier of TIERS) {
        const keys = new Set<string>();
        const prints = new Map<string, Set<number>>();
        const firstByKey = new Map<string, GeoItem>();
        for (let seed = 0; seed < 1000; seed++) {
          const item = draw(id, seed, tier);
          keys.add(item.story.key);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          prints.set(
            item.story.key,
            (prints.get(item.story.key) ?? new Set()).add(itemFingerprint(item)),
          );
        }
        expect([...keys].sort(), `${id} t${tier}`).toEqual([...byTier[tier]].sort());
        const firsts = [...firstByKey.values()].map(itemFingerprint);
        expect(new Set(firsts).size, `${id} t${tier}`).toBe(firsts.length);
        for (const [k, set] of prints) expect(set.size, `${id} t${tier} ${k}`).toBeGreaterThan(1);
      }
  });

  it('every prompt of every item renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of Object.keys(KEYS))
        for (const tier of TIERS)
          for (let seed = 0; seed < 40; seed++)
            for (const p of promptsOf(draw(id, seed, tier))) {
              const text = renderMeasurementPrompt(p);
              expect(text, `${lang} ${id} ${p.key}`).not.toMatch(UNRENDERED);
              expect(text.length).toBeGreaterThan(0);
            }
    }
    setLanguage('vi');
  });

  it('perimCard: the perimeter is the sum of the scene sides', { timeout: 30_000 }, () => {
    for (const tier of TIERS) {
      let cards = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('meas-perimeter-polygon', seed, tier);
        if (item.story.key !== 'perimCard' && item.story.key !== 'perimCardMissing') continue;
        cards++;
        const where = `t${tier} #${seed} ${item.story.key}`;
        const scene = (item as GeoItem).scene;
        expect(scene.kind, where).toBe('side-polygon');
        if (scene.kind !== 'side-polygon') continue;
        const p = scene.sides.reduce((a, b) => a + b, 0);
        for (const s of scene.sides) {
          expect(s, `${where} card side is 5–20 cm`).toBeGreaterThanOrEqual(5);
          expect(s, `${where} card side is 5–20 cm`).toBeLessThanOrEqual(20);
        }
        expect(scene.sides[0], `${where} opposite sides are equal`).toBe(scene.sides[2]);
        expect(scene.sides[1], `${where} opposite sides are equal`).toBe(scene.sides[3]);
        if (item.story.key === 'perimCardMissing') {
          expect(Number(item.story.params?.p), `${where} story perimeter`).toBe(p);
          // R351 nit 2: the perimeter and one side are given, the other side
          // is asked — both copies of it are hidden, and it differs from the
          // shown side, so the answer is not readable off the figure.
          expect(scene.hidden, `${where} both copies of the asked side hidden`).toEqual([1, 3]);
          expect(Number(item.story.params?.a), `${where} shown side`).toBe(scene.sides[0]);
          expect(scene.sides[0], `${where} the two lengths differ`).not.toBe(scene.sides[1]);
          const answer = numericAnswer(item.steps[0] as ReasoningStep);
          expect(answer, `${where} missing side`).toBe(scene.sides[1]);
          expect(answer, `${where} missing side from the perimeter`).toBe(
            p / 2 - Number(item.story.params?.a),
          );
        } else {
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} perimeter`).toBe(p);
        }
      }
      expect(cards, `t${tier} cards drawn`).toBeGreaterThanOrEqual(200);
    }
  });

  it('rectFrame: the perimeter is 2 × (a + b) from the story', { timeout: 30_000 }, () => {
    for (const tier of TIERS) {
      let frames = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('meas-perimeter-rect', seed, tier);
        const key = item.story.key;
        if (!key.startsWith('rectFrame')) continue;
        frames++;
        const where = `t${tier} #${seed} ${key}`;
        const a = Number(item.story.params?.a);
        const b = Number(item.story.params?.b);
        if (key === 'rectFrameMixed') {
          expect(a, `${where} long side is 1–2 dm`).toBeGreaterThanOrEqual(1);
          expect(a, `${where} long side is 1–2 dm`).toBeLessThanOrEqual(2);
          expect(b, `${where} short side is 5–9 cm`).toBeGreaterThanOrEqual(5);
          expect(b, `${where} short side is 5–9 cm`).toBeLessThanOrEqual(9);
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} dm → cm`).toBe(10 * a);
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} perimeter`).toBe(
            2 * (10 * a + b),
          );
          continue;
        }
        if (key === 'rectFrameBack') {
          const p = Number(item.story.params?.p);
          expect(a, `${where} length is 10–20 cm`).toBeGreaterThanOrEqual(10);
          expect(a, `${where} length is 10–20 cm`).toBeLessThanOrEqual(20);
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} half perimeter`).toBe(
            p / 2,
          );
          const width = p / 2 - a;
          expect(width, `${where} implied width is 5 cm or wider`).toBeGreaterThanOrEqual(5);
          expect(width, `${where} implied width is narrower than the length`).toBeLessThan(a);
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} width`).toBe(width);
          continue;
        }
        expect(a, `${where} length is 10–20 cm`).toBeGreaterThanOrEqual(10);
        expect(a, `${where} length is 10–20 cm`).toBeLessThanOrEqual(20);
        expect(b, `${where} width is 5 cm or wider`).toBeGreaterThanOrEqual(5);
        expect(b, `${where} width is narrower than the length`).toBeLessThan(a);
        if (tier === 1) {
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} half`).toBe(a + b);
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} perimeter`).toBe(
            2 * (a + b),
          );
        } else {
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} perimeter`).toBe(
            2 * (a + b),
          );
        }
      }
      expect(frames, `t${tier} frames drawn`).toBeGreaterThanOrEqual(200);
    }
  });

  it('tempSameDay/tempSameDays/tempDropSamePlace: same-place temperatures hold', {
    timeout: 30_000,
  }, () => {
    for (const tier of TIERS) {
      let sames = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('meas-temperature-compare', seed, tier);
        const key = item.story.key;
        if (!key.startsWith('tempSame') && key !== 'tempDropSamePlace') continue;
        sames++;
        const where = `t${tier} #${seed} ${key}`;
        const place = String(item.story.params?.place);
        const [lo, hi] = PLACE_TEMP[place] ?? [5, 40];
        const scene = (item as GeoItem).scene;
        expect(scene.kind, where).toBe('thermometers');
        if (scene.kind !== 'thermometers') continue;
        const values = scene.readings.map((r) => r.value);
        for (const v of values) {
          expect(v, `${where} reading inside the place range`).toBeGreaterThanOrEqual(lo);
          expect(v, `${where} reading inside the place range`).toBeLessThanOrEqual(hi);
        }
        if (key === 'tempSameDay') {
          const [morning, evening] = values as [number, number];
          expect(evening - morning, `${where} evening is 3–8 °C warmer`).toBeGreaterThanOrEqual(3);
          expect(evening - morning, `${where} evening is 3–8 °C warmer`).toBeLessThanOrEqual(8);
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} difference`).toBe(
            evening - morning,
          );
        }
        if (key === 'tempSameDays') {
          expect(new Set(values).size, `${where} three distinct days`).toBe(3);
          expect(
            Math.max(...values) - Math.min(...values),
            `${where} three days around one base temperature: spread ≤ 8 °C`,
          ).toBeLessThanOrEqual(8);
          const hottest = correctLabel(item.steps[0] as ReasoningStep);
          const max = Math.max(...values);
          expect(hottest?.params?.l, `${where} hottest day`).toBe(
            scene.readings[values.indexOf(max)]?.label,
          );
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} range`).toBe(
            max - Math.min(...values),
          );
        }
        if (key === 'tempDropSamePlace') {
          const [a, b, c, d] = [
            Number(item.story.params?.a),
            Number(item.story.params?.b),
            Number(item.story.params?.c),
            Number(item.story.params?.d),
          ];
          expect(values, `${where} scene matches the story`).toEqual([a, b, c, d]);
          const [dx, dy] = [a - b, c - d];
          for (const drop of [dx, dy]) {
            expect(drop, `${where} drop is 3–12 °C`).toBeGreaterThanOrEqual(3);
            expect(drop, `${where} drop is 3–12 °C`).toBeLessThanOrEqual(12);
          }
          expect(dx, `${where} the two drops differ`).not.toBe(dy);
          expect(
            Math.abs(a - c),
            `${where} noon readings one day apart: within 6 °C`,
          ).toBeLessThanOrEqual(6);
          expect(item.work, `${where} work is the two drops`).toEqual([dx, dy]);
          const bigger = correctLabel(item.steps[0] as ReasoningStep);
          expect(bigger?.params?.l, `${where} bigger drop`).toBe(dx > dy ? 'Thứ hai' : 'Thứ ba');
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} drop difference`).toBe(
            Math.abs(dx - dy),
          );
        }
      }
      expect(sames, `t${tier} same-place forms drawn`).toBeGreaterThanOrEqual(200);
    }
  });

  it('areaPaper: the areas match the cell counts', { timeout: 30_000 }, () => {
    for (const tier of TIERS) {
      let papers = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('meas-area-equal', seed, tier);
        if (!item.story.key.startsWith('areaPaper')) continue;
        papers++;
        const where = `t${tier} #${seed} ${item.story.key}`;
        const counts = cellCounts(item as GeoItem);
        expect(counts, where).not.toBeNull();
        if (!counts) continue;
        const { a, b } = counts;
        if (item.story.key === 'areaPaperBigger') {
          const label = correctLabel(item.steps[0] as ReasoningStep);
          const want = a === b ? 'sameArea' : a > b ? 'A' : 'B';
          if (want === 'sameArea') expect(label?.key, `${where} equal`).toBe('sameArea');
          else expect(label?.params?.l, `${where} bigger sheet`).toBe(want);
        }
        if (item.story.key === 'areaPaperBiggerDiff') {
          expect(a, `${where} A is bigger`).toBeGreaterThan(b);
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} difference`).toBe(a - b);
        }
        if (item.story.key === 'areaPaperEqual') {
          expect(a, `${where} both sheets have the same count`).toBe(b);
          expect(correctLabel(item.steps[0] as ReasoningStep)?.key, `${where} equal`).toBe(
            'sameArea',
          );
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} area`).toBe(a);
        }
      }
      expect(papers, `t${tier} paper forms drawn`).toBeGreaterThanOrEqual(200);
    }
  });

  it('rectAreaPaper: the area is a × b', { timeout: 30_000 }, () => {
    for (const tier of TIERS) {
      let papers = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('meas-area-rect', seed, tier);
        if (!item.story.key.startsWith('rectAreaPaper') && item.story.key !== 'rectPaperCut')
          continue;
        papers++;
        const where = `t${tier} #${seed} ${item.story.key}`;
        const a = Number(item.story.params?.a);
        const b = Number(item.story.params?.b);
        expect(a, `${where} length is 3–10 cm`).toBeGreaterThanOrEqual(3);
        expect(a, `${where} length is 3–10 cm`).toBeLessThanOrEqual(10);
        expect(b, `${where} width is 2 cm or wider`).toBeGreaterThanOrEqual(2);
        expect(b, `${where} width is narrower than the length`).toBeLessThan(a);
        if (item.story.key === 'rectPaperCut') {
          const c = Number(item.story.params?.c);
          expect(c, `${where} cut side`).toBeGreaterThanOrEqual(1);
          expect(c, `${where} cut side is narrower than the width`).toBeLessThan(b);
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} paper area`).toBe(a * b);
          expect(numericAnswer(item.steps[1] as ReasoningStep), `${where} cut area`).toBe(c * c);
          expect(numericAnswer(item.steps[2] as ReasoningStep), `${where} left area`).toBe(
            a * b - c * c,
          );
        } else {
          expect(numericAnswer(item.steps[0] as ReasoningStep), `${where} area`).toBe(a * b);
        }
      }
      expect(papers, `t${tier} paper forms drawn`).toBeGreaterThanOrEqual(200);
    }
  });
});
