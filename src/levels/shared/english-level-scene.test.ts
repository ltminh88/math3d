// R265 (4): the side-panel check for the English level scene — the panel
// leaves a usable 3D strip on its left iff it starts far enough right (and
// near the top). Numbers from the reviewer's probe on PR #141.
import { describe, expect, it } from 'vitest';
import { isSidePanel } from './english-level-scene';

describe('isSidePanel', () => {
  it('laptop 1280×720, asking panel 720 px: side', () => {
    expect(isSidePanel({ left: 544, top: 76 }, { left: 0, top: 0 })).toBe(true);
  });
  it('iPad landscape 1194×834, asking panel 720 px: side (was false at 0.6)', () => {
    expect(isSidePanel({ left: 458, top: 76 }, { left: 0, top: 0 })).toBe(true);
  });
  it('phone 390×844, docked panel at left 12: not side', () => {
    expect(isSidePanel({ left: 12, top: 140 }, { left: 0, top: 0 })).toBe(false);
  });
  it('iPad portrait 834×1194, docked panel at left 12: not side', () => {
    expect(isSidePanel({ left: 12, top: 140 }, { left: 0, top: 0 })).toBe(false);
  });
  it('done card 400 px on the right: side', () => {
    expect(isSidePanel({ left: 864, top: 76 }, { left: 0, top: 0 })).toBe(true);
  });
  it('a low panel (top 200) is docked even when far right', () => {
    expect(isSidePanel({ left: 544, top: 200 }, { left: 0, top: 0 })).toBe(false);
  });
});
