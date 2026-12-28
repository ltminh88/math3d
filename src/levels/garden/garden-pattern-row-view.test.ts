// The pattern row and the still-scene rule: with reduced motion a row of
// flowers that has finished growing must not be written again, or the whole
// garden is drawn every frame. While a flower grows it is written, and
// without reduced motion the swaying row is written as before.
import type { InstancedMesh } from 'three';
import { describe, expect, it } from 'vitest';
import { GardenPatternRowView } from './garden-pattern-row-view';

const versionOf = (view: GardenPatternRowView): number =>
  (view.group.children[1] as InstancedMesh).instanceMatrix.version;

describe('the garden pattern row', () => {
  it('does not rewrite full-grown flowers under reduced motion', () => {
    const view = new GardenPatternRowView(true);
    view.show([]);
    const version = versionOf(view);
    view.update(0.1, 10);
    view.update(0.1, 11);
    expect(versionOf(view)).toBe(version);
  });

  it('writes while a flower grows, then stops once it is full-grown', () => {
    const view = new GardenPatternRowView(true);
    view.show([0]);
    // bloom() under reduced motion grows at once, so set the goal by hand to
    // stand in the middle of the growing.
    (view as unknown as { target: number[] }).target[0] = 1;
    const before = versionOf(view);
    view.update(0.1, 10);
    expect(versionOf(view)).toBeGreaterThan(before);
    view.update(10, 11);
    const grown = versionOf(view);
    view.update(0.1, 12);
    expect(versionOf(view)).toBe(grown);
  });

  it('keeps writing the swaying row without reduced motion', () => {
    const view = new GardenPatternRowView(false);
    view.show([]);
    const version = versionOf(view);
    view.update(0.1, 10);
    expect(versionOf(view)).toBeGreaterThan(version);
  });
});
