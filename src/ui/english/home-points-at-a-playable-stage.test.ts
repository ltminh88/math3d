// The subject page always points at a stage the child can play: the first open one without a
// star, and when every ready stage has a star, the last of them — with that stage's block open.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  ready: [] as number[],
  stars: {} as Record<string, { stageStars: number[] }>,
}));
vi.mock('../../levels/shared/level-entry', () => ({ enterHomeLevel: vi.fn() }));
vi.mock('../../levels/shared/level-gates', () => ({ enterLevelFromMap: vi.fn() }));
vi.mock('../active-learner', () => ({ activeLearner: () => 'grade3' }));
vi.mock('../progress-sync', () => ({
  connectedStore: () => ({ getSnapshot: () => ({ levelProgress: h.stars }) }),
}));
vi.mock('../../viet3/viet3-readiness', () => ({
  viet3StageReady: (stage: number) => h.ready.includes(stage),
  anyViet3StageReady: () => h.ready.length > 0,
}));

const { homeSubjectPage } = await import('./home-subject-pages');

beforeEach(() => {
  h.ready = [1, 2, 3, 4];
  h.stars = {};
});

const pointed = () => {
  const { blocks } = homeSubjectPage('viet3');
  return {
    stage: blocks.flatMap((block) => block.cards).find((card) => card.next)?.stage,
    openBlock: blocks.findIndex((block) => block.open),
  };
};

describe('the page points at a stage the child can play', () => {
  it.each([
    [[1, 2, 3, 4], [], 1, 0],
    [[1, 2, 3, 4], [1, 1, 1], 4, 0],
    [[1, 2, 3, 4], [1, 1, 1, 1], 4, 0],
    [[1, 2, 3, 4, 6, 7, 8], [1, 1, 1, 1], 6, 1],
    [[1, 2, 3, 4, 6, 7, 8], [1, 1, 1, 1, 0, 1, 1, 1], 8, 1],
  ] as const)('ready %j, stars %j: stage %i, block %i open', (ready, stars, stage, openBlock) => {
    h.ready = [...ready];
    h.stars = { viet3: { stageStars: [...stars] } };
    expect(pointed()).toEqual({ stage, openBlock });
  });
});
