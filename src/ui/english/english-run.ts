// English run (Phase 1B + 3B + 2A, split in two-modes Phase 1): the run
// the island level shell (1A) calls. Rounds per stage, from the book: the
// planner picks the weakest skill, the round builds the item (or a stored pack item
// joins, its `img:` pictures resolved), a tap-only widget renders it, the miss budget
// reveals after 3 misses, hints narrow the choices, every round records under `sk:en-*`.
// 2A: each stage drills its own unit (a scripted unit plays its script).
// R64: the run resolves after the last round; the shell owns the ending. 3B:
// "🔊 Nghe" speaks the item, "Phụ huynh" unlocks the book pack, `signal`
// aborts mid-run. Round: `english-run-round.ts`; shell: `english-run-widgets.ts`; speech: `english-run-speech.ts`.
// R143: the widget CSS lives here (not only in the daily adapter) — else the
// island run renders the bank/slots unstyled, sentence tiles one per row.
import './english-widgets.css';
import './english-run-phone-landscape.css';
import { newKindStageSkills } from '../../english/content/new-kind-stage-skills';
import { traceStageSkills } from '../../english/content/trace-stage-skills';
import { createItemPlanner, type PlannedRound } from '../../english/engine/item-planner';
import { plannerForUnit } from '../../english/engine/scripted-planner';
import type { EnglishBook } from '../../english/english-books';
import type {
  EnglishItem,
  EnglishPack,
  EnglishSkillId,
  EnglishUnit,
} from '../../english/english-types';
import { fetchEnglishPack } from '../../english/pack/pack-client';
import { openPackStore, type PackStore } from '../../english/pack/pack-storage';
import { resolvePackImages } from '../../english/pack/resolve-pack-images';
import { type RewardPolicy, runBonusOf } from '../../learning/reward-policy';
import type { LevelLearning } from '../../levels/shared/level-types';
import { appSettings } from '../../store/app-settings';
import { playEnglishRound } from './english-run-round';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import { createBrowserEnglishSpeaker } from './english-speaker';
import { tei } from './english-strings';
import { openPackUnlockDialog } from './pack-unlock-dialog';

/** What the island level shell hands the run: its book, stage, DOM root and learning services. */
export interface EnglishRunPort {
  /** The book this run drills (units, skills and pack key come from it). */
  readonly book: EnglishBook;
  /** Stage of this run (1-based; the book holds the stages). */
  readonly stage: number;
  /** Stages that keep the 1-star gate, from the level definition (default 8). */
  readonly legacyStages?: number;
  /** Overlay root for the run's DOM; removed on exit. */
  readonly ui: HTMLElement;
  /** Leitner stats + recorder (answers land under `sk:en-*`). */
  readonly learning: LevelLearning;
  /**
   * Abort mid-run (R57.1, 3B): the shell passes this from the level shell.
   * On abort the widget is removed, the run resolves `{completed: false}`,
   * and the in-progress round is not recorded.
   */
  readonly signal?: AbortSignal;
}

export interface EnglishRunResult {
  /** All rounds played: the level counts as completed (stars, bonus). */
  readonly completed: boolean;
  /** Rounds played in this run (the stage's rounds in a full run). */
  readonly roundsPlayed: number;
  readonly correctCount: number;
  /** Absent = full. The first-clear bonus scales by this (runBonusOf over the rounds played). */
  readonly bonusPolicy?: Exclude<RewardPolicy, 'full'>;
}

/**
 * Stage-map skills for one stage (3A/3B, R238 (A)): the skills the 3A/3B
 * stage-skill maps schedule at this stage. The run merges them into the
 * planner pool — the maps have no other consumer in production code, so
 * filling a map alone would leave its kind unreachable at its own stage.
 */
export function stageMapSkills(book: EnglishBook, stage: number): readonly EnglishSkillId[] {
  return [...traceStageSkills(book.id, stage), ...newKindStageSkills(book.id, stage)];
}

/** Skills of stages before `stage`, in stage order, deduped (the review pool). */
export function earlierSkillIds(book: EnglishBook, stage: number): EnglishSkillId[] {
  const seen = new Set<EnglishSkillId>();
  const out: EnglishSkillId[] = [];
  for (let s = 1; s < stage; s++) {
    for (const skillId of [...book.unitForStage(s).skillIds, ...stageMapSkills(book, s)]) {
      if (!seen.has(skillId)) {
        seen.add(skillId);
        out.push(skillId);
      }
    }
  }
  return out;
}

