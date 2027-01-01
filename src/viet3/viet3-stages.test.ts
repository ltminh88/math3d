import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import {
  anyViet3StageReady,
  VIET3_READY_STAGES,
  VIET3_WRITTEN_STAGES,
  viet3StageReady,
} from './viet3-readiness';
import {
  VIET3_BLOCKS,
  VIET3_STAGES,
  viet3BlockName,
  viet3StageGuide,
  viet3StageName,
} from './viet3-stages';

const numbers = VIET3_STAGES.map(({ stage }) => stage);

afterEach(() => setLanguage('vi'));

describe('the stages of grade-3 Vietnamese', () => {
  it('has eighteen stages, each in exactly one block', () => {
    expect(numbers).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    const inBlocks = VIET3_BLOCKS.flatMap(({ from, to }) =>
      Array.from({ length: to - from + 1 }, (_, i) => from + i),
    );
    expect(inBlocks).toEqual(numbers);
  });

  it('gives every stage a skill of its own', () => {
    const skills = VIET3_STAGES.flatMap((row) => row.skills);
    expect(new Set(skills).size).toBe(18);
    expect(skills.every((id) => id.startsWith('viet3-'))).toBe(true);
  });

  it.each(['vi', 'en'] as const)('names every stage and block once in %s', (language) => {
    setLanguage(language);
    const names = [
      ...numbers.map(viet3StageName),
      ...VIET3_BLOCKS.map(({ block }) => viet3BlockName(block)),
    ];
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(numbers.map(viet3StageGuide)).size).toBe(18);
  });
});

describe('which stages a child may play', () => {
  const child = { mode: 'production', override: true };

  it('opens a stage only once it is both written and ready', () => {
    for (const stage of numbers)
      expect(viet3StageReady(stage, child)).toBe(
        VIET3_WRITTEN_STAGES.includes(stage) && VIET3_READY_STAGES.includes(stage),
      );
    expect(anyViet3StageReady(child)).toBe(VIET3_READY_STAGES.length > 0);
  });

  it('lets a test build open what is written, and shut it again', () => {
    for (const stage of numbers) {
      const written = VIET3_WRITTEN_STAGES.includes(stage);
      expect(viet3StageReady(stage, { mode: 'test', override: true })).toBe(written);
      expect(viet3StageReady(stage, { mode: 'test', override: false })).toBe(false);
    }
  });
});
