// Test builds only: mount one skill item's scene picture into the open
// practice dialog's `.daily-scene`, drawn by the same renderer the dialog
// uses, so a spec can measure the picture's labels in place. Returns the
// scene kind, or null when the item has no picture.
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { sceneAsTold } from '../../measurement/scene-as-told';
import { itemForSkill } from '../../practice/item-for-skill';
import { renderScene } from '../../ui/dialog-scenes/dialog-scene-registry';

export function mountScenePicture(skillId: string, seed: number, tier: SkillTier): string | null {
  const item = itemForSkill(skillId, mulberry32(seed), tier);
  if (!item.scene) return null;
  const svg = renderScene(sceneAsTold(item) ?? item.scene);
  const host = document.querySelector('#dialog-content .daily-scene');
  if (!svg || !host) return null;
  host.replaceChildren(svg);
  return item.scene.kind;
}
