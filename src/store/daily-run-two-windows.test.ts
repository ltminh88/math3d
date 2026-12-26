// Two windows of the game on one device each hold their own copy of the child's progress. The day
// of a daily set is judged by what is stored, not by such a copy: two windows that start together
// after a set was cut short both found the day uncounted, and it paid its 10 coins twice.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openGameStore } from './game-store';
import type { GameStore } from './game-store-api';

let databases = 0;
async function twoWindows(): Promise<{ one: GameStore; two: GameStore; dbName: string }> {
  const dbName = `two-windows-${++databases}`;
  const one = await openGameStore({ dbName });
  return { one, two: await openGameStore({ dbName }), dbName };
}

async function stored(dbName: string): Promise<{ coins: number; daily: unknown }> {
  const store = await openGameStore({ dbName });
  const { wallet, daily } = store.getSnapshot();
  store.close();
  return { coins: wallet.coins, daily };
}

describe('the day of a daily set in two windows', () => {
  it('is counted and paid once when both count it at the same time', async () => {
    const { one, two, dbName } = await twoWindows();
    const results = await Promise.all([one.commitDailyRun(20345), two.commitDailyRun(20345)]);
    expect(results.filter(({ counted }) => counted)).toHaveLength(1);
    for (const { daily } of results) expect(daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
    expect(await stored(dbName)).toEqual({
      coins: 10,
      daily: { lastDailyDay: 20345, dailyStreak: 1 },
    });
    one.close();
    two.close();
  });

  it('goes on with the streak the other window counted, not with an older one', async () => {
    const { one, two, dbName } = await twoWindows();
    await one.commitDailyRun(20344);
    await one.commitDailyRun(20345);
    const { daily } = await two.commitDailyRun(20346);
    expect(daily).toEqual({ lastDailyDay: 20346, dailyStreak: 3 });
    expect((await stored(dbName)).coins).toBe(30);
    one.close();
    two.close();
  });

  it('shows the window that comes second the day and the coins as they are stored', async () => {
    const { one, two } = await twoWindows();
    await one.commitDailyRun(20345);
    expect(two.getSnapshot().wallet.coins).toBe(0);
    expect(await two.commitDailyRun(20345)).toMatchObject({ counted: false });
    expect(two.getSnapshot().daily).toEqual({ lastDailyDay: 20345, dailyStreak: 1 });
    expect(two.getSnapshot().wallet.coins).toBe(10);
    one.close();
    two.close();
  });
});
