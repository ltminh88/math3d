import { describe, expect, it } from 'vitest';
import type { RewardLogEntry } from '../store/reward-log';
import { giftHistoryHtml, giftsCardHtml } from './shop-gifts-markup';
import { forgotConfirmHtml, pinScreenHtml } from './shop-pin-markup';

const DAY = 86_400_000;
const T = Date.UTC(2026, 11, 1, 3);
const entry = (n: number, status: RewardLogEntry['status']): RewardLogEntry => ({
  entryId: `e${n}`,
  rewardId: 'reward-gift-20k',
  at: T + n * DAY,
  status,
  ...(status !== 'pending' ? { givenAt: T + n * DAY + 1000 } : {}),
  ...(status === 'used' ? { usedAt: T + n * DAY + 2000 } : {}),
});
const rows = (html: string) => [...html.matchAll(/data-gift="([^"]+)"/g)].map((m) => m[1]);
const advanceButtons = (html: string) =>
  [...html.matchAll(/data-action="gift-advance" data-item="([^"]+)" data-from="([^"]+)"/g)].map(
    (m) => `${m[1]}:${m[2]}`,
  );

describe('gift card', () => {
  it('shows the 3 newest unfinished gifts with the next step as a button', () => {
    const log = [entry(5, 'used'), entry(4, 'pending'), entry(3, 'given'), entry(2, 'pending')];
    const html = giftsCardHtml([...log, entry(1, 'pending')]);
    expect(rows(html)).toEqual(['e4', 'e3', 'e2']);
    expect(advanceButtons(html)).toEqual(['e4:pending', 'e3:given', 'e2:pending']);
    expect(html).toContain('Chờ trao');
    expect(html).toContain('>Trao quà</button>');
    expect(html).toContain('>Đánh dấu dùng xong</button>');
    expect(html).toContain('Đổi quà ngày');
    expect(html).toContain('Một món quà 20 000đ');
    expect(html).toContain('data-action="gift-history"');
  });

  it('says nothing is waiting when every gift is used, and never offers a step', () => {
    const html = giftsCardHtml([entry(1, 'used')]);
    expect(rows(html)).toEqual([]);
    expect(html).toContain('Không có quà nào đang chờ.');
    expect(giftsCardHtml([])).toContain('Không có quà nào đang chờ.');
  });
});

describe('gift history', () => {
  it('lists every gift and every PIN reset newest first; used gifts have no button', () => {
    const log = [entry(3, 'pending'), entry(2, 'used'), entry(1, 'given')];
    const resetAt = T + 2 * DAY + 5000;
    const html = giftHistoryHtml(log, { hasPin: true, resets: [resetAt] });
    const order = [...html.matchAll(/data-(gift|reset)="([^"]+)"/g)].map((m) => m[2]);
    expect(order).toEqual(['e3', String(resetAt), 'e2', 'e1']);
    expect(advanceButtons(html)).toEqual(['e3:pending', 'e1:given']);
    expect(html).toContain('Mã PIN đã được đặt lại lúc');
    expect(html).toContain('Trao ngày');
    expect(html).toContain('Dùng xong ngày');
    expect(html).toContain('>Đổi mã PIN</button>');
    expect(html).toContain('data-action="pin-forgot"');
  });

  it('says no gift yet, and offers to set a PIN when none exists', () => {
    const html = giftHistoryHtml([], { hasPin: false, resets: [] });
    expect(html).toContain('Chưa đổi quà nào.');
    expect(html).toContain('>Đặt mã PIN</button>');
    expect(html).not.toContain('data-action="pin-forgot"');
  });

  it('a reset with no gift is still shown', () => {
    const html = giftHistoryHtml([], { hasPin: false, resets: [T] });
    expect(html).toContain('Mã PIN đã được đặt lại lúc');
    expect(html).not.toContain('Chưa đổi quà nào.');
  });
});

describe('pin screen', () => {
  const intent = { kind: 'advance', entryId: 'e1', from: 'pending' } as const;
  it('draws 4 dots, 10 digit keys, erase, done and cancel; done waits for 4 digits', () => {
    const html = pinScreenHtml({ purpose: 'verify', digits: '05', intent }, 'ctx', '');
    expect(html.match(/class="pin-dot filled"/g)).toHaveLength(2);
    expect(html.match(/class="pin-dot"/g)).toHaveLength(2);
    expect([...html.matchAll(/data-digit="(\d)"/g)].map((m) => m[1]).sort()).toEqual(
      [...'0123456789'].sort(),
    );
    expect(html).toContain('data-action="pin-erase"');
    expect(html).toContain('data-action="pin-cancel"');
    expect(html).toMatch(/data-action="pin-ok"[^>]*disabled/);
    expect(html).toContain('Nhập mã PIN phụ huynh');
    expect(html).toContain('data-action="pin-forgot"');
    expect(html).not.toContain('05');
    const full = pinScreenHtml({ purpose: 'verify', digits: '0582', intent }, 'ctx', '');
    expect(full).not.toMatch(/data-action="pin-ok"[^>]*disabled/);
  });

  it('setting a PIN has its own title and no forgot button', () => {
    const html = pinScreenHtml({ purpose: 'set-confirm', digits: '', intent }, 'ctx', 'msg');
    expect(html).toContain('Nhập lại mã PIN mới');
    expect(html).not.toContain('data-action="pin-forgot"');
    expect(html).toContain('msg');
  });

  it('the forgot step asks before erasing', () => {
    const html = forgotConfirmHtml('');
    expect(html).toContain('data-action="pin-forgot-yes"');
    expect(html).toContain('data-action="pin-forgot-no"');
  });
});
