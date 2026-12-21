// What each button of the gift card, the gift history and the PIN keypad does, as a view patch
// for the shop panel. A delivery step runs only after the parent PIN is right; the store
// re-checks the status inside its own write, so a step another tab made is reported as stale.
import type { GameStore } from '../store/game-store-api';
import type { ParentPinAccess } from '../store/parent-pin-settings';
import { nextStatus, type RewardStatus } from '../store/reward-log';
import { tgift } from './shop-gift-strings';
import { giftName, giftStatusLabel } from './shop-gifts-markup';
import type { ShopView } from './shop-panel-markup';
import {
  type PinEntry,
  type PinIntent,
  type PinNotice,
  pressPinKey,
  startPinEntry,
  submitPin,
} from './shop-pin-entry-flow';

export type GiftStore = Pick<GameStore, 'getSnapshot' | 'advanceRewardEntry'>;
export interface GiftContext {
  store: GiftStore;
  pin: ParentPinAccess;
}
/** The patch for the panel view, and the element (selector) to focus after the render. */
export interface GiftStep {
  patch: Partial<ShopView>;
  focus?: string;
}
export type GiftActionData = { item?: string; from?: string; digit?: string };

const GIFT_ACTIONS = new Set([
  'gift-history',
  'gift-back',
  'gift-advance',
  'pin-set-for-buy',
  'pin-change',
  'digit',
  'pin-erase',
  'pin-ok',
  'pin-cancel',
  'pin-forgot',
  'pin-forgot-yes',
  'pin-forgot-no',
]);
export const isGiftAction = (action: string): boolean => GIFT_ACTIONS.has(action);

const PIN_TITLE = '#shop-pin-title';
const HISTORY_TITLE = '#shop-gifts-title';
const STATUSES: readonly string[] = ['pending', 'given', 'used'];

/** The line under the keypad for a PIN notice; shared with the save-code import gate. */
export function pinNoticeText(notice: PinNotice | undefined): string {
  if (!notice) return '';
  if (notice.kind === 'trivial') return tgift('pinTrivial');
  if (notice.kind === 'mismatch') return tgift('pinMismatch');
  if (notice.kind === 'exists') return tgift('pinExists');
  if (notice.kind === 'wrong') return tgift('pinWrong', { count: notice.triesLeft });
  return tgift('pinLocked', { seconds: notice.retryInSec });
}

const showPin = (
  pin: PinEntry,
  focus = PIN_TITLE,
  message = pinNoticeText(pin.notice),
): GiftStep => ({
  patch: { pin, forgotConfirm: false, message },
  focus,
});

/** After the keypad: back to the history or the shelf it was opened from. */
const leavePin = (view: ShopView, message: string): GiftStep => ({
  patch: { pin: undefined, forgotConfirm: false, pinNeededFor: undefined, message },
  focus: view.mode === 'gifts' ? HISTORY_TITLE : undefined,
});

async function finish(
  ctx: GiftContext,
  view: ShopView,
  intent: PinIntent,
  pinWasSet: boolean,
): Promise<GiftStep> {
  if (intent.kind === 'change')
    return { ...leavePin(view, tgift('pinSaved')), focus: HISTORY_TITLE };
  // The shop never starts a plain confirmation; it belongs to the save-code import gate.
  if (intent.kind === 'confirm') return leavePin(view, pinWasSet ? tgift('pinSaved') : '');
  // The first PIN is set: back to the reward card, where the child buys as usual.
  if (intent.kind === 'set-for-buy')
    return {
      ...leavePin(view, pinWasSet ? tgift('pinSaved') : ''),
      focus: `[data-card="${intent.rewardId}"] .shop-action`,
    };
  const entry = ctx.store.getSnapshot().rewardLog?.find((e) => e.entryId === intent.entryId);
  const result = await ctx.store.advanceRewardEntry(intent.entryId, intent.from);
  const next = nextStatus(intent.from);
  const done =
    !result.ok || !entry || !next
      ? tgift('stale')
      : tgift('advanced', { name: giftName(entry.rewardId), status: giftStatusLabel(next) });
  return leavePin(view, pinWasSet ? `${tgift('pinSaved')} ${done}` : done);
}

export async function runGiftAction(
  ctx: GiftContext,
  view: ShopView,
  action: string,
  data: GiftActionData,
): Promise<GiftStep> {
  const pin = view.pin;
  switch (action) {
    case 'gift-history':
      return { patch: { mode: 'gifts', message: '' }, focus: HISTORY_TITLE };
    case 'gift-back':
      return { patch: { mode: 'shop', message: '' }, focus: '#shop-tab-rewards' };
    case 'gift-advance': {
      if (!data.item || !STATUSES.includes(data.from ?? '')) return { patch: {} };
      const intent: PinIntent = {
        kind: 'advance',
        entryId: data.item,
        from: data.from as RewardStatus,
      };
      return showPin(startPinEntry(intent, ctx.pin));
    }
    case 'pin-set-for-buy': {
      if (!data.item) return { patch: {} };
      // A PIN appeared meanwhile (another tab): just return to the card to buy as usual.
      if (ctx.pin.hasPin())
        return {
          patch: { pinNeededFor: undefined, message: '' },
          focus: `[data-card="${data.item}"] .shop-action`,
        };
      return showPin(startPinEntry({ kind: 'set-for-buy', rewardId: data.item }, ctx.pin));
    }
    case 'pin-change':
      return showPin(startPinEntry({ kind: 'change' }, ctx.pin));
    case 'digit':
      return pin
        ? showPin(pressPinKey(pin, data.digit ?? ''), `[data-digit="${data.digit}"]`)
        : { patch: {} };
    case 'pin-erase':
      return pin ? showPin(pressPinKey(pin, 'erase'), '.pin-erase') : { patch: {} };
    case 'pin-ok': {
      if (!pin) return { patch: {} };
      const step = submitPin(pin, ctx.pin);
      if ('entry' in step) return showPin(step.entry);
      return finish(ctx, view, step.done, step.pinWasSet);
    }
    case 'pin-cancel': {
      const step = leavePin(view, '');
      return pin?.intent.kind === 'set-for-buy'
        ? { ...step, focus: `[data-card="${pin.intent.rewardId}"] .shop-action` }
        : step;
    }
    case 'pin-forgot':
      return { patch: { forgotConfirm: true, message: '' }, focus: PIN_TITLE };
    case 'pin-forgot-no':
      return {
        patch: { forgotConfirm: false, message: '' },
        focus: pin ? PIN_TITLE : HISTORY_TITLE,
      };
    case 'pin-forgot-yes': {
      ctx.pin.reset();
      const next = startPinEntry(pin?.intent ?? { kind: 'change' }, ctx.pin);
      return showPin(next, PIN_TITLE, tgift('forgotDone'));
    }
    default:
      return { patch: {} };
  }
}
