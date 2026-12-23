// Which fact keys the shared practice dialog can show.
import { type FactKey, isSkillKey, parseKey } from '../learning/fact-key';
import { mulberry32 } from '../learning/seeded-rng';
import { skillTierOf } from '../learning/skill-tiers';
import { dialogRenderable, familyOfSkill, itemForSkill } from '../practice/item-for-skill';
import { isEnglishKeyRenderable } from './practice-run-english-step';

/**
 * True when one fact key can be shown in the shared dialog — judged on the ITEM, never
 * on the skill's family (phase 04, le 21/11 11:01): a table fact always renders (the quiz
 * dialog); a skill renders when its generated item has no scene, or its scene kind has
 * a renderer. An unknown id throws in itemForSkill and is dropped, never breaking the
 * dialog open. Daily filters its pool with this; lesson planning passes it per key.
 */
export function isKeyRenderable(key: FactKey, box: number): boolean {
  if (!isSkillKey(key)) return true;
  const parsed = parseKey(key);
  const id = parsed?.op === 'skill' ? parsed.id : '';
  // English Island (Phase 6): an English skill renders when its generator can
  // build an item for it from its home unit (practice-run-english-step.ts).
  if (familyOfSkill(id) === 'english') return isEnglishKeyRenderable(id, box);
  try {
    const item = itemForSkill(id, mulberry32(0), skillTierOf({ box }));
    return dialogRenderable(item);
  } catch {
    return false;
  }
}
