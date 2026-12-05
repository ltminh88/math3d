// Buying a real reward with E (S2/S3) from the shop panel: ask, confirm or cancel. The parent
// card shows on success. Returns the panel's next view patch and the element to focus.
import { gameState } from '../ui/game-state';
import { refreshHud } from '../ui/hud';
import type { RealReward } from './real-rewards';
import type { GiftStep } from './shop-gift-actions';
import { buyRealReward, rewardWeekState, type ShopStore } from './shop-purchase-flow';
import { realRewardName, tshop } from './shop-strings';

/** The main action button of a shop card. */
export const cardFocus = (id: string): string => `[data-card="${id}"] .shop-action`;

export async function rewardBuyStep(
  store: ShopStore,
  action: string,
  reward: RealReward,
): Promise<GiftStep | undefined> {
  const focus = cardFocus(reward.id);
  if (action === 'cancel') return { patch: { confirming: undefined, message: '' }, focus };
  if (action === 'ask') {
    if (rewardWeekState(store.getSnapshot(), Date.now()).status === 'bought-this-week')
      return { patch: { message: tshop('rewardAlreadyThisWeek') }, focus };
    const missing = Math.max(0, reward.price - store.getSnapshot().wallet.eCoins);
    if (missing > 0) return { patch: { message: tshop('rewardNotEnoughE', { missing }) }, focus };
    return {
      patch: { confirming: reward.id, message: '' },
      focus: `[data-card="${reward.id}"] [data-action="buy"]`,
    };
  }
  if (action !== 'buy') return undefined;
  const result = await buyRealReward(store, reward, Date.now());
  if (result.ok) {
    gameState.progress.eCoins = Math.max(0, gameState.progress.eCoins - reward.price);
    refreshHud();
    return {
      patch: {
        confirming: undefined,
        message: tshop('rewardBought', { name: realRewardName(reward.id) }),
        boughtReward: { id: reward.id, at: Date.now() },
      },
      focus,
    };
  }
  const message =
    result.reason === 'already-this-week'
      ? tshop('rewardAlreadyThisWeek')
      : tshop('rewardNotEnoughE', { missing: result.missing });
  return { patch: { confirming: undefined, message }, focus };
}
