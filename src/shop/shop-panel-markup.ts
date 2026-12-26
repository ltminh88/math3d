// Markup of the shop panel (inside the shared recovered dialog): wallet line, one tab per slot,
// item cards with price/state/action, an inline buy confirmation and a polite status line.
// Static strings only: every text comes from the shop string table or the catalog.
import { formatNumber } from '../numbers/numbers-format';
import type { GameSnapshot } from '../store/progress-repository';
import { icon } from '../ui/icons';
import {
  COSMETIC_SLOTS,
  type CosmeticItem,
  type CosmeticSlot,
  itemsInSlot,
} from './cosmetic-catalog';
import { REAL_REWARDS, type RealReward, realRewardById } from './real-rewards';
import { weekStartDayNumber } from './reward-week';
import { tgift } from './shop-gift-strings';
import { giftScreenHtml, giftsCardHtml, type ParentPinSummary } from './shop-gifts-markup';
import type { PinEntry } from './shop-pin-entry-flow';
import { itemState, rewardWeekState } from './shop-purchase-flow';
import { cosmeticName, realRewardName, tshop } from './shop-strings';

export type ShopTab = CosmeticSlot | 'rewards';
export const SHOP_TABS: readonly ShopTab[] = [...COSMETIC_SLOTS, 'rewards'];

export interface ShopView {
  readonly tab: ShopTab;
  /** Item whose buy confirmation is showing. */
  readonly confirming: string | undefined;
  /** Real reward whose card asks a parent to set a PIN before buying. */
  readonly pinNeededFor?: string;
  readonly message: string;
  /** Reward just bought this visit: the parent card shows until the tab changes.
   * After a reload the stored week record shows the card instead (R221.3). */
  readonly boughtReward?: { id: string; at: number };
  /** 'gifts': the full gift history replaces the shelf. */
  readonly mode?: 'shop' | 'gifts';
  /** The parent-PIN keypad, drawn over the current mode until it finishes or is cancelled. */
  readonly pin?: PinEntry;
  /** The "forgot PIN" confirmation step. */
  readonly forgotConfirm?: boolean;
}

/** Verb for using / removing an item of `slot` (outfits are worn, decor is placed). */
export const useVerb = (slot: CosmeticSlot): string =>
  slot === 'village-decor' ? tshop('place') : tshop('wear');
export const removeVerb = (slot: CosmeticSlot): string =>
  slot === 'village-decor' ? tshop('putAway') : tshop('takeOff');

const action = (name: string, item: { id: string }, label: string, cls = 'secondary') =>
  `<button type="button" class="${cls} shop-action" data-action="${name}" data-item="${item.id}">${label}</button>`;

function cardActions(item: CosmeticItem, snapshot: GameSnapshot, view: ShopView): string {
  const state = itemState(item, snapshot);
  if (state === 'equipped') return action('unequip', item, removeVerb(item.slot));
  if (state === 'owned') return action('equip', item, useVerb(item.slot), 'primary');
  if (view.confirming === item.id) {
    const question = tshop('confirm', {
      name: cosmeticName(item.id),
      price: formatNumber(item.price),
    });
    return `<p class="shop-confirm">${question}</p><div class="shop-confirm-actions">${action('buy', item, tshop('confirmYes'), 'primary')}${action('cancel', item, tshop('confirmNo'), 'text-button')}</div>`;
  }
  return action(
    'ask',
    item,
    `${tshop('buy')} · ${tshop('price', { price: formatNumber(item.price) })}`,
  );
}

function cardHtml(item: CosmeticItem, snapshot: GameSnapshot, view: ShopView): string {
  const state = itemState(item, snapshot);
  const badge =
    state === 'equipped'
      ? `<em class="shop-badge equipped">${icon('check')} ${tshop('stateEquipped')}</em>`
      : state === 'owned'
        ? `<em class="shop-badge">${tshop('stateOwned')}</em>`
        : `<em class="shop-price">${icon('coin')} ${tshop('price', { price: formatNumber(item.price) })}</em>`;
  return `<li class="shop-card" data-card="${item.id}" data-state="${state}"><strong>${cosmeticName(item.id)}</strong>${badge}<div class="shop-card-actions">${cardActions(item, snapshot, view)}</div></li>`;
}

const tabHtml = (tab: ShopTab, active: boolean): string =>
  `<button type="button" role="tab" id="shop-tab-${tab}" class="shop-tab" data-tab="${tab}" aria-selected="${active}" aria-controls="shop-items" tabindex="${active ? 0 : -1}">${tshop(`tab-${tab}`)}</button>`;

