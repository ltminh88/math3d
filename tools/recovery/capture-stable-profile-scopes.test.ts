import { describe, expect, it } from 'vitest';
import {
  stableStorage,
  stableStorageWrites,
  stableStoredValue,
} from './capture-stable-profile-scopes.mjs';

const A = '7961a02d-1b2c-4d3e-8f40-0123456789ab';
const B = 'fc0eaf6c-9a8b-4c7d-a6e5-ba9876543210';
const lastRun = (id: string, fps: number[]) => JSON.stringify({ [`${id}:milo`]: fps });

describe('stable profile scopes in parity captures', () => {
  it('makes two renders with different profile ids equal', () => {
    const fps = [1324974511, 2888997130, 2189361435];
    const a = stableStoredValue('math3d.lastRunItems', lastRun(A, fps));
    expect(a).toBe('{"<profile>:milo":[1324974511,2888997130,2189361435]}');
    expect(stableStoredValue('math3d.lastRunItems', lastRun(B, fps))).toBe(a);
  });

  it('keeps fingerprint and scope differences visible', () => {
    const stable = (v: string) => stableStoredValue('math3d.lastRunItems', v);
    expect(stable(lastRun(A, [1, 2]))).not.toBe(stable(lastRun(B, [1, 3])));
    expect(stable(JSON.stringify({ [`${A}:daily`]: [1] }))).not.toBe(stable(lastRun(B, [1])));
  });

  it('rewrites every scope key, and only scope keys', () => {
    const value = JSON.stringify({ [`${A}:milo`]: [1], [`${A}:lesson:3`]: [2], plain: [3] });
    expect(stableStoredValue('math3d.lastRunItems', value)).toBe(
      '{"<profile>:milo":[1],"<profile>:lesson:3":[2],"plain":[3]}',
    );
  });

  it('leaves other keys untouched, even when they hold a profile id', () => {
    const value = JSON.stringify({ [`${A}:milo`]: [1] });
    expect(stableStoredValue('math3d.settings', value)).toBe(value);
    expect(stableStorage({ 'math3d.settings': value })).toEqual({ 'math3d.settings': value });
  });

  it('makes the last-area map equal across profile ids and keeps the area visible', () => {
    const city = (id: string) => JSON.stringify({ [id]: 'city' });
    expect(stableStoredValue('math3d.lastArea', city(A))).toBe('{"<profile>":"city"}');
    expect(stableStoredValue('math3d.lastArea', city(B))).toBe('{"<profile>":"city"}');
    expect(stableStoredValue('math3d.lastArea', JSON.stringify({ [A]: 'tower' }))).toBe(
      '{"<profile>":"tower"}',
    );
    expect(stableStorageWrites([['set', 'math3d.lastArea', city(A)]])).toEqual([
      ['set', 'math3d.lastArea', '{"<profile>":"city"}'],
    ]);
  });

  it('normalises snapshot values and set writes, keeps remove and clear as they are', () => {
    const value = lastRun(A, [7]);
    expect(stableStorage({ 'math3d.lastRunItems': value })).toEqual({
      'math3d.lastRunItems': '{"<profile>:milo":[7]}',
    });
    expect(
      stableStorageWrites([
        ['set', 'math3d.lastRunItems', value],
        ['remove', 'math3d.lastRunItems'],
        ['clear'],
      ]),
    ).toEqual([
      ['set', 'math3d.lastRunItems', '{"<profile>:milo":[7]}'],
      ['remove', 'math3d.lastRunItems'],
      ['clear'],
    ]);
  });
});
