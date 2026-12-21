// Buying a real reward needs a parent PIN on the device first: without one, ask shows
// the "ask a parent to set a PIN" step instead of the buy confirmation, and buy refuses
// without spending E. With a PIN the buy flow is unchanged (no PIN entry while buying).
import { describe, expect, it, vi } from 'vitest';

vi.mock('../ui/hud', () => ({ refreshHud: vi.fn() }));
vi.mock('../ui/game-state', () => ({ gameState: { progress: { eCoins: 5000 } } }));

import { createParentPinAccess } from '../store/parent-pin-settings';
import type { GameSnapshot } from '../store/progress-repository';
import type { StorageLike } from '../store/settings-store';
import { type RealReward, realRewardById } from './real-rewards';
import { runGiftAction } from './shop-gift-actions';
import type { ShopView } from './shop-panel-markup';
import { rewardBuyStep } from './shop-reward-buy-steps';

const reward = realRewardById('reward-gift-20k') as RealReward;

function setup(eCoins = 5000) {
  const data = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
  const pin = createParentPinAccess(
    storage,
    () => 5000,
    () => '00112233445566778899aabbccddeeff',
  );
  const snapshot = {
    wallet: { coins: 0, eCoins },
    rewardWeekStart: undefined,
    rewardLog: [],
  } as unknown as GameSnapshot;
  const purchaseReward = vi.fn(async () => ({ ok: true as const }));
  const store = {
    getSnapshot: () => snapshot,
    purchaseReward,
    purchaseCosmetic: vi.fn(async () => ({ ok: true as const })),
    setEquipped: vi.fn(async () => undefined),
    advanceRewardEntry: vi.fn(async () => ({ ok: true as const })),
  };
  return { pin, store, purchaseReward };
}

describe('real-reward buy PIN gate', () => {
  it('ask without a PIN shows the set-PIN step, not the buy confirmation', async () => {
    const { pin, store, purchaseReward } = setup();
    const step = await rewardBuyStep(store, 'ask', reward, pin);
    expect(step?.patch.confirming).toBeUndefined();
    expect(step?.patch.pinNeededFor).toBe(reward.id);
    expect(step?.focus).toContain('pin-set-for-buy');
    expect(purchaseReward).not.toHaveBeenCalled();
  });

  it('buy without a PIN refuses and spends no E', async () => {
    const { pin, store, purchaseReward } = setup();
    const step = await rewardBuyStep(store, 'buy', reward, pin);
    expect(step?.patch.confirming).toBeUndefined();
    expect(step?.patch.pinNeededFor).toBe(reward.id);
    expect(step?.patch.boughtReward).toBeUndefined();
    expect(purchaseReward).not.toHaveBeenCalled();
  });

  it('ask with a PIN goes straight to the buy confirmation, no PIN entry', async () => {
    const { pin, store } = setup();
    pin.set('0582');
    const step = await rewardBuyStep(store, 'ask', reward, pin);
    expect(step?.patch.confirming).toBe(reward.id);
    expect(step?.patch.pinNeededFor).toBeUndefined();
  });

  it('buy with a PIN buys as before', async () => {
    const { pin, store, purchaseReward } = setup();
    pin.set('0582');
    const step = await rewardBuyStep(store, 'buy', reward, pin);
    expect(purchaseReward).toHaveBeenCalledOnce();
    expect(step?.patch.boughtReward?.id).toBe(reward.id);
  });

  it('cancel clears the set-PIN step', async () => {
    const { pin, store } = setup();
    const step = await rewardBuyStep(store, 'cancel', reward, pin);
    expect(step?.patch).toHaveProperty('pinNeededFor', undefined);
    expect(step?.patch.confirming).toBeUndefined();
  });
});

describe('setting the PIN from the buy step', () => {
  const base: ShopView = {
    tab: 'rewards',
    confirming: undefined,
    message: '',
    pinNeededFor: reward.id,
  };

  async function act(
    ctx: Parameters<typeof runGiftAction>[0],
    view: ShopView,
    action: string,
    data = {},
  ) {
    const step = await runGiftAction(ctx, view, action, { item: reward.id, ...data });
    return { view: { ...view, ...step.patch }, focus: step.focus };
  }

  it('the set-PIN button opens the keypad; setting twice returns to the reward card', async () => {
    const { pin, store, purchaseReward } = setup();
    const ctx = { store, pin };
    let { view } = await act(ctx, base, 'pin-set-for-buy');
    expect(view.pin?.purpose).toBe('set');
    for (const round of [0, 1]) {
      void round;
      for (const digit of '0582') ({ view } = await act(ctx, view, 'digit', { digit }));
      ({ view } = await act(ctx, view, 'pin-ok'));
    }
    expect(pin.hasPin()).toBe(true);
    expect(view.pin).toBeUndefined();
    expect(view.pinNeededFor).toBeUndefined();
    expect(view.message).toBe('Đã lưu mã PIN mới.');
    expect(purchaseReward).not.toHaveBeenCalled();
    // And now the buy ask works normally.
    const step = await rewardBuyStep(store, 'ask', reward, pin);
    expect(step?.patch.confirming).toBe(reward.id);
  });

  it('cancelling the keypad returns to the card with no PIN set', async () => {
    const { pin, store } = setup();
    const ctx = { store, pin };
    const opened = await act(ctx, base, 'pin-set-for-buy');
    const { view, focus } = await act(ctx, opened.view, 'pin-cancel');
    expect(pin.hasPin()).toBe(false);
    expect(view.pin).toBeUndefined();
    expect(view.pinNeededFor).toBeUndefined();
    expect(focus).toContain(reward.id);
  });

  it('the set-PIN button with a PIN already set returns to the card, PIN untouched', async () => {
    const { pin, store, purchaseReward } = setup();
    pin.set('0582');
    const { view, focus } = await act({ store, pin }, base, 'pin-set-for-buy');
    expect(view.pin).toBeUndefined();
    expect(view.pinNeededFor).toBeUndefined();
    expect(focus).toBe(`[data-card="${reward.id}"] .shop-action`);
    expect(pin.verify('0582').result).toBe('ok');
    expect(purchaseReward).not.toHaveBeenCalled();
  });
});
