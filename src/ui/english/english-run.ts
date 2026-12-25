// English run: the run the island level shell calls. Rounds per stage,
// from the book: the planner picks the weakest skill, the round builds the
// item (or a stored pack item joins, its `img:` pictures resolved), a
// tap-only widget renders it, the miss budget reveals after 3 misses, hints
// narrow the choices, every round records under `sk:en-*`. Each stage
// drills its own unit (a scripted unit plays its script). The run resolves
// after the last round; the shell owns the ending. "🔊 Nghe" speaks the
// item, "Phụ huynh" unlocks the book pack, `signal` aborts mid-run.
// Skill pools: `english-run-skills.ts`; port/result types:
// `english-run-types.ts`; round: `english-run-round.ts`; shell:
// `english-run-widgets.ts`; speech: `english-run-speech.ts`.
// The widget CSS lives here (not only in the daily adapter) — else the
// island run renders the bank/slots unstyled, sentence tiles one per row.
import './english-widgets.css';
import './english-run-phone-landscape.css';
import './english-low-portrait.css';
import './english-run-short-upright.css';
import './english-run-short-upright-boards.css';
import './english-run-short-upright-choices.css';
import './english-run-short-upright-pairs.css';
import './english-run-short-upright-boards-b.css';
import './english-run-short-upright-number-pictures.css';
import './english-run-low-sideways.css';
import './english-run-low-sideways-choices.css';
import './english-run-low-sideways-boards.css';
import './english-run-low-sideways-pairs.css';
import './english-run-low-sideways-boards-b.css';
import './english-run-low-sideways-color.css';
import './english-run-low-sideways-number-pictures.css';
import './english-run-low-sideways-number-board.css';
import './english-run-low-sideways-cue-row.css';
import './english-letters-on-small-phones.css';
import './read-answer-picture-fill-compact.css';
import './english-ipad-panel.css';
import './english-ipad-panel-landscape.css';
import './english-ipad-boards.css';
import './english-ipad-boards-landscape.css';
import { createItemPlanner, type PlannedRound } from '../../english/engine/item-planner';
import { plannerForUnit } from '../../english/engine/scripted-planner';
import type { EnglishUnit } from '../../english/english-types';
import { NO_LAST_RUN } from '../../learning/last-run-items';
import { type RewardPolicy, runBonusOf } from '../../learning/reward-policy';
import { appSettings } from '../../store/app-settings';
import { setEnglishRunLive } from './english-run-live';
import { createEnglishRunPack } from './english-run-pack';
import { playEnglishRound } from './english-run-round';
import { earlierSkillIds, stageMapSkills, unitForSkill } from './english-run-skills';
import { createEnglishRunSpeech } from './english-run-speech';
import type { EnglishRunPort, EnglishRunResult } from './english-run-types';
import { buildEnglishRunShell } from './english-run-widgets';
import { createBrowserEnglishSpeaker } from './english-speaker';
import { tei } from './english-strings';
import { openPackUnlockDialog } from './pack-unlock-dialog';
import { preloadValueCheckArt } from './value-check-art-loader';

export { earlierSkillIds, stageMapSkills, unitForSkill } from './english-run-skills';
export type { EnglishRunPort, EnglishRunResult } from './english-run-types';

/**
 * A book with no content yet (a placeholder) fails inside `generateItem`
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

export { type EnglishRunLive, getEnglishRunLive, setEnglishRunLive } from './english-run-live';

export async function startEnglishRun(port: EnglishRunPort): Promise<EnglishRunResult> {
  const unit = port.book.unitForStage(port.stage);
  const learning = port.learning;
  // Rounds come from the book (8 for stages 1–8, 10 for appended stages);
  // from stage 9 (past the legacy gate) a non-review stage also reviews the
  // weakest earlier skills, 2 rounds of the run.
  const rounds = port.book.roundsFor(port.stage);
  const reviewApplies = port.stage > (port.legacyStages ?? 8) && unit.kind !== 'review';
  const planner = plannerForUnit(unit, () =>
    // The unit's skills plus this stage's map skills (see stageMapSkills).
    createItemPlanner({
      skills: [...unit.skillIds, ...stageMapSkills(port.book, port.stage)],
      stats: learning.stats(),
      seed: learning.runSeed ?? learning.sessionNo,
      rounds,
      earlierSkills: reviewApplies ? earlierSkillIds(port.book, port.stage) : undefined,
    }),
  );
  // Scene drawings load in the background only for a script that can play them.
  if (unit.script?.some((slot) => slot.kind === 'value-check')) preloadValueCheckArt();
  const doc = port.ui.ownerDocument ?? document;
  // The speaker reads the game's sound setting; the pack loads in the
  // background so the first item mounts at once. The speaker looks up clips
  // in the run's book map (Look has its own map).
  const speaker = createBrowserEnglishSpeaker(() => !appSettings.get().sound, port.book.id);
  const usedPack = new Set<number>();
  const shown: number[] = [];

  const shell = buildEnglishRunShell(doc, {
    onParentUnlock: () => {
      openPackUnlockDialog({
        mount: port.ui,
        doc,
        unlock: pack.unlock,
        onUnlocked: (unlocked) => {
          pack.onUnlocked(unlocked);
          shell.say(tei('packLoaded'));
        },
      });
    },
  });
  const pack = createEnglishRunPack(port.book, port.stage, shell.root);
  port.ui.appendChild(shell.root);
  const speech = createEnglishRunSpeech(speaker, shell.say);

  let correctCount = 0;
  let solvedCount = 0;
  let completedRounds = 0;
  const policies: RewardPolicy[] = [];
  let last: PlannedRound | null = null;
  let aborted = false;
  // A round that throws (empty book, broken content) must not reject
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
        lastRun: learning.lastRun ?? NO_LAST_RUN,
        packItems: pack.items(),
        packRefItems: pack.refItems(),
        packGate: { stage: port.stage, itemStages: pack.itemStages() },
        usedPack,
        shown,
        shell,
        speaker,
        speech,
        aborted: () => aborted,
        onRound: port.onRound,
        onSolved: () => {
          solvedCount += 1;
          port.onCorrect?.(solvedCount, rounds);
        },
        setLive: setEnglishRunLive,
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
    pack.dispose();
    setEnglishRunLive({
      round: completedRounds,
      total: rounds,
      done: true,
      skillId: null,
      item: null,
      hintRung: 0,
    });
    shell.root.remove();
    return { completed: false, roundsPlayed: completedRounds, correctCount };
  }

  setEnglishRunLive({
    round: completedRounds,
    total: rounds,
    done: true,
    skillId: null,
    item: null,
    hintRung: 0,
  });
  // No finish screen — resolve at once; clear the controls so nothing stale stays tappable.
  shell.root.textContent = '';
  port.signal?.removeEventListener('abort', onAbort);
  speaker.dispose();
  pack.dispose();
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
