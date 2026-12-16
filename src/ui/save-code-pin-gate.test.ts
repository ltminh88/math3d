import { describe, expect, it, vi } from 'vitest';
import { createParentPinAccess, type ParentPinAccess } from '../store/parent-pin-settings';
import type { StorageLike } from '../store/settings-store';
import { createSaveCodePinGate, decodeSaveCodeAfterPin } from './save-code-pin-gate';

const PIN = '0582';

function access(pin?: string): ParentPinAccess {
  const data = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
  const a = createParentPinAccess(
    storage,
    () => 5000,
    () => '00112233445566778899aabbccddeeff',
  );
  if (pin) a.set(pin);
  return a;
}

function gate(pin?: string, shared?: ParentPinAccess) {
  const a = shared ?? access(pin);
  const onPassed = vi.fn();
  const onCancelled = vi.fn();
  const g = createSaveCodePinGate(a, { onPassed, onCancelled });
  const type = (digits: string) => {
    for (const d of digits) g.press(d);
    g.submit();
  };
  return { a, g, onPassed, onCancelled, type };
}

describe('parent PIN gate before a save-code import', () => {
  it('a wrong PIN does not pass and says how many tries are left', () => {
    const { g, onPassed, type } = gate(PIN);
    expect(g.entry.purpose).toBe('verify');
    type('1111');
    expect(onPassed).not.toHaveBeenCalled();
    expect(g.entry).toMatchObject({ purpose: 'verify', digits: '' });
    expect(g.message).toContain('4');
  });

  it('cancelling does not pass', () => {
    const { g, onPassed, onCancelled } = gate(PIN);
    g.press('0');
    g.cancel();
    expect(onCancelled).toHaveBeenCalledTimes(1);
    expect(onPassed).not.toHaveBeenCalled();
  });

  it('the right PIN passes once', () => {
    const { g, onPassed, onCancelled, type } = gate(PIN);
    type(PIN);
    expect(onPassed).toHaveBeenCalledTimes(1);
    expect(onPassed).toHaveBeenCalledWith(false);
    g.cancel();
    expect(onCancelled).not.toHaveBeenCalled();
  });

  it('with no PIN yet, the parent sets one twice and then passes', () => {
    const { a, g, onPassed, type } = gate();
    expect(g.entry.purpose).toBe('set');
    type(PIN);
    expect(g.entry.purpose).toBe('set-confirm');
    expect(onPassed).not.toHaveBeenCalled();
    expect(a.hasPin()).toBe(false);
    type(PIN);
    expect(onPassed).toHaveBeenCalledWith(true);
    expect(a.verify(PIN).result).toBe('ok');
  });

  it('five wrong tries lock the gate, and the right PIN is refused while locked', () => {
    const { g, onPassed, type } = gate(PIN);
    for (let i = 0; i < 5; i++) type('1111');
    expect(g.message).toContain('60 giây');
    type(PIN);
    expect(onPassed).not.toHaveBeenCalled();
    expect(g.finished).toBe(false);
  });

  it('the lock survives cancelling and opening a new gate on the same PIN store', () => {
    const first = gate(PIN);
    for (let i = 0; i < 5; i++) first.type('1111');
    first.g.cancel();
    const second = gate(undefined, first.a);
    expect(second.g.message).toContain('60 giây');
    second.type(PIN);
    expect(second.onPassed).not.toHaveBeenCalled();
  });

  it('forgotYes does nothing until forgot was pressed', () => {
    const { a, g, type } = gate(PIN);
    g.forgotYes();
    expect(a.verify(PIN).result).toBe('ok');
    expect(g.entry.purpose).toBe('verify');
    type(PIN);
    expect(g.finished).toBe(true);
  });

  it('pressing OK again after passing does not run onPassed twice', () => {
    const { g, onPassed, type } = gate(PIN);
    type(PIN);
    g.submit();
    g.submit();
    expect(onPassed).toHaveBeenCalledTimes(1);
  });

  it('a damaged code with the right PIN reports the old error and applies nothing', () => {
    const { onPassed, type } = gate(PIN);
    const apply = vi.fn();
    type(PIN);
    expect(onPassed).toHaveBeenCalledTimes(1);
    const decoded = decodeSaveCodeAfterPin('X3D1-abc-00000000');
    if (decoded.ok) apply(decoded.decoded);
    expect(decoded.ok).toBe(false);
    if (!decoded.ok) expect(decoded.error).toContain('không phải mã lưu');
    expect(apply.mock.calls).toHaveLength(0);
  });
});
