// Run speech (two-modes Phase 1, split from english-run.ts, move-only):
// the "🔊 Nghe" behaviour — one "bật âm thanh" prompt per run while muted,
// one parent notice per run when an item has no audio at all. Both go
// through the feedback line so the child never meets a silent item unawares.
// Speech the widget starts on its own (auto-play on mount, a finished trace,
// a finished answer) writes no notice: it runs outside a tap, where an iPad
// refuses audio anyway, and the feedback line may hold praise that must stay.
// An answer or the next item drops the notice of a tap still waiting for
// its late speech check, so it never lands on a later screen.
import type { EnglishSpeaker } from './english-speaker';
import { tei } from './english-strings';

export interface EnglishRunSpeech {
  readonly onSpeak: (text: string) => Promise<void>;
  /** Speech the widget starts on its own; never writes to the feedback line. */
  readonly readAloud: (text: string) => Promise<void>;
  /** Drops the notice of a tap still waiting (the child answered, or the item changed). */
  readonly cancelNotes: () => void;
  /** Say the "bật âm thanh" prompt once per run (the round calls it after mount while muted). */
  readonly promptMutedOnce: () => void;
}

export function createEnglishRunSpeech(
  speaker: EnglishSpeaker,
  say: (text: string) => void,
): EnglishRunSpeech {
  let mutedPromptShown = false;
  let audioNoticeShown = false;
  let notesTurn = 0;
  return {
    readAloud: async (text: string) => {
      await speaker.speak(text);
    },
    onSpeak: async (text: string) => {
      const turn = notesTurn;
      const result = await speaker.speak(text, 'tap');
      if (turn !== notesTurn || result.played) return;
      if (result.reason === 'muted') say(tei('soundOff'));
      else if (result.reason === 'unavailable' && !audioNoticeShown) {
        audioNoticeShown = true;
        say(tei('noAudio'));
      }
    },
    cancelNotes: () => {
      notesTurn += 1;
    },
    promptMutedOnce: () => {
      if (mutedPromptShown) return;
      mutedPromptShown = true;
      say(tei('soundOff'));
    },
  };
}
