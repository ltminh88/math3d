// The "!" on VLM's sign tells the child that VLM has something for them. It stands on the upper edge
// of the sign, so where the sign steps aside there must be room for the mark over it too.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { withMark } from './guide-sign-steps-aside';

describe("the mark on VLM's sign", () => {
  it('counts as a part of the sign, as high as the stylesheet puts it and lets it bob', () => {
    const css = readFileSync('src/styles/game/06-quest-collapse-minimap-world-labels.css', 'utf8');
    const top = Number(css.match(/\.milo-dot \{[^}]*?top: -(\d+)px/)?.[1]);
    const bobs = Number(css.match(/@keyframes nudge \{[^@]*?translateY\(-(\d+)px\)/)?.[1]);
    expect(top + bobs).toBeGreaterThan(0);
    expect(withMark({ x: 100, y: 100, w: 160, h: 52 })).toEqual({
      x: 100,
      y: 100 - top - bobs,
      w: 160,
      h: 52 + top + bobs,
    });
  });
});
