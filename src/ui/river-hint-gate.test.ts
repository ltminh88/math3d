// The river hint gate: one toast per stuck episode, however long the key is held.
import { describe, expect, it } from 'vitest';
import { createRiverHintGate } from './river-hint-gate';

describe('createRiverHintGate', () => {
  it('shows once while a key is held for 25 seconds', () => {
    const gate = createRiverHintGate();
    let shown = 0;
    for (let t = 0; t <= 25_000; t += 100) {
      if (gate(true, t)) shown++;
    }
    expect(shown).toBe(1);
  });

  it('shows again after a short gap without being stuck', () => {
    const gate = createRiverHintGate();
    expect(gate(true, 0)).toBe(true);
    expect(gate(true, 100)).toBe(false);
    expect(gate(false, 200)).toBe(false);
    expect(gate(false, 2400)).toBe(false);
    expect(gate(true, 2500)).toBe(true);
  });

  it('does not show again after only a brief release', () => {
    const gate = createRiverHintGate();
    expect(gate(true, 0)).toBe(true);
    expect(gate(true, 100)).toBe(false);
    expect(gate(false, 200)).toBe(false);
    expect(gate(true, 700)).toBe(false);
  });
});
