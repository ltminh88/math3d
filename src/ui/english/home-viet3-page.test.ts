// The page of grade-3 Vietnamese: what it is called, which stages stand on it, and that a tap on a
// card starts a run of that stage.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../../i18n/i18n';

const h = vi.hoisted(() => ({
  learner: 'grade3',
  ready: [] as number[],
  stars: {} as Record<string, { stageStars: number[] }>,
  entered: [] as [string, number][],
}));
vi.mock('../../levels/shared/level-entry', () => ({
  enterHomeLevel: (levelId: string, stage: number) => {
    h.entered.push([levelId, stage]);
    return Promise.resolve('entered');
  },
}));
vi.mock('../../levels/shared/level-gates', () => ({ enterLevelFromMap: vi.fn() }));
vi.mock('../active-learner', () => ({ activeLearner: () => h.learner }));
vi.mock('../progress-sync', () => ({
  connectedStore: () => ({ getSnapshot: () => ({ levelProgress: h.stars }) }),
}));
vi.mock('../../viet3/viet3-readiness', () => ({
  viet3StageReady: (stage: number) => h.ready.includes(stage),
  anyViet3StageReady: () => h.ready.length > 0,
}));

const { homeSubjectPage } = await import('./home-subject-pages');

beforeEach(() => {
  Object.assign(h, { learner: 'grade3', ready: [1, 2, 3, 4], stars: {}, entered: [] });
});
afterEach(() => setLanguage('vi'));

const seen = () => {
  const { blocks, blockTitle, nameOf } = homeSubjectPage('viet3');
  return blocks.map((block, index) => ({
    title: blockTitle(block, index),
    cards: block.cards.map((card) => nameOf?.(card)),
    locked: block.cards.map((card) => card.status === 'locked'),
  }));
};

describe('the page of grade-3 Vietnamese', () => {
  it.each([
    ['vi', 'Tiếng Việt lớp 3'],
    ['en', 'Grade 3 Vietnamese'],
  ] as const)('is called by its subject and grade in %s', (language, title) => {
    setLanguage(language);
    expect(homeSubjectPage('viet3').title).toBe(title);
  });

  it('shows the blocks that have a stage to play, the first stage open and the next one shut', () => {
    expect(seen()).toEqual([
      {
        title: 'Truyện, từ và câu',
        cards: ['Truyện ngắn', 'Từ quanh em', 'Ba kiểu câu đầu', 'Chữ dễ lẫn 1'],
        locked: [false, true, true, true],
      },
    ]);
  });

  it('opens a stage with a star on the one before it, out of its own stars', () => {
    h.stars = { viet1: { stageStars: [3, 3, 3] }, viet3: { stageStars: [1] } };
    expect(seen()[0]?.locked).toEqual([false, false, true, true]);
  });

  it('holds nothing for the younger child', () => {
    h.learner = 'grade1';
    expect(homeSubjectPage('viet3').blocks).toEqual([]);
  });

  it('starts a run of the stage that was tapped', () => {
    void homeSubjectPage('viet3').enter(3);
    expect(h.entered).toEqual([['viet3', 3]]);
  });
});
