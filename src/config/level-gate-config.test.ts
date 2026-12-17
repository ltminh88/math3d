import { describe, expect, it } from 'vitest';
import { GATE_REACH } from '../levels/shared/level-gates';
import { gateStatus, progressionState } from '../levels/shared/level-progression';
import { LEVEL_GATES } from './level-gate-config';

const done = (...ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, { completedAt: 1_700_000_000_000 }]));

const statuses = (bridge: boolean, completed: string[]) =>
  Object.fromEntries(
    LEVEL_GATES.map((gate) => [
      gate.levelId,
      gateStatus(gate, progressionState(bridge, done(...completed)), true),
    ]),
  );

describe('level gates', () => {
  it('chain fourteen stages: bridge → field → forest → city → tower → garden → valley → workshop → cave → market, numberfort, island, look, look-wb, look-ex', () => {
    expect(LEVEL_GATES.map((g) => [g.levelId, g.regionId, g.requires])).toEqual([
      ['field', 'meadow', 'bridge'],
      ['forest', 'forest', 'field'],
      ['city', 'city', 'forest'],
      ['tower', 'tower', 'city'],
      ['garden', 'garden', 'tower'],
      ['valley', 'valley', 'garden'],
      ['workshop', 'workshop', 'valley'],
      ['cave', 'cave', 'workshop'],
      ['market', 'market', 'cave'],
      ['numberfort', 'numberfort', 'cave'],
      ['island', 'island', 'bridge'],
      ['look', 'look', 'bridge'],
      ['look-wb', 'look', 'bridge'],
      ['look-ex', 'look', 'bridge'],
    ]);
  });

  it('the LOOK workbook gate stands on the islet out of the LOOK gate reach', () => {
    const at = (id: string) => LEVEL_GATES.find((g) => g.levelId === id)?.position ?? [0, 0];
    const [lx, lz] = at('look');
    const [wx, wz] = at('look-wb');
    expect(Math.hypot(lx - wx, lz - wz)).toBeGreaterThan(2 * GATE_REACH);
  });

  it('chapter 2 opens only after the tower, one gate after another', () => {
    const all = ['field', 'forest', 'city'];
    expect(statuses(true, all)).toMatchObject({ garden: 'locked', valley: 'locked' });
    // No level module ships yet for chapter 2: an open gate says "Sắp ra mắt".
    const levels = progressionState(true, done(...all, 'tower'));
    const garden = LEVEL_GATES.find((g) => g.levelId === 'garden');
    if (!garden) throw new Error('no garden gate');
    expect(gateStatus(garden, levels, false)).toBe('coming-soon');
    expect(statuses(true, [...all, 'tower', 'garden'])).toMatchObject({
      garden: 'completed',
      valley: 'open',
      workshop: 'locked',
      cave: 'locked',
    });
    expect(statuses(true, [...all, 'tower', 'garden', 'valley', 'workshop'])).toMatchObject({
      cave: 'open',
    });
  });

  it('city stays locked until the forest, tower until the city', () => {
    expect(statuses(true, ['field'])).toMatchObject({ city: 'locked', tower: 'locked' });
    expect(statuses(true, ['field', 'forest'])).toMatchObject({ city: 'open', tower: 'locked' });
    expect(statuses(true, ['field', 'forest', 'city'])).toMatchObject({
      city: 'completed',
      tower: 'open',
    });
  });
});
