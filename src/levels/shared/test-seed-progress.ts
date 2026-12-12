// Test builds only: seeds the progress store for e2e specs. Split out of the
// test debug hook so that file does not keep growing.
import { BRIDGE_SEGMENTS } from '../../config/world-constants';
import type { DeltaLevel } from '../../learning/learning-types';
import { questCompleteDelta } from '../../quiz/quiz-answer-batch';
import { cosmeticById } from '../../shop/cosmetic-catalog';
import { newId } from '../../store/new-id';
import { progressViewFromSnapshot } from '../../store/store-to-save-v1';
import { gameState } from '../../ui/game-state';
import { connectedStore, flushProgress } from '../../ui/progress-sync';
import { renderProgress } from '../../ui/render-progress';
import { refreshLevelGates } from './level-gates';

export interface SeedProgress {
  /** Mark the bridge quest built and completed. */
  bridgeComplete?: boolean;
  /**
   * Mark the bridge quest already crossed once (no quest-complete dialog on
   * the next crossing): the real post-quest state, e.g. for a westward
   * tap-to-move test — the dialog only fires on the first east crossing.
   */
  questComplete?: boolean;
  /** Level ids to mark completed (1 star). */
  completedLevels?: readonly string[];
  /** English coins to grant (Shop Phase 2: the reward shelf pays in E). */
  eCoins?: number;
  /** Avatar outfit items owned and worn, by spot (the level player shows them). */
  wornAvatar?: Partial<Record<'head' | 'neck' | 'back', string>>;
}

export async function seedProgress(seed: SeedProgress): Promise<void> {
  const store = connectedStore();
  if (!store) throw new Error('store not connected');
  await flushProgress();
  const levels: Record<string, DeltaLevel> = {};
  if (seed.bridgeComplete) levels.bridge = { stars: 1, bestScore: 0, progress: BRIDGE_SEGMENTS };
  for (const levelId of seed.completedLevels ?? []) levels[levelId] = { stars: 1, bestScore: 0 };
  await store.commitSession({
    batchId: newId(),
    profileId: store.getSnapshot().profile.id,
    clientTs: Date.now(),
    v: 1,
    facts: {},
    levels,
    xp: 0,
    coins: 0,
    ...(seed.eCoins ? { eCoins: seed.eCoins } : {}),
  });
  if (seed.questComplete) {
    await store.commitSession(
      questCompleteDelta(store.getSnapshot().profile.id, newId(), Date.now()),
    );
  }
  if (seed.wornAvatar) {
    // Own them first, at catalogue price: equippedOf ignores worn items
    // the profile does not own, exactly as it does for a real child.
    const items = Object.values(seed.wornAvatar)
      .map((id) => cosmeticById(id))
      .filter((item) => item !== undefined);
    const price = items.reduce((sum, item) => sum + item.price, 0);
    if (price > 0) {
      await store.commitSession({
        batchId: newId(),
        profileId: store.getSnapshot().profile.id,
        clientTs: Date.now(),
        v: 1,
        facts: {},
        levels: {},
        xp: 0,
        coins: price,
      });
      for (const item of items) await store.purchaseCosmetic(item.id, item.price);
    }
    const equipped = store.getSnapshot().profile.settings.equipped;
    await store.setEquipped({ ...equipped, avatar: { ...equipped.avatar, ...seed.wornAvatar } });
  }
  gameState.progress = progressViewFromSnapshot(store.getSnapshot());
  renderProgress();
  refreshLevelGates();
}
