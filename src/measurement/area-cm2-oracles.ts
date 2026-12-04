// Test-only oracles (imported by *.test.ts) for the Math plan Phase 11 cm² forms. The area is
// counted from the drawn cells and the Vietnamese reading is spelled by a small hand-written
// two-digit reader, independently from the generator.
import { expect } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import type { PromptRef } from '../reasoning/reasoning-types';
import { area } from './measurement-test-oracles';

const ONES = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

/** 10–99 read aloud: "mười lăm", "hai mươi mốt", "ba mươi tư", "chín mươi". */
export function readTwoDigits(n: number): string {
  const [t, u] = [Math.floor(n / 10), n % 10];
  const tens = t === 1 ? 'mười' : `${ONES[t]} mươi`;
  if (u === 0) return tens;
  const unit = u === 5 ? 'lăm' : u === 1 && t > 1 ? 'mốt' : u === 4 && t > 1 ? 'tư' : ONES[u];
  return `${tens} ${unit}`;
}

const swap = (n: number) => (n % 10) * 10 + Math.floor(n / 10);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const sig = (l: PromptRef) => `${l.key}:${l.params?.n ?? l.params?.w}`;

function cellsOf(i: GeoItem): number[] {
  if (i.scene.kind !== 'cells') throw new Error('needs cells');
  return i.scene.groups.map((g) => area(g.cells));
}

/** The only step offers exactly one of these label sets, the first label right. */
function expectOptions(i: GeoItem, sets: readonly (readonly PromptRef[])[]): void {
  const step = i.steps[0];
  if (step?.kind !== 'choice') throw new Error('needs a choice');
  expect(i.steps).toHaveLength(1);
  const shown = step.options.map((o) => sig(o.label)).sort();
  const labels = sets.find((set) => set.map(sig).sort().join('|') === shown.join('|'));
  expect(labels, shown.join('|')).toBeDefined();
  expect(sig(step.options.find((o) => o.correct)?.label as PromptRef)).toBe(
    sig(labels?.[0] as PromptRef),
  );
}

const q = (n: number, unit: 'cm2' | 'cm'): PromptRef => ({ key: `q_${unit}`, params: { n } });
const words = (n: number, key: 'cm2Words' | 'cmWords'): PromptRef => ({
  key,
  params: { w: cap(readTwoDigits(n)) },
});

export const CM2_ORACLES: Record<string, (i: GeoItem) => void> = {
  cm2Write: (i) => {
    const [n] = cellsOf(i) as [number];
    expect(i.story.params?.w).toBe(readTwoDigits(n));
    const set = (m: number) => [q(n, 'cm2'), q(n, 'cm'), q(m, 'cm2'), q(m, 'cm')];
    expectOptions(i, [set(swap(n)), set(n - 1)]);
  },
  cm2Read: (i) => {
    const [n] = cellsOf(i) as [number];
    expect(i.story.params?.n).toBe(n);
    const set = (m: number) => [
      words(n, 'cm2Words'),
      words(n, 'cmWords'),
      words(m, 'cm2Words'),
      words(m, 'cmWords'),
    ];
    expectOptions(i, [set(swap(n)), set(n - 1)]);
  },
  cm2Sum: (i) => {
    const [a, b] = cellsOf(i) as [number, number];
    expect([i.story.params?.a, i.story.params?.b]).toEqual([a, b]);
    const set = (m: number) => [q(a + b, 'cm2'), q(a + b, 'cm'), q(m, 'cm2'), q(m, 'cm')];
    expectOptions(i, [set(a - b), set(a + b + 1)]);
  },
  cm2Times: (i) => {
    const [a] = cellsOf(i) as [number];
    const n = Number(i.story.params?.n);
    expect(i.story.params?.a).toBe(a);
    const set = (m: number) => [q(n * a, 'cm2'), q(n * a, 'cm'), q(m, 'cm2'), q(m, 'cm')];
    expectOptions(i, [set(n + a), set(n * a + a)]);
  },
};
