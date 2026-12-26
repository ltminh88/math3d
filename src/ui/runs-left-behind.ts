// Runs the device cut short (run-in-hand.ts) are written at the next start of the game, before
// anything shows the child's progress, as if she had left them by their button: every answered
// question counts and pays what it paid then. A run that had been played to its end keeps its stage
// and the first-completion bonus too.
import { defineStrings } from '../i18n/i18n';
import { DAILY_FINISH_COINS } from '../learning/daily-streak';
import type { SessionDelta } from '../learning/learning-types';
import { firstCompletionBonus } from '../levels/shared/level-run-result';
import { appSettings } from '../store/app-settings';
import type { GameStore } from '../store/game-store-api';
import { quickCheckPatch, quickCheckStateOf } from '../store/quick-check-per-profile';
import { PendingSessionCommits } from './pending-session-commits';
import { forgetRunInHand, type KeptRun, runsInHand, unlessPlayed } from './run-in-hand';

const tl = defineStrings('runsLeftBehind', {
  vi: {
    saved: 'Bài làm lần trước của bạn đã được lưu.',
    savedWith: 'Bài làm lần trước của bạn đã được lưu: {earned}.',
    xp: '+{n} XP',
    coins: '+{n} xu',
    eCoins: '+{n} xu tiếng Anh',
  },
  en: {
    saved: 'Your answers from last time are saved.',
    savedWith: 'Your answers from last time are saved: {earned}.',
    xp: '+{n} XP',
    coins: '+{n} coins',
    eCoins: '+{n} English coins',
  },
});

type Earned = Pick<SessionDelta, 'xp' | 'coins' | 'eCoins'>;
/** What was written for a child who has not been told of it yet, by profile. */
const untold = new Map<string, Earned>();

function addEarned(profileId: string, more: Earned): void {
  const { xp, coins, eCoins = 0 } = untold.get(profileId) ?? { xp: 0, coins: 0 };
  untold.set(profileId, {
    xp: xp + more.xp,
    coins: coins + more.coins,
    eCoins: eCoins + (more.eCoins ?? 0),
  });
}

/** Tells the child, once, that the runs are saved: "… đã được lưu: +40 XP, +20 xu." */
export function savedRunsNote(profileId: string): string | undefined {
  const earned = untold.get(profileId);
  if (!earned) return undefined;
  untold.delete(profileId);
  const parts = (['xp', 'coins', 'eCoins'] as const)
    .filter((kind) => (earned[kind] ?? 0) > 0)
    .map((kind) => tl(kind, { n: earned[kind] ?? 0 }));
  return parts.length > 0 ? tl('savedWith', { earned: parts.join(', ') }) : tl('saved');
}

/**
 * What finishing the run is worth besides its answers: the daily set's own day (a day already
 * counted pays nothing again), or the stamp of the quick check.
 */
async function countFinish(store: GameStore, { delta, finish }: KeptRun): Promise<void> {
  if (!finish) return;
  if ('dailyDay' in finish) {
    const { counted } = await store.commitDailyRun(finish.dailyDay);
    if (counted) addEarned(delta.profileId, { xp: 0, coins: DAILY_FINISH_COINS });
    return;
  }
  const { quickCheckAt: at, pending } = finish;
  const settings = appSettings.get();
  const { profile } = store.getSnapshot();
  if ((quickCheckStateOf(settings, profile).at ?? 0) < at)
    appSettings.update(quickCheckPatch(settings, profile, { at, pending }));
}

/**
 * Writes the run and what finishing it is worth. A second window that started at the same time may
 * have written both a moment ago: then nothing is paid again, and this one catches up with them.
 * The record is read anew now that no page plays the run: the one that let go of it a moment ago
 * may have added the last answer to it.
 */
async function writeRun(store: GameStore, known: KeptRun): Promise<void> {
  const run = runsInHand().find(({ delta }) => delta.batchId === known.delta.batchId) ?? known;
  const commits = new PendingSessionCommits();
  commits.push({
    session: run,
    bonus: firstCompletionBonus(Object.keys(run.delta.levels)[0] ?? '', run),
    finish: () => countFinish(store, run),
    onCommitted: (delta) => addEarned(delta.profileId, delta),
  });
  const refused = await commits.commitAll(store);
  if (refused) throw refused;
}

/**
 * Writes the active child's runs that no page plays any more. The other child's runs wait until
 * that child is the active one. Never throws: a run that cannot be written now stays for the next
 * start, unless the store refused it for good.
 */
export async function writeRunsLeftBehind(store: GameStore): Promise<void> {
  const runs = runsInHand();
  // In a store that lives in memory they would be lost again with this page.
  if (runs.length === 0 || !store.persistent) return;
  try {
    const active = store.getSnapshot().profile.id;
    const children = new Set((await store.listProfiles()).map(({ id }) => id));
    for (const run of runs) {
      const { batchId, profileId } = run.delta;
      // A reset or an imported save code gave the child a new profile: the old progress is gone.
      if (!children.has(profileId)) forgetRunInHand(batchId);
      else if (profileId === active)
        await unlessPlayed(batchId, () => writeRun(store, run)).catch(report);
    }
  } catch (err) {
    report(err);
  }
}

const report = (err: unknown): void => console.error('A run left behind could not be written', err);
