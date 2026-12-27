// The one-per-run English speaker for daily items (Phase 6): the speaker is
// created on the first English item of a run and disposed when the run ends,
// so a second English item in the same run reuses it. The per-run flags live
// here too, so disposing resets them for the next run. Daily runs mix CEC and
// Look items, so the speaker looks in both audio maps (R180).
import { appSettings } from '../../store/app-settings';
import { createBrowserEnglishSpeaker } from './english-speaker';

type DailySpeaker = ReturnType<typeof createBrowserEnglishSpeaker>;
let speaker: DailySpeaker | null = null;
let mutedPromptShown = false;
let audioNoticeShown = false;

/** The run's speaker, created on first use. */
export function dailySpeaker(): DailySpeaker {
  if (!speaker) speaker = createBrowserEnglishSpeaker(() => !appSettings.get().sound, 'both');
  return speaker;
}

/** Ends what the last question was saying: the next one may be read aloud by another voice. */
export function hushDailySpeaker(): void {
  speaker?.stop();
}

/** Disposes the run's speaker and resets the per-run flags. */
export function disposeDailySpeaker(): void {
  speaker?.dispose();
  speaker = null;
  mutedPromptShown = false;
  audioNoticeShown = false;
}

/** True the first time the game is muted in a run (false after, until dispose). */
export function takeMutedPrompt(): boolean {
  if (mutedPromptShown) return false;
  mutedPromptShown = true;
  return true;
}

/** Speaks a tap's text; a muted or unavailable outcome is reported via onNotice, unless
 * `stillWanted` says the child has answered or moved on since the tap. */
export async function speakDaily(
  text: string,
  onNotice: (notice: 'soundOff' | 'noAudio') => void,
  stillWanted: () => boolean = () => true,
): Promise<void> {
  const result = await dailySpeaker().speak(text, 'tap');
  if (result.played || !stillWanted()) return;
  if (result.reason === 'muted') onNotice('soundOff');
  else if (result.reason === 'unavailable' && !audioNoticeShown) {
    audioNoticeShown = true;
    onNotice('noAudio');
  }
}

/** The widget's speech: a speaker tap reports its notice; speech the widget starts on its own
 * (auto-play, a finished trace or answer) reports nothing, so the praise on the feedback line
 * stays. An answer or the next item drops the notice of a tap still waiting. */
export function dailyWidgetSpeech(onNotice: (notice: 'soundOff' | 'noAudio') => void) {
  let notesTurn = 0;
  return {
    onSpeak: (text: string) => {
      const turn = notesTurn;
      void speakDaily(text, onNotice, () => turn === notesTurn);
    },
    readAloud: (text: string) => void dailySpeaker().speak(text),
    cancelNotes: () => {
      notesTurn += 1;
    },
  };
}