/**
 * The unit that owns `skillId` among the stages before `stage` — a review
 * round drills the skill from its own unit's words. A stage-map skill (3A
 * trace, 3B new kinds) owns no unit's `skillIds`, so the map is searched
 * too (R271: without it the review fell back to the current unit and the
 * initial-sound generator threw "no answer word" at the recog stages).
 * Falls back to the current unit when no earlier unit owns the skill.
 */
export function unitForSkill(
  book: EnglishBook,
  stage: number,
  skillId: EnglishSkillId,
): EnglishUnit {
  // Three passes. A review unit's skillIds is the blanket catalog, not the
  // skill's home — so first look for a real (non-review) home: a unit that
  // lists the skill, or a stage map that does. Then a review stage whose map
  // introduces the skill (Look 17 for initial-sound). Only if the skill
  // lives nowhere else (e.g. the VR1 numbers topic, which only the stage-8
  // review catalog lists) fall back to a review unit's catalog. R271: CEC 14
  // reviews initial-sound from stage 10 'A', Look 49 from stage 17 — not
  // from the whole-bank review unit, and never from the current recog unit.
  const home = (s: number): EnglishUnit => book.unitForStage(s);
  const inUnit = (s: number): boolean => home(s).skillIds.includes(skillId);
  const inMap = (s: number): boolean => stageMapSkills(book, s).includes(skillId);
  const isReview = (s: number): boolean => home(s).kind === 'review';
  for (let s = 1; s < stage; s++) {
    if (!isReview(s) && (inUnit(s) || inMap(s))) return home(s);
  }
  for (let s = 1; s < stage; s++) {
    if (isReview(s) && inMap(s)) return home(s);
  }
  for (let s = 1; s < stage; s++) {
    if (isReview(s) && inUnit(s)) return home(s);
  }
  return book.unitForStage(stage);
}

/**
 * R157: a book with no content yet (a placeholder) fails inside `generateItem`
 * — no word pool / sentence bank to draw from. That is not a bug: the run
 * simply has nothing to play, so the guard resolves the empty result and the
 * scene shows the empty done card, silently. Any other failure is a real
 * error and is logged so it stays visible in the log.
 */
function isEmptyBookError(error: unknown, unit: EnglishUnit): boolean {
  return (
    error instanceof Error && error.message.startsWith('generateItem:') && unit.words.length === 0
  );
}

/** Live run state for the test hook (`window.__game.island`). */
export interface EnglishRunLive {
  readonly round: number;
  readonly total: number;
  readonly done: boolean;
  readonly skillId: string | null;
  readonly item: EnglishItem | null;
  readonly hintRung: number;
}

let live: EnglishRunLive = {
  round: 0,
  // Pre-run placeholder; the first round overwrites it with the stage's rounds.
  total: 8,
  done: false,
  skillId: null,
  item: null,
  hintRung: 0,
};

export function getEnglishRunLive(): EnglishRunLive {
  return live;
}

/** Daily practice (Phase 6) plays one English item outside the island run
 * and reports it here for the same test hook. The runs never play at once. */
export function setEnglishRunLive(next: EnglishRunLive): void {
  live = next;
}

