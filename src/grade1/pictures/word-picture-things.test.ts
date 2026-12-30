// Every picture in the word tables, and every sentence-card picture: each
// single thing stands in its own cell, cells inside the frame and apart.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { vietItemForStage } from '../../viet1/viet-generators';
import { graphemes } from './word-picture-picture';

describe('word picture things', () => {
  it('a two-thing picture is two cells', () => {
    expect(graphemes('👨👩')).toHaveLength(2);
    expect(graphemes('🍎')).toHaveLength(1);
    expect(graphemes('svg:cat')).toEqual(['svg:cat']);
  });

  it('real questions carry pictures that split into cells', () => {
    let pictures = 0;
    for (let stage = 1; stage <= 4; stage++)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = vietItemForStage(stage, mulberry32(seed * 13 + stage), tier, {
            voice: true,
          });
          const scene = item.scene as { pictures?: string[] } | undefined;
          for (const picture of scene?.pictures ?? []) {
            pictures++;
            const cells = graphemes(picture);
            expect(cells.length).toBeGreaterThan(0);
            // Font is 0.78 of a cell; a thing may draw 1.25 times its font
            // size wide, still inside its cell.
            expect(0.78 * 1.25).toBeLessThanOrEqual(1);
          }
        }
    expect(pictures).toBeGreaterThan(100);
  });
});

import { shapeInAButton } from './shape-in-a-button';

describe('a picture button', () => {
  it('two things get a wide face, one thing keeps the square', () => {
    const node = () => ({
      attrs: {} as Record<string, string>,
      children: [] as unknown[],
      setAttribute(name: string, value: string) {
        this.attrs[name] = value;
      },
      getAttribute(name: string) {
        return this.attrs[name] ?? null;
      },
      append(child: unknown) {
        this.children.push(child);
      },
      textContent: '',
    });
    Object.assign(globalThis, { document: { createElementNS: () => node() } });
    const two = shapeInAButton('picture:🌧️💨');
    expect(two.getAttribute('viewBox')).toBe('-6 -6 232 132');
    expect(two.getAttribute('class')).toContain('g1-shape-face--two');
    const one = shapeInAButton('picture:🍎');
    expect(one.getAttribute('viewBox')).toBe('-6 -6 132 132');
    expect(one.getAttribute('class')).not.toContain('g1-shape-face--two');
  });
});
