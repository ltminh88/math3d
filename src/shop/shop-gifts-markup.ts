// Markup of the real-gift delivery screens: the "Quà của bé" card on the rewards tab, the full
// gift history (with every parent-PIN reset of the device), and the dispatcher that swaps the
// shelf for the history, the PIN keypad or the forgot-PIN step. Static strings only.
import type { GameSnapshot } from '../store/progress-repository';
import { nextStatus, type RewardLogEntry, type RewardStatus } from '../store/reward-log';
import { realRewardById } from './real-rewards';
import { tgift } from './shop-gift-strings';
import type { ShopView } from './shop-panel-markup';
import { forgotButtonHtml, forgotConfirmHtml, pinScreenHtml } from './shop-pin-markup';
import { realRewardName } from './shop-strings';

export interface ParentPinSummary {
  hasPin: boolean;
  /** Reset times of the device PIN, oldest first. */
  resets: readonly number[];
}

/** Rows on the gift card: the newest gifts not yet used up. */
export const GIFT_CARD_ROWS = 3;

export const giftStatusLabel = (status: RewardStatus): string => tgift(`status-${status}`);

export function giftName(rewardId: string): string {
  const reward = realRewardById(rewardId);
  return reward ? `${reward.emoji} ${realRewardName(rewardId)}` : rewardId;
}

const day = (t: number): string => new Date(t).toLocaleDateString('vi-VN');
const dateTime = (t: number): string =>
  new Date(t).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });

function stepButton(entry: RewardLogEntry): string {
  if (entry.status === 'used') return '';
  const label = entry.status === 'pending' ? tgift('stepGive') : tgift('stepUse');
  return `<button type="button" class="primary gift-step" data-action="gift-advance" data-item="${entry.entryId}" data-from="${entry.status}">${label}</button>`;
}

function giftRowHtml(entry: RewardLogEntry, allStamps: boolean): string {
  const stamps = [tgift('boughtOn', { date: day(entry.at) })];
  if (allStamps && entry.givenAt !== undefined)
    stamps.push(tgift('givenOn', { date: day(entry.givenAt) }));
  if (allStamps && entry.usedAt !== undefined)
    stamps.push(tgift('usedOn', { date: day(entry.usedAt) }));
  return `<li class="gift-row" data-gift="${entry.entryId}" data-status="${entry.status}"><div class="gift-text"><strong class="gift-name">${giftName(entry.rewardId)}</strong><span class="gift-meta">${stamps.join(' · ')}</span></div><em class="gift-status">${giftStatusLabel(entry.status)}</em>${stepButton(entry)}</li>`;
}

const resetRowHtml = (at: number): string =>
  `<li class="gift-row gift-reset" data-reset="${at}">${tgift('pinResetLine', { time: dateTime(at) })}</li>`;

export function giftsCardHtml(log: readonly RewardLogEntry[]): string {
  const open = log.filter((e) => e.status !== 'used').slice(0, GIFT_CARD_ROWS);
  const body = open.length
    ? `<ul class="gift-list">${open.map((e) => giftRowHtml(e, false)).join('')}</ul>`
    : `<p class="gift-empty">${tgift('cardEmpty')}</p>`;
  return `<section class="gifts-card" aria-labelledby="shop-gift-card-title"><div class="gifts-head"><h3 id="shop-gift-card-title">${tgift('cardTitle')}</h3><button type="button" class="secondary gift-history-open" data-action="gift-history" data-item="gifts">${tgift('historyOpen')}</button></div>${body}</section>`;
}

export function giftHistoryHtml(
  log: readonly RewardLogEntry[],
  parent: ParentPinSummary,
  status = '',
): string {
  const rows = [
    ...log.map((e) => ({ at: e.at, html: giftRowHtml(e, true) })),
    ...parent.resets.map((at) => ({ at, html: resetRowHtml(at) })),
  ].sort((a, b) => b.at - a.at);
  const body = rows.length
    ? `<ul class="gift-list">${rows.map((r) => r.html).join('')}</ul>`
    : `<p class="gift-empty">${tgift('historyEmpty')}</p>`;
  const pinLabel = parent.hasPin ? tgift('changePin') : tgift('setPin');
  const pinActions = `<div class="gift-pin-actions"><button type="button" class="secondary" data-action="pin-change" data-item="pin">${pinLabel}</button>${parent.hasPin ? forgotButtonHtml() : ''}</div>`;
  return `<section class="gift-history" aria-labelledby="shop-gifts-title"><div class="gifts-head"><h3 id="shop-gifts-title" tabindex="-1">${tgift('historyTitle')}</h3><button type="button" class="secondary" data-action="gift-back" data-item="gifts">${tgift('back')}</button></div>${body}${pinActions}${status}</section>`;
}

/** What the PIN unlocks, in one line above the keypad. */
function pinContext(snapshot: GameSnapshot, view: ShopView): string {
  const intent = view.pin?.intent;
  if (intent?.kind === 'set-for-buy') return tgift('pinNeededLine');
  if (intent?.kind !== 'advance') return tgift('pinForChange');
  const entry = snapshot.rewardLog?.find((e) => e.entryId === intent.entryId);
  const next = nextStatus(intent.from);
  if (!entry || !next) return '';
  return tgift('pinForStep', { status: giftStatusLabel(next), name: giftName(entry.rewardId) });
}

/** The screen that replaces the shelf, or undefined when the shelf shows. */
export function giftScreenHtml(
  snapshot: GameSnapshot,
  view: ShopView,
  parent: ParentPinSummary,
  status: string,
): string | undefined {
  if (view.forgotConfirm) return forgotConfirmHtml(status);
  if (view.pin) return pinScreenHtml(view.pin, pinContext(snapshot, view), status);
  if (view.mode === 'gifts') return giftHistoryHtml(snapshot.rewardLog ?? [], parent, status);
  return undefined;
}