export async function startEnglishRun(port: EnglishRunPort): Promise<EnglishRunResult> {
  const unit = port.book.unitForStage(port.stage);
  const learning = port.learning;
  // 1A: rounds come from the book (8 for stages 1–8, 10 for appended stages);
  // from stage 9 (past the legacy gate) a non-review stage also reviews the
  // weakest earlier skills, 2 rounds of the run.
  const rounds = port.book.roundsFor(port.stage);
  const reviewApplies = port.stage > (port.legacyStages ?? 8) && unit.kind !== 'review';
  const planner = plannerForUnit(unit, () =>
    // 3A, R238 (A): the unit's skills plus this stage's map skills.
    createItemPlanner({
      skills: [...unit.skillIds, ...stageMapSkills(port.book, port.stage)],
      stats: learning.stats(),
      seed: learning.runSeed ?? learning.sessionNo,
      rounds,
      earlierSkills: reviewApplies ? earlierSkillIds(port.book, port.stage) : undefined,
    }),
  );
  const doc = port.ui.ownerDocument ?? document;
  // 3B: the speaker reads the game's sound setting; the pack loads in the
  // background so the first item mounts at once. The speaker looks up clips
  // in the run's book map (Phase 5: Look has its own map).
  const speaker = createBrowserEnglishSpeaker(() => !appSettings.get().sound, port.book.id);
  const packStorePromise = openPackStore(port.book.packKey);
  let packItems: EnglishItem[] = [];
  const usedPack = new Set<number>();
  const shown: number[] = [];
  // Device writes run one after another, so a late "clear the wrong passphrase" can never land
  // on top of the pack a right passphrase saved just after it.
  let storeWrites: Promise<void> = Promise.resolve();
  const queueStoreWrite = (write: (store: PackStore) => Promise<void>): void => {
    storeWrites = storeWrites
      .then(() => packStorePromise)
      .then(write)
      .catch(() => {});
  };

  const shell = buildEnglishRunShell(doc, {
    onParentUnlock: () => {
      openPackUnlockDialog({
        mount: port.ui,
        doc,
        unlock: async (passphrase) => {
          const result = await fetchEnglishPack(passphrase, {
            stage: port.stage,
            book: port.book.id,
          });
          // The device store is written in the background: on iPad WebKit an IndexedDB open
          // can stall forever, and the dialog must still answer.
          if (!result.ok) {
            if (result.error === 'bad-passphrase')
              queueStoreWrite((store) => store.clearPassphrase());
            return { ok: false, error: result.error };
          }
          queueStoreWrite((store) => store.save(passphrase, result.pack));
          return { ok: true, pack: result.pack };
        },
        onUnlocked: (pack: EnglishPack) => {
          packItems = [...packItems, ...resolvePackImages(pack)];
          shell.root.dataset.packLoaded = 'true';
          shell.say(tei('packLoaded'));
        },
      });
    },
  });
  port.ui.appendChild(shell.root);
  const speech = createEnglishRunSpeech(speaker, shell.say);
  void packStorePromise.then(async (store) => {
    const stored = await store.load().catch(() => null);
    if (stored && shell.root.dataset.packLoaded !== 'true') {
      packItems = resolvePackImages(stored.pack);
      shell.root.dataset.packLoaded = 'true';
    }
  });

  let correctCount = 0;
  let completedRounds = 0;
  const policies: RewardPolicy[] = [];
  let last: PlannedRound | null = null;
  let aborted = false;
  // R157: a round that throws (empty book, broken content) must not reject
  // the run — the child would see a hung screen. Resolve the empty result
  // instead; the scene shows the done card with the empty line.
  let failed = false;
  const onAbort = () => {
    aborted = true;
    shell.resolveNext();
  };
  port.signal?.addEventListener('abort', onAbort, { once: true });
  if (port.signal?.aborted) aborted = true;

  for (let round = 0; round < rounds; round++) {
    if (aborted) break;
    try {
      const played = await playEnglishRound({
        round,
        total: rounds,
        planner,
        last,
        unit,
        bookId: port.book.id,
        reviewUnitFor: (skillId) => unitForSkill(port.book, port.stage, skillId),
        learning,
        packItems,
        usedPack,
        shown,
        shell,
        speaker,
        speech,
        aborted: () => aborted,
        setLive: (next) => {
          live = next;
        },
      });
      last = played.last;
      if (played.aborted) break;
      completedRounds += 1;
      if (played.correct) correctCount += 1;
      policies.push(played.rewardPolicy);
    } catch (error) {
      if (!isEmptyBookError(error, unit)) console.error('[english-run] round failed', error);
      failed = true;
      break;
    }
  }

  if (aborted) {
    port.signal?.removeEventListener('abort', onAbort);
    speaker.dispose();
    live = {
      round: completedRounds,
      total: rounds,
      done: true,
      skillId: null,
      item: null,
      hintRung: 0,
    };
    shell.root.remove();
    return { completed: false, roundsPlayed: completedRounds, correctCount };
  }

  live = {
    round: completedRounds,
    total: rounds,
    done: true,
    skillId: null,
    item: null,
    hintRung: 0,
  };
  // R64: no finish screen — resolve at once; clear the controls so nothing stale stays tappable.
  shell.root.textContent = '';
  port.signal?.removeEventListener('abort', onAbort);
  speaker.dispose();
  // A failed run resolves with what was played (0 rounds for an empty book):
  // the scene shows the done card, the gate stays open, nothing is recorded
  // as completed.
  const bonusPolicy = runBonusOf(policies);
  return {
    completed: !failed && completedRounds === rounds,
    roundsPlayed: completedRounds,
    correctCount,
    ...(bonusPolicy === 'full' ? {} : { bonusPolicy }),
  };
}
