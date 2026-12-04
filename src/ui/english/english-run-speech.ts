// Run speech (two-modes Phase 1, split from english-run.ts, move-only):
// the "🔊 Nghe" behaviour — one "bật âm thanh" prompt per run while muted,
// one parent notice per run when an item has no audio at all. Both go
// through the feedback line so the child never meets a silent item unawares.
// A read-aloud the widget starts on its own (a finished answer) writes no
// notice: the feedback line then holds the praise, which must stay.
import type { EnglishSpeaker } from './english-speaker';
import { tei } from './english-strings';

export interface EnglishRunSpeech {
  readonly onSpeak: (text: string) => Promise<void>;
  /** Read a finished answer aloud; never writes to the feedback line. */
  readonly readAloud: (text: string) => Promise<void>;
  /** Say the "bật âm thanh" prompt once per run (the round calls it after mount while muted). */
  readonly promptMutedOnce: () => void;
}

export function createEnglishRunSpeech(
  speaker: EnglishSpeaker,
  say: (text: string) => void,
): EnglishRunSpeech {
  let mutedPromptShown = false;
  let audioNoticeShown = false;
  let unlockPrimed = false;
  const speak = (text: string) => {
    if (!unlockPrimed) {
      unlockPrimed = true;
      speaker.unlock();
    }
    return speaker.speak(text);
  };
  return {
    readAloud: async (text: string) => {
      await speak(text);
    },
    onSpeak: async (text: string) => {
      const result = await speak(text);
      if (!result.played && result.reason === 'muted') say(tei('soundOff'));
      else if (!result.played && result.reason === 'unavailable' && !audioNoticeShown) {
        audioNoticeShown = true;
        say(tei('noAudio'));
      }
    },
    promptMutedOnce: () => {
      if (mutedPromptShown) return;
      mutedPromptShown = true;
      say(tei('soundOff'));
    },
  };
}
