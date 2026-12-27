// One English item inside the daily dialog (Phase 6): the same tap-only
// widget, speaker and miss budget as the island run, but a single item in the
// shared dialog's chrome instead of the island run's header and footer.
// Own content only — a stored pack never joins here (the pack is island-only).
// Dynamically imported from practice-run.ts, so the widgets, the speaker and
// their CSS stay out of the daily dialog's chunk until the first English item.
import './english-widgets.css';
import type { EnglishSkillId } from '../../english/english-types';
import type { Rng } from '../../learning/seeded-rng';
import { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { appSettings } from '../../store/app-settings';
import { skillItemHtml } from '../daily-skill-item';
import { gameState } from '../game-state';
import { byId } from '../icons';
import { announce } from '../kit/aria-announcer';
import { dailyHintStep } from './english-daily-hint';
import { drawDailyEnglishItem } from './english-daily-item-draw';
import { type EnglishDailyItemCallbacks, englishDailyHooks } from './english-daily-item-hooks';
import {
  dailySpeaker,
  dailyWidgetSpeech,
  disposeDailySpeaker,
  hushDailySpeaker,
  takeMutedPrompt,
} from './english-daily-speaker';
import { setEnglishRunLive } from './english-run';
import { tei } from './english-strings';
import type { EnglishWidget } from './english-widget-layout';
import { mountWidget } from './english-widget-mount';

export type { EnglishDailyItemCallbacks } from './english-daily-item-hooks';
/** Body HTML for the item: the shared daily chrome with the English badge. */
export function englishItemHtml(index: number, total: number, noteText: string | null): string {
  return skillItemHtml(index, total, noteText, `🇬🇧 ${tei('dailyBadge')}`);
}

/** Mounts one English item in the open dialog; the caller owns the dialog itself. */
export function mountEnglishDailyItem(opts: {
  skillId: EnglishSkillId;
  box: number;
  isLast: boolean;
  rng: Rng;
  /** Fingerprints the skill remembers (the skill's `seen`). */
  seen: readonly number[];
  /** What the previous daily run showed: drawn last, like `seen`. */
  previous?: readonly number[];
  /** What this run already showed: drawn last, after the previous run. */
  shown?: readonly number[];
  signal: AbortSignal;
  cb: EnglishDailyItemCallbacks;
}): { destroy(): void; readonly fingerprint: number } {
  const { skillId, box, isLast, rng, seen, previous, shown, signal, cb } = opts;
  const { item, fingerprint } = drawDailyEnglishItem(skillId, box, rng, seen, previous, shown);
  const budget = new StepMissBudget();
  const startedAt = performance.now();
  let widget: EnglishWidget | null = null;

  const root = byId('dialog-content');
  const stepsHost = root.querySelector('.daily-steps') as HTMLElement;
  const feedbackEl = root.querySelector('.feedback') as HTMLElement;
  const hintButton = root.querySelector('.daily-hint') as HTMLButtonElement;
  const nextButton = root.querySelector('.daily-next') as HTMLButtonElement;
  const leaveButton = root.querySelector('.daily-leave') as HTMLButtonElement;
  const say = (text: string, tone: 'success' | 'gentle' | '' = '') => {
    feedbackEl.textContent = text;
    feedbackEl.className = `feedback ${tone}`.trim();
    announce(text);
  };

  // The test hook reads the live item for its answer (`window.__game.island`,
  // `currentAnswer()`); the island run and the daily run never play at once.
  setEnglishRunLive({ round: 1, total: 1, done: false, skillId, item, hintRung: 0 });
  const clearLive = () =>
    setEnglishRunLive({ round: 1, total: 1, done: true, skillId: null, item: null, hintRung: 0 });

  if (signal.aborted) disposeDailySpeaker();
  else signal.addEventListener('abort', disposeDailySpeaker, { once: true });

  const hooks = englishDailyHooks({
    item,
    skillId,
    isLast,
    fingerprint,
    budget,
    startedAt,
    hintButton,
    nextButton,
    say,
    clearLive,
    widget: () => widget,
    cb: {
      ...cb,
      onAnswered: (outcome) => {
        // Nothing left to stop on the last item: the leave button goes, but
        // keeps its place so the frame does not move.
        if (isLast) leaveButton.style.visibility = 'hidden';
        cb.onAnswered(outcome);
      },
    },
  });
  // Tier 3 listen-only: hide the word once audio exists for it (as on the island).
  const hideWord =
    item.kind === 'listen-pick-picture' &&
    item.listenOnly === true &&
    dailySpeaker().isAvailable(item.word);
  widget = mountWidget(
    item,
    hooks,
    dailyWidgetSpeech((notice) => say(tei(notice))),
    hideWord,
  );
  stepsHost.appendChild(widget.element);
  if (!appSettings.get().sound && takeMutedPrompt()) {
    say(tei('soundOff'));
  }

  const hint = () => {
    if (!widget || nextButton.hidden === false) return;
    const rung = budget.takeHint(2);
    setEnglishRunLive({ round: 1, total: 1, done: false, skillId, item, hintRung: rung });
    if (rung === 1 || rung === 2) {
      // The island run's step picks the line for this kind, so the words
      // always match what the widget just did.
      say(tei(dailyHintStep(item, rung, widget).message));
    }
    hintButton.disabled = budget.hint.rung >= 2;
    gameState.audio.hint();
  };
  // R143: usable before the first miss (a disabled hint looks dead).
  hintButton.disabled = false;
  hintButton.addEventListener('click', hint);
  nextButton.addEventListener('click', () => cb.onNext());
  leaveButton.addEventListener('click', () => cb.onLeave());
  // Announce the badge + the widget's cue line — never the item's text: the
  // cue is the instruction ("tap the picture for this word"), while speaking
  // the word itself would give a listen-only item away.
  announce(
    `${tei('dailyBadge')} ${widget.element.querySelector('.english-cue')?.textContent ?? ''}`,
  );

  return {
    fingerprint,
    destroy: () => {
      widget?.destroy();
      hushDailySpeaker();
      clearLive();
    },
  };
}
