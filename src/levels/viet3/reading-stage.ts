// What a reading stage puts in place of the shared card: a run of two texts, a card with room for
// them, and the text beside its questions. The screen stays on while the child reads, and
// is let go at the card at the end, so a forgotten iPad does not stay lit till its battery.
import { keepScreenOn } from '../../ui/kit/screen-wake-lock';
import { isReadingItem } from '../../viet3/reading-question';
import { planReadingRun } from '../../viet3/reading-run';
import type { ReadingText } from '../../viet3/reading-text';
import type { Grade1StageScene } from '../math1/grade1-stage-scene';
import type { LevelContext } from '../shared/level-types';
import { createTextPane, type TextPane } from './text-pane';
import './viet3-reading-card.css';
import './viet3-reading-card-small.css';
import './viet3-reading-card-phones.css';
import './viet3-around-the-card.css';
import './viet3-text.css';

export function readingStage(
  ctx: LevelContext,
  texts: readonly ReadingText[],
): Pick<Grade1StageScene, 'rounds' | 'cardClass' | 'onRoundShown' | 'onRunDone'> {
  const { signal } = ctx.disposer;
  let text: TextPane | undefined;
  const reading = new AbortController();
  signal.addEventListener('abort', () => reading.abort(), { once: true });
  keepScreenOn(reading.signal);
  return {
    rounds: planReadingRun(ctx.learning, ctx.stage, texts),
    cardClass: 'viet3-reading-card',
    onRoundShown(card, { item }) {
      if (!isReadingItem(item)) return;
      const questions = card.closest('.numberfort-card');
      const hints = ctx.ui.querySelector<HTMLElement>('.numberfort-hint');
      if (!text && questions && hints) {
        text = createTextPane(hints, signal);
        questions.before(text.element);
      }
      text?.show(item);
    },
    onRunDone: () => reading.abort(),
  };
}
