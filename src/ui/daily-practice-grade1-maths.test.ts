// Daily practice of the grade-1 child: stage 1 of the English island or of grade-1 maths opens it,
// the locked line names only what the child can play now, and the maths that was played comes with
// the English. For the grade-3 child none of it counts, not even the other child's stats.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import type { LearnerKind } from '../store/save-schema';

let learner: LearnerKind = 'grade1';
let levelProgress: Record<string, { stars: number; stageStars?: number[] }> = {};
let factStats: Record<FactKey, FactStat> = {};
const started: (readonly FactKey[])[] = [];
const unlockQuestionVoice = vi.fn();
const shown: string[] = [];

vi.mock('./active-learner', () => ({ activeLearner: () => learner }));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({ profile: { id: 'p1' }, factStats, levelProgress }),
  }),
}));
vi.mock('./practice-run', async () => ({
  startPracticeRun: (opts: { keys: readonly FactKey[] }) => started.push(opts.keys),
  isKeyRenderable: (await import('./practice-run-renderable')).isKeyRenderable,
  destroyPracticeRun: vi.fn(),
}));
vi.mock('./game-state', () => ({
  getWorld: () => ({ active: learner === 'grade3' }),
  gameState: { audio: { unlock: vi.fn() }, progress: { questComplete: false, coins: 0 } },
}));
vi.mock('./learner-landing', () => ({ englishHomeOpen: () => learner === 'grade1' }));
vi.mock('../levels/shared/level-gates', () => ({ isLevelRunning: () => false }));
vi.mock('./dialog', () => ({
  openDialog: (_title: string, html: string) => shown.push(html.replace(/<[^>]+>/g, '')),
  closeDialog: vi.fn(),
}));
vi.mock('./icons', () => ({ byId: vi.fn() }));
vi.mock('./kit/question-voice', () => ({ unlockQuestionVoice }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ showToast: vi.fn() }));

const { openDailyPractice } = await import('./daily-practice');
const { isKeyRenderable } = await import('./practice-run-renderable');

const MATHS = 'sk:g1-count-to-5';
const ENGLISH = ['sk:en-letters-a-d', 'sk:en-words-a-d', 'sk:en-topic-animals'];
const played = (keys: readonly FactKey[]): Record<FactKey, FactStat> =>
  Object.fromEntries(
    keys.map((key) => [key, { ...newFactStat(), attempts: 3, correct: 2, lastSeenAt: 1000 }]),
  );
/** What the child sees after a tap on the button: the keys of the run, or the line instead. */
function open(): readonly FactKey[] | string | undefined {
  started.length = shown.length = 0;
  unlockQuestionVoice.mockClear();
  openDailyPractice();
  return started[0] ?? shown[0];
}

beforeEach(() => {
  learner = 'grade1';
  levelProgress = {};
  factStats = played([...ENGLISH, MATHS]);
  globalThis.__MATH1_READY__ = true;
});
afterEach(() => {
  globalThis.__MATH1_READY__ = undefined;
  setLanguage('vi');
});

describe('daily practice of the grade-1 child', () => {
  it('opens with a star on stage 1 of the island or of maths', () => {
    const opened: (typeof levelProgress)[] = [
      { island: { stars: 1 } },
      { math1: { stars: 1 } },
      { island: { stars: 2 }, math1: { stars: 3 } },
    ];
    for (const levels of opened) {
      levelProgress = levels;
      expect([...(open() ?? [])].sort()).toEqual([...ENGLISH, MATHS].sort());
    }
  });

  it('mixes the maths in: neither first nor last among three English questions', () => {
    levelProgress = { math1: { stars: 1 } };
    expect(open()?.indexOf(MATHS)).toBeGreaterThan(0);
    expect(open()?.indexOf(MATHS)).toBeLessThan(3);
  });

  it('is only maths for a child who has played nothing else', () => {
    levelProgress = { math1: { stars: 1 } };
    factStats = played([MATHS]);
    expect(open()).toEqual([MATHS]);
  });

  it('lets the device speak inside the tap, when there is maths to read', () => {
    levelProgress = { math1: { stars: 1 } };
    open();
    expect(unlockQuestionVoice).toHaveBeenCalledOnce();
    factStats = played(ENGLISH);
    expect(open()).toHaveLength(ENGLISH.length);
    expect(unlockQuestionVoice).not.toHaveBeenCalled();
  });

  it('knows nothing of the maths while no stage is ready, whatever a save holds', () => {
    globalThis.__MATH1_READY__ = undefined;
    levelProgress = { math1: { stars: 3 } };
    expect(open()).toMatch(/^Luyện tập hôm nay sẽ mở/);
    levelProgress = { island: { stars: 1 }, math1: { stars: 3 } };
    expect(open()).not.toContain(MATHS);
    expect(open()).toHaveLength(ENGLISH.length);
  });

  it('stays closed without stage 1 of either', () => {
    const closed: (typeof levelProgress)[] = [
      {},
      { math1: { stars: 0, stageStars: [0, 0, 3] } },
      { field: { stars: 3 } },
    ];
    for (const levels of closed) {
      levelProgress = levels;
      expect(open()).toMatch(/^Luyện tập hôm nay sẽ mở/);
    }
  });

  it('names English alone while maths is not open, and both once it is', () => {
    globalThis.__MATH1_READY__ = undefined;
    expect(open()).toBe('Luyện tập hôm nay sẽ mở sau khi em xong chặng 1 trên Đảo Tiếng Anh.');
    globalThis.__MATH1_READY__ = true;
    expect(open()).toBe(
      'Luyện tập hôm nay sẽ mở sau khi bạn xong chặng 1 của Tiếng Anh hoặc chặng 1 của Toán.',
    );
    setLanguage('en');
    expect(open()).toBe(
      'Daily practice opens after you finish stage 1 of English or stage 1 of Maths.',
    );
  });
});

describe('daily practice of the grade-3 child', () => {
  it('is opened by the field alone and never asks grade-1 maths', () => {
    learner = 'grade3';
    globalThis.__MATH1_READY__ = true;
    levelProgress = { island: { stars: 3 }, math1: { stars: 3 } };
    expect(open()).toBe('Luyện tập hôm nay sẽ mở sau khi bạn xong chặng 1 ở Cánh Đồng Phép Tính.');
    levelProgress = { ...levelProgress, field: { stars: 1 } };
    factStats = { ...played([MATHS, 'mul:3x4']) };
    expect(open()).toEqual(['mul:3x4']);
    factStats = played([MATHS]);
    expect(open()).toBe('Luyện tập hôm nay sẽ mở sau khi bạn xong chặng 1 ở Cánh Đồng Phép Tính.');
  });
});

describe('the practice dialog', () => {
  it('can draw grade-1 maths whatever the child knows of it', () => {
    for (const box of [1, 2, 3, 4, 5]) expect(isKeyRenderable(MATHS, box)).toBe(true);
  });
});
