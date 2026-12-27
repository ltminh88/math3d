import { afterEach, describe, expect, it } from 'vitest';
import { LEVEL_GATES } from '../../config/level-gate-config';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { backAgainOf, homeLevel, leaveLabelOf, levelNameOf } from './home-levels';
import { gateNameOf, tl } from './level-host-strings';
import { stageStatus } from './level-stages';
import { stageProgressFor } from './stage-progress-for';

const maths = homeLevel('math1');

afterEach(() => {
  globalThis.__MATH1_READY__ = undefined;
});

describe('levels without a gate', () => {
  it('holds grade-1 maths, for the grade-1 child alone', () => {
    expect(maths?.allowed('grade1')).toBe(true);
    expect(maths?.allowed('grade3')).toBe(false);
  });

  it('holds no level that has a gate', () => {
    for (const { levelId } of LEVEL_GATES) expect(homeLevel(levelId), levelId).toBeUndefined();
  });

  it('calls a level by its gate, and one without a gate by its own name', () => {
    expect(levelNameOf('field')).toBe(gateNameOf('field'));
    expect(levelNameOf('math1')).toBe('Toán lớp 1');
  });

  it('leads back to the world from a level with a gate, else to the page of the stages', () => {
    expect(leaveLabelOf('field')).toBe(tl('leave'));
    expect(leaveLabelOf('math1')).toBe('Về các chặng');
    expect(backAgainOf('field')).toBe(tl('backAtGate'));
    expect(backAgainOf('math1')).toBe('Bạn đã trở lại trang các chặng.');
  });

  it('counts the stages of grade-1 maths up to the last one that is ready', () => {
    globalThis.__MATH1_READY__ = false;
    expect(maths?.definition.stages).toBe(0);
    globalThis.__MATH1_READY__ = true;
    expect(maths?.definition.stages).toBe(GRADE1_STAGES.at(-1)?.stage);
    expect(maths?.definition.rounds).toBe(8);
  });

  it('keeps every stage shut until it is ready', () => {
    if (!maths) throw new Error('grade-1 maths is not among the levels');
    const progress = () => stageProgressFor(maths.definition, {});
    globalThis.__MATH1_READY__ = false;
    expect(stageStatus(progress(), 1)).toBe('locked');
    globalThis.__MATH1_READY__ = true;
    expect(stageStatus(progress(), 1)).toBe('open');
  });
});