function rewardCardActions(
  reward: RealReward,
  snapshot: GameSnapshot,
  view: ShopView,
  now: number,
): string {
  if (rewardWeekState(snapshot, now).status === 'bought-this-week') return '';
  if (view.confirming === reward.id) {
    const question = tshop('rewardConfirm', {
      name: realRewardName(reward.id),
      price: formatNumber(reward.price),
    });
    return `<p class="shop-confirm">${question}</p><div class="shop-confirm-actions">${action('buy', reward, tshop('confirmYes'), 'primary')}${action('cancel', reward, tshop('confirmNo'), 'text-button')}</div>`;
  }
  if (view.pinNeededFor === reward.id) {
    return `<p class="shop-confirm">${tgift('pinNeeded')}</p><p class="shop-confirm">${tgift('pinNeededLine')}</p><div class="shop-confirm-actions">${action('pin-set-for-buy', reward, tgift('setPin'), 'primary')}${action('cancel', reward, tshop('confirmNo'), 'text-button')}</div>`;
  }
  return action(
    'ask',
    reward,
    `${tshop('buy')} · ${tshop('priceE', { price: formatNumber(reward.price) })}`,
  );
}

function rewardCardHtml(
  reward: RealReward,
  snapshot: GameSnapshot,
  view: ShopView,
  now: number,
): string {
  const bought = rewardWeekState(snapshot, now).status === 'bought-this-week';
  const state = bought ? 'too-expensive' : 'affordable';
  return `<li class="shop-card" data-card="${reward.id}" data-state="${state}"><strong>${reward.emoji} ${realRewardName(reward.id)}</strong><em class="shop-price"><span class="coin-e">${icon('coinE')}</span> ${tshop('priceE', { price: formatNumber(reward.price) })}</em><div class="shop-card-actions">${rewardCardActions(reward, snapshot, view, now)}</div></li>`;
}

const parentCardHtml = (snapshot: GameSnapshot, view: ShopView, now: number): string => {
  // R221.3: the card survives a reload — the stored week record says which reward, when.
  // The just-bought reward wins while this visit lasts; otherwise the stored one shows
  // while its week is still used.
  const stored =
    snapshot.rewardWeekStart !== undefined &&
    snapshot.rewardWeekStart >= weekStartDayNumber(now) &&
    snapshot.lastRewardPurchase
      ? snapshot.lastRewardPurchase
      : undefined;
  const bought = view.boughtReward ?? (stored ? { id: stored.rewardId, at: stored.at } : undefined);
  if (!bought || !realRewardById(bought.id)) return '';
  const date = new Date(bought.at).toLocaleDateString('vi-VN');
  return `<section class="reward-parent-card" role="status"><h3>${tshop('rewardParentTitle')}</h3><p class="reward-parent-name">${realRewardName(bought.id)}</p><p>${tshop('rewardParentLine', { name: realRewardName(bought.id), date })}</p></section>`;
};

const statusHtml = (message: string): string =>
  `<p id="shop-status" class="shop-status" role="status" aria-live="polite">${message}</p>`;

export function shopPanelHtml(
  snapshot: GameSnapshot,
  view: ShopView,
  now: number,
  parent: ParentPinSummary = { hasPin: false, resets: [] },
): string {
  const screen = giftScreenHtml(snapshot, view, parent, statusHtml(view.message));
  if (screen) return `<div class="shop-panel">${screen}</div>`;
  const tabs = SHOP_TABS.map((tab) => tabHtml(tab, tab === view.tab)).join('');
  const week = rewardWeekState(snapshot, now);
  const limit =
    view.tab === 'rewards' && week.status === 'bought-this-week'
      ? `<p class="shop-reward-limit">${tshop('rewardNextWeek', { days: week.daysLeft })}</p>`
      : '';
  const cards =
    view.tab === 'rewards'
      ? REAL_REWARDS.map((reward) => rewardCardHtml(reward, snapshot, view, now)).join('')
      : itemsInSlot(view.tab)
          .map((item) => cardHtml(item, snapshot, view))
          .join('');
  return `<div class="shop-panel"><div class="dialog-eyebrow">${tshop('eyebrow')}</div><p class="dialog-copy">${tshop('intro')}</p><p id="shop-wallet" class="shop-wallet"><span class="coin-t">${icon('coinT')}</span> ${tshop('walletT', { coins: formatNumber(snapshot.wallet.coins) })} <span aria-hidden="true">·</span> <span class="coin-e">${icon('coinE')}</span> ${tshop('walletE', { ecoins: formatNumber(snapshot.wallet.eCoins) })}</p>${parentCardHtml(snapshot, view, now)}<div class="shop-tabs" role="tablist" aria-label="${tshop('tabsLabel')}">${tabs}</div>${limit}${view.tab === 'rewards' ? giftsCardHtml(snapshot.rewardLog ?? []) : ''}<ul id="shop-items" class="shop-items" role="tabpanel" aria-labelledby="shop-tab-${view.tab}">${cards}</ul>${statusHtml(view.message)}</div>`;
}
