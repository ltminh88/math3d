// A child never loses what she has answered in a level: not when the device closes the page in the
// middle, and not when she leaves a finished stage by "Về thế giới" instead of "Về cổng".
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSessionRecorder, type SessionResult } from '../../learning/session-recorder';
import { runsInHand } from '../../ui/run-in-hand';
import { saveLevelRun } from './level-run-saving';

const { commitLevelRun, showToast } = vi.hoisted(() => ({
  commitLevelRun: vi.fn((run: SessionResult) => Promise.resolve(run.delta)),
  showToast: vi.fn(),
}));
vi.mock('../../ui/progress-sync', () => ({ commitLevelRun }));
vi.mock('../../ui/hud', () => ({ refreshHud: vi.fn() }));
vi.mock('../../ui/toast-and-persist', () => ({ showToast }));

let runs = 0;
function gardenRun() {
  const recorder = createSessionRecorder({
    profileId: 'p1',
    levelId: 'garden',
    sessionNo: 1,
    getStat: () => undefined,
    now: () => 1000,
    newId: () => `run-${++runs}`,
  });
  const saving = saveLevelRun(recorder, 'garden');
  const answer = (factKey: string) =>
    saving.record({
      factKey,
      ms: 2000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    });
  return { saving, answer };
}

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  commitLevelRun.mockClear();
  showToast.mockClear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('a level run', () => {
  it('lies on the device after every answer, as if the child left now', () => {
    const { answer } = gardenRun();
    expect(runsInHand()).toEqual([]);
    answer('sk:pattern-add');
    answer('sk:pattern-skip-count');
    const [kept, ...others] = runsInHand();
    expect(others).toEqual([]);
    expect(kept?.delta).toMatchObject({ profileId: 'p1', xp: 20, coins: 10, levels: {} });
    expect(commitLevelRun).not.toHaveBeenCalled();
  });

  it('counts as completed on the device from its celebration on', () => {
    const { saving, answer } = gardenRun();
    answer('sk:pattern-add');
    saving.finished();
    expect(runsInHand()).toHaveLength(1);
    expect(runsInHand()[0]?.delta.levels.garden?.stars).toBe(3);
  });

  it.each([true, false])(
    'keeps its stage once it is finished, left by the card: %s',
    async (completed) => {
      const { saving, answer } = gardenRun();
      answer('sk:pattern-add');
      saving.finished();
      saving.commit({ completed }, 'full');
      expect(commitLevelRun.mock.calls[0]?.[0].delta.levels.garden?.stars).toBe(3);
      await vi.waitFor(() => expect(showToast).toHaveBeenCalledOnce());
      expect(showToast.mock.calls[0]?.[0]).toMatch(/^Hoàn thành màn chơi!/);
    },
  );

  it('left in the middle keeps the answers but not the stage', async () => {
    const { saving, answer } = gardenRun();
    answer('sk:pattern-add');
    saving.commit({ completed: false }, 'full');
    expect(commitLevelRun.mock.calls[0]?.[0].delta).toMatchObject({ xp: 10, coins: 5, levels: {} });
    await Promise.resolve();
    expect(showToast).not.toHaveBeenCalled();
  });

  it('without an answer writes nothing', () => {
    const { saving } = gardenRun();
    saving.commit({ completed: false }, 'full');
    expect(commitLevelRun).not.toHaveBeenCalled();
    expect(runsInHand()).toEqual([]);
  });
});

describe('every level', () => {
  const levels = new URL('../', import.meta.url);
  const files = readdirSync(levels, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => ({ file, source: readFileSync(new URL(file, levels), 'utf8') }));
  const celebrations = files.filter(({ source }) =>
    /exit\(\{ completed: (true|run\.completed) \}\)/.test(source),
  );

  it.each(celebrations)('tells the host when its celebration comes up: $file', ({ source }) => {
    expect(source).toContain('ctx.finished?.()');
  });

  it('is among those looked at', () => {
    expect(celebrations.map(({ file }) => file.split('/')[0]).sort()).toEqual(
      'cave city field forest garden market math1 numberfort shared tower valley workshop'.split(
        ' ',
      ),
    );
  });
});
