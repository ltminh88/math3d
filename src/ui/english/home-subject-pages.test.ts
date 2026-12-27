// What the page shows for each subject, and that a tap on a card starts that subject's own run.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  unlock: vi.fn(),
  learner: 'grade1',
  stars: {} as Record<string, { stageStars: number[] }>,
  entered: [] as [string, number | undefined][],
}));
const enter = (levelId: string, stage?: number) => {
  h.entered.push([levelId, stage]);
  return Promise.resolve('entered');
};
vi.mock('../../levels/shared/level-entry', () => ({ enterHomeLevel: enter }));
vi.mock('../../levels/shared/level-gates', () => ({ enterLevelFromMap: enter }));
vi.mock('../active-learner', () => ({ activeLearner: () => h.learner }));
vi.mock('../kit/question-voice', () => ({ unlockQuestionVoice: h.unlock }));
vi.mock('../progress-sync', () => ({
  connectedStore: () => ({ getSnapshot: () => ({ levelProgress: h.stars }) }),
}));
vi.mock('../../grade1/grade1-stages', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../grade1/grade1-stages')>()),
  GRADE1_STAGES: [{ stage: 1, skills: [] }],
  GRADE1_READY_STAGES: [1],
}));

const { homeSubjectPage } = await import('./home-subject-pages');

beforeEach(() => {
  Object.assign(h, { learner: 'grade1', stars: {}, entered: [] });
});

/** The blocks of a subject as a child sees them: title, names on the cards, stars. */
const seen = (subject: 'english' | 'maths') => {
  const { blocks, blockTitle, nameOf } = homeSubjectPage(subject);
  return blocks.map((block, index) => ({
    title: blockTitle(block, index),
    first: nameOf ? nameOf(block.cards[0] as never) : block.cards[0]?.name,
    stars: block.stars,
  }));
};

describe('the page of each subject', () => {
  it('lists the English stages with the stars of the island', () => {
    h.stars = { island: { stageStars: [2] }, math1: { stageStars: [3] } };
    expect(homeSubjectPage('english').title).toBe('Tiếng Anh lớp 1');
    expect(seen('english').slice(0, 2)).toEqual([
      { title: 'Bảng chữ cái', first: 'A–D', stars: 2 },
      { title: 'Khối 2', first: 'A–D nhận biết', stars: 0 },
    ]);
  });

  it('lists the maths stages with their own names and stars', () => {
    h.stars = { island: { stageStars: [2] }, math1: { stageStars: [3] } };
    expect(homeSubjectPage('maths').title).toBe('Toán lớp 1');
    expect(seen('maths')).toEqual([{ title: 'Số đến 10', first: 'Đếm đến 5', stars: 3 }]);
  });

  it('keeps a word with a hyphen in one piece on a maths card', () => {
    const card = { name: 'One-step word problems' };
    expect(homeSubjectPage('maths').nameOf?.(card as never)).toBe('One\u2011step word problems');
  });

  it('starts the run of the subject inside the tap, before anything is waited for', () => {
    void homeSubjectPage('english').enter(9);
    expect(h.entered).toEqual([['island', 9]]);
    expect(h.unlock).not.toHaveBeenCalled();
    void homeSubjectPage('maths').enter(4);
    expect(h.entered.at(-1)).toEqual(['math1', 4]);
    expect(h.unlock).toHaveBeenCalledOnce();
  });
});
