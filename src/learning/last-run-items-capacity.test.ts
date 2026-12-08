// Every scope two children keep a last run for fits under the cap: each lesson,
// each stage of the map levels that record one, and the daily run, for both.
import { describe, expect, it } from 'vitest';
import { LOOK_WB_READY_STAGES } from '../english/content/look-wb/look-wb-stage-table';
import { ENGLISH_BOOKS } from '../english/english-books';
import cave from '../levels/cave';
import city from '../levels/city';
import field from '../levels/field';
import forest from '../levels/forest';
import garden from '../levels/garden';
import market from '../levels/market';
import numberfort from '../levels/numberfort';
import tower from '../levels/tower';
import { ALL_LESSONS } from './kntt-lesson-index';
import { LAST_RUN_SCOPES_KEPT } from './last-run-items';

const RECORDING_LEVELS = [field, forest, city, tower, garden, cave, market, numberfort];
const CHILDREN = 2;

describe('last-run scope cap', () => {
  it('keeps every lesson, map stage and daily scope of two children', () => {
    const stages = RECORDING_LEVELS.reduce((n, level) => n + level.stages, 0);
    const perChild = ALL_LESSONS.length + stages + 1;
    expect(CHILDREN * perChild).toBeLessThanOrEqual(LAST_RUN_SCOPES_KEPT);
  });

  it('keeps every English stage of two children too', () => {
    const stages = RECORDING_LEVELS.reduce((n, level) => n + level.stages, 0);
    const perChild = ALL_LESSONS.length + stages + 1;
    const englishStages =
      ENGLISH_BOOKS.cec.stages + ENGLISH_BOOKS.look.stages + LOOK_WB_READY_STAGES.length;
    expect(CHILDREN * (perChild + englishStages)).toBeLessThanOrEqual(LAST_RUN_SCOPES_KEPT);
  });
});
