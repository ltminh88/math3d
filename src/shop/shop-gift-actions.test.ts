import { describe, expect, it, vi } from 'vitest';
import { createParentPinAccess } from '../store/parent-pin-settings';
import type { GameSnapshot } from '../store/progress-repository';
import type { RewardLogEntry } from '../store/reward-log';
import type { AdvanceRewardResult } from '../store/reward-log-transaction';
import type { StorageLike } from '../store/settings-store';
import { type GiftContext, runGiftAction } from './shop-gift-actions';
import type { ShopView } from './shop-panel-markup';

const ENTRY: RewardLogEntry = {
  entryId: 'e1',
  rewardId: 'reward-gift-20k',
  at: 1000,
  status: 'pending',
};

function setup(result: AdvanceRewardResult = { ok: true }, pin?: string) {
  const data = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
  const clock = { now: 5000 };
  const access = createParentPinAccess(
    storage,
    () => clock.now,
    () => '00112233445566778899aabbccddeeff',
  );
  if (pin) access.set(pin);
  const advance = vi.fn(async () => result);
  const snapshot = { rewardLog: [ENTRY] } as unknown as GameSnapshot;
  const ctx: GiftContext = {
    store: { getSnapshot: () => snapshot, advanceRewardEntry: advance },
    pin: access,
  };
  return { ctx, advance, access, clock };
}

const base: ShopView = { tab: 'rewards', confirming: undefined, message: '' };

async function act(ctx: GiftContext, view: ShopView, action: string, data = {}) {
  const step = await runGiftAction(ctx, view, action, { item: 'pin', ...data });
  return { ...view, ...step.patch };
}

async function typePin(ctx: GiftContext, view: ShopView, digits: string): Promise<ShopView> {
  let v = view;
  for (const digit of digits) v = await act(ctx, v, 'digit', { digit });
  return act(ctx, v, 'pin-ok');
}

const askStep = (ctx: GiftContext) =>
  act(ctx, base, 'gift-advance', { item: 'e1', from: 'pending' });

describe('PIN-gated gift steps', () => {
  it('with no PIN yet, the parent sets one twice and the step runs', async () => {
    const { ctx, advance, access } = setup();
    const asked = await askStep(ctx);
    expect(asked.pin?.purpose).toBe('set');
    const confirm = await typePin(ctx, asked, '0582');
    expect(confirm.pin?.purpose).toBe('set-confirm');
    expect(advance).not.toHaveBeenCalled();
    const done = await typePin(ctx, confirm, '0582');
    expect(advance).toHaveBeenCalledWith('e1', 'pending');
    expect(done.pin).toBeUndefined();
    expect(done.message).toBe('Đã lưu mã PIN mới. 🎁 Một món quà 20 000đ: Đã trao.');
    expect(access.hasPin()).toBe(true);
  });

  it('a wrong PIN changes nothing and says how many tries are left', async () => {
    const { ctx, advance } = setup({ ok: true }, '0582');
    const asked = await askStep(ctx);
    expect(asked.pin?.purpose).toBe('verify');
    const wrong = await typePin(ctx, asked, '1111');
    expect(advance).not.toHaveBeenCalled();
    expect(wrong.pin).toMatchObject({ purpose: 'verify', digits: '' });
    expect(wrong.message).toBe('Sai mã PIN. Còn 4 lần thử.');
  });

  it('five wrong PINs lock; even the right one is refused until 60 s pass', async () => {
    const { ctx, advance, clock } = setup({ ok: true }, '0582');
    let v = await askStep(ctx);
    for (let i = 0; i < 5; i++) v = await typePin(ctx, v, '1111');
    expect(v.message).toBe('Sai nhiều lần quá. Thử lại sau 60 giây.');
    v = await typePin(ctx, v, '0582');
    expect(advance).not.toHaveBeenCalled();
    clock.now += 60_000;
    v = await typePin(ctx, v, '0582');
    expect(advance).toHaveBeenCalledOnce();
    expect(v.pin).toBeUndefined();
    expect(v.message).toBe('🎁 Một món quà 20 000đ: Đã trao.');
  });

  it('a step another tab already made is reported, not repeated', async () => {
    const { ctx } = setup({ ok: false, reason: 'stale' }, '0582');
    const done = await typePin(ctx, await askStep(ctx), '0582');
    expect(done.pin).toBeUndefined();
    expect(done.message).toBe('Quà này vừa được cập nhật ở chỗ khác. Danh sách đã được làm mới.');
  });

  it('a new PIN is still reported saved when the step turns out stale', async () => {
    const { ctx } = setup({ ok: false, reason: 'stale' });
    const confirm = await typePin(ctx, await askStep(ctx), '0582');
    const done = await typePin(ctx, confirm, '0582');
    expect(done.message).toBe(
      'Đã lưu mã PIN mới. Quà này vừa được cập nhật ở chỗ khác. Danh sách đã được làm mới.',
    );
  });

  it('cancel leaves the keypad without a step', async () => {
    const { ctx, advance } = setup({ ok: true }, '0582');
    const v = await act(ctx, await askStep(ctx), 'pin-cancel');
    expect(v.pin).toBeUndefined();
    expect(advance).not.toHaveBeenCalled();
  });
});

describe('PIN change and forgot PIN', () => {
  it('change asks the old PIN, then a new one twice, and returns to the history', async () => {
    const { ctx, access } = setup({ ok: true }, '0582');
    let v = await act(ctx, base, 'gift-history', { item: 'gifts' });
    expect(v.mode).toBe('gifts');
    v = await act(ctx, v, 'pin-change');
    expect(v.pin?.purpose).toBe('change-old');
    v = await typePin(ctx, v, '0582');
    v = await typePin(ctx, v, '2580');
    v = await typePin(ctx, v, '2580');
    expect(v).toMatchObject({ mode: 'gifts', pin: undefined, message: 'Đã lưu mã PIN mới.' });
    expect(access.verify('2580').result).toBe('ok');
  });

  it('forgot PIN asks first, works while locked, and moves on to a new PIN', async () => {
    const { ctx, access, clock } = setup({ ok: true }, '0582');
    let v = await askStep(ctx);
    for (let i = 0; i < 5; i++) v = await typePin(ctx, v, '1111');
    v = await act(ctx, v, 'pin-forgot');
    expect(v.forgotConfirm).toBe(true);
    const no = await act(ctx, v, 'pin-forgot-no');
    expect(no.forgotConfirm).toBe(false);
    expect(access.hasPin()).toBe(true);
    v = await act(ctx, v, 'pin-forgot-yes');
    expect(access.hasPin()).toBe(false);
    expect(access.resets()).toEqual([clock.now]);
    expect(v).toMatchObject({
      forgotConfirm: false,
      message: 'Đã xoá mã PIN cũ. Mời đặt mã PIN mới.',
    });
    expect(v.pin).toMatchObject({ purpose: 'set', intent: { kind: 'advance', entryId: 'e1' } });
  });

  it('history back returns to the shelf', async () => {
    const { ctx } = setup();
    const v = await act(ctx, { ...base, mode: 'gifts' }, 'gift-back', { item: 'gifts' });
    expect(v.mode).toBe('shop');
  });
});
