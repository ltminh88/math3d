// Seed-equal guard (Math plan Phase 11): splitting the midpoint/circle file must not move
// a single draw, and the 3D boards (valley, workshop) keep drawing the legacy items while
// the dialog gains forms. Each skill's items for tiers 1–3 and seeds 0–99 are hashed; the
// pins were measured on main before Phase 11. A skill that gains a form (one pickForm
// draw) changes its dialog pin in the same commit, on purpose.
import { describe, expect, it } from 'vitest';
import { mulberry32, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import {
  MEASUREMENT_SKILLS,
  measurementItemForSkill,
  workshopItemForSkill,
} from '../measurement/measurement-item-for-skill';
import {
  GEOMETRY_SKILLS,
  geometryItemForSkill,
  POINT_PATH_SKILLS,
  valleyItemForSkill,
} from './geometry-item-for-skill';

type Draw = (id: string, rng: Rng, tier: SkillTier) => unknown;

function digest(draw: Draw, skillId: string): string {
  let h = 0x811c9dc5;
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 100; seed++) {
      const text = JSON.stringify(draw(skillId, mulberry32(seed), tier));
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const BEFORE_P11: Readonly<Record<string, string>> = {
  'geo-midpoint': '1bfa994b',
  'geo-midpoint-length': '5cfe02cf',
  'geo-circle-parts': '574b6cad',
  'geo-radius-diameter': '1d8583d5',
  'geo-right-angle': 'c38b7a35',
  'geo-count-right-angles': '97524975',
  'geo-shape-classify': '65e24dfd',
  'geo-shape-count': '7ee6ce83',
  'geo-solid-identify': 'a68d03bf',
  'geo-solid-parts': '54cf96fc',
  'geo-polyline-length': '57d11491',
  'geo-collinear': 'b4d8f45f',
  'meas-ruler-read': '7541a2cb',
  'meas-mm-convert': '2faf3fb7',
  'meas-gram': '37e2008b',
  'meas-gram-calc': 'dd39febf',
  'meas-ml': 'ac2e1f61',
  'meas-ml-calc': '881a1499',
  'meas-temperature': 'c16f4de2',
  'meas-temperature-compare': '6d1cd862',
  'meas-perimeter-polygon': 'fdea8c11',
  'meas-perimeter-rect': '566dc0c4',
  'meas-perimeter-square': '990f4673',
  'meas-area-count': '4ed90a0c',
  'meas-area-equal': 'c3e30316',
  'meas-area-rect': '6511db39',
  'meas-area-square': '9c031cad',
  'meas-wp-fence': '74445072',
};

/** Phase 11 re-pins on purpose: these skills gained dialog forms (one pickForm draw). */
const P11_DIALOG: Readonly<Record<string, string>> = {
  'geo-radius-diameter': 'a1a7ebf2',
  'geo-shape-classify': '1483091c',
  'geo-solid-identify': 'abbeb56f',
  'meas-area-count': 'af37b0d8',
  // Question-variety M4 (T29): dialog-only measuring-child situation.
  'meas-ruler-read': '862f1c8e',
  'meas-mm-convert': 'a2b21d12',
  // Question-variety M3 (T29): dialog-only second situations.
  'geo-circle-parts': 'dc5be7b8',
  'geo-right-angle': '65126274',
  'geo-count-right-angles': '310f4007',
  'geo-shape-count': 'e0ec6bf2',
  'geo-collinear': '578e1edf',
  'meas-perimeter-polygon': '6ed26ecd',
  'meas-perimeter-rect': '82a9528a',
  'meas-wp-fence': '9b9b6e69',
  'meas-temperature-compare': '0d566db5',
  'meas-area-equal': '216a4f32',
  'meas-area-rect': '09fc2bae',
};

const dialogPin = (id: string) => P11_DIALOG[id] ?? BEFORE_P11[id];

describe('geometry + measurement seed-equal (Math Phase 11)', () => {
  it('every skill is pinned', () => {
    expect(Object.keys(BEFORE_P11).sort()).toEqual(
      [...GEOMETRY_SKILLS, ...POINT_PATH_SKILLS, ...MEASUREMENT_SKILLS].sort(),
    );
  });

  it('the dialog draws match their pins (forms re-pinned on purpose)', () => {
    for (const id of [...GEOMETRY_SKILLS, ...POINT_PATH_SKILLS])
      expect(digest(geometryItemForSkill, id), id).toBe(dialogPin(id));
    for (const id of MEASUREMENT_SKILLS)
      expect(digest(measurementItemForSkill, id), id).toBe(dialogPin(id));
  });

  it('the valley and the workshop keep every pre-Phase-11 draw', () => {
    for (const id of GEOMETRY_SKILLS)
      expect(digest(valleyItemForSkill, id), id).toBe(BEFORE_P11[id]);
    for (const id of MEASUREMENT_SKILLS)
      expect(digest(workshopItemForSkill, id), id).toBe(BEFORE_P11[id]);
  });
});
