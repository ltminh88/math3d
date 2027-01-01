// Cross-family dispatcher (phase 00, extended in phase 02): one skill id + rng + tier -> the
// item its family generates. Reasoning items have no scene and render in the shared dialog;
// geometry and measurement items carry a scene, which renders only when a dialog scene
// renderer covers its kind (phase 04 registers them all; a kind without one stays filtered).
// The six new families (numbers, arithmetic, fractions, time, money, data) have empty
// GENERATORS until their phases land, so no id dispatches to them yet — but the wiring is
// here, so adding a skill means editing one family folder only.

import type { Ladder } from '../arithmetic/add-sub-pair-pickers';
import { arithmeticItemForSkill, isArithmeticSkill } from '../arithmetic/arithmetic-item-for-skill';
import { dataItemForSkill, isDataSkill } from '../data/data-item-for-skill';
import { fractionItemForSkill, isFractionSkill } from '../fractions/fraction-item-for-skill';
import { geometryItemForSkill, isGeometrySkill } from '../geometry/geometry-item-for-skill';
import { grade1ItemForSkill, isGrade1Skill } from '../grade1/grade1-item-for-skill';
import { hasGrade1Picture } from '../grade1/pictures/grade1-picture-registry';
import type { Rng } from '../learning/seeded-rng';
import { type SkillFamily, skillEntry } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { isLengthSkill, lengthItemForSkill } from '../measurement/length-item-for-skill';
import {
  isMeasurementSkill,
  measurementItemForSkill,
} from '../measurement/measurement-item-for-skill';
import { isMoneySkill, moneyItemForSkill } from '../money/money-item-for-skill';
import { isNumberSkill, numberItemForSkill } from '../numbers/number-item-for-skill';
import { isReasoningSkill, reasoningItemForSkill } from '../reasoning/reasoning-item-for-skill';
import type { Misconception } from '../reasoning/reasoning-types';
import { STEP_KIT_FIXTURE_ID, stepKitFixtureItem } from '../reasoning/step-kit-fixture';
import { isTimeSkill, timeItemForSkill } from '../time/time-item-for-skill';
import { hasSceneRenderer } from '../ui/dialog-scenes/dialog-scene-registry';
import { isVietSkill, vietItemForSkill } from '../viet1/viet-item-for-skill';
import { isViet3Skill, viet3ItemForSkill } from '../viet3/viet3-item-for-skill';
import type { PracticeItem } from './practice-scene';

/** Options for one item draw (Phase 5B quick check). */
export interface ItemDrawOptions {
  /** Bugs the drawn item must offer as a wrong option; the first one wins. */
  readonly forcedBugs?: readonly Misconception[];
  /** Add/sub only: the ladder step (T0–T4) the pair is drawn from. */
  readonly ladder?: Ladder;
}

/** The skill's family, read from the catalog — never from the id prefix. */
export function familyOfSkill(id: string): SkillFamily | undefined {
  return skillEntry(id)?.family;
}

/** Pure and deterministic for a seeded `rng`; throws only for unknown ids. */
export function itemForSkill(
  id: string,
  rng: Rng,
  tier: SkillTier,
  options?: ItemDrawOptions,
): PracticeItem {
  // Dev-only fixture (boost 2B): the step-kit e2e spec mounts it to drive the
  // order + match kinds. Never in production builds, never in the catalog.
  if (id === STEP_KIT_FIXTURE_ID && import.meta.env.MODE === 'test') return stepKitFixtureItem();
  if (isGrade1Skill(id)) return grade1ItemForSkill(id, rng, tier);
  if (isVietSkill(id)) return vietItemForSkill(id, rng, tier);
  if (isViet3Skill(id)) return viet3ItemForSkill(id, rng, tier);
  if (isReasoningSkill(id)) return reasoningItemForSkill(id, rng, tier);
  if (isGeometrySkill(id)) return geometryItemForSkill(id, rng, tier);
  if (isLengthSkill(id)) return lengthItemForSkill(id, rng, tier, undefined, options);
  if (isMeasurementSkill(id)) return measurementItemForSkill(id, rng, tier);
  if (isNumberSkill(id)) return numberItemForSkill(id, rng, tier);
  if (isArithmeticSkill(id)) return arithmeticItemForSkill(id, rng, tier, options);
  if (isFractionSkill(id)) return fractionItemForSkill(id, rng, tier);
  if (isTimeSkill(id)) return timeItemForSkill(id, rng, tier);
  if (isMoneySkill(id)) return moneyItemForSkill(id, rng, tier);
  if (isDataSkill(id)) return dataItemForSkill(id, rng, tier);
  throw new Error(`practice: no generator for skill "${id}"`);
}

/**
 * True when the item can be shown in the shared dialog — judged on the ITEM, never on
 * the skill's family (phase 04, le 21/11 11:01): an item with no scene always renders
 * (e.g. a number-entry arithmetic item); a scene item renders exactly when its kind
 * has a renderer (the lookup defaults to the dialog scene registry; a stub keeps this
 * pure in node tests). A scene item without a renderer is dropped, never a blank
 * picture. Unknown ids never reach here — the call site drops them (itemForSkill
 * throws for them) instead of asking this function about an id.
 */
export function dialogRenderable(
  item: PracticeItem,
  hasRenderer: (kind: string) => boolean = (kind) =>
    hasGrade1Picture(kind) || hasSceneRenderer(kind),
): boolean {
  return item.scene === undefined || hasRenderer(item.scene.kind);
}
