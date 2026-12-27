// Test fake for the voice of the questions: an engine that makes no sound. It notes what it is
// given, and a test says when words start and end.
import type { SynthLike, UtteranceLike } from '../../core/audio/speech-narrator';
import type { VoiceLike } from '../../core/audio/speech-voice-picker';

export const VIETNAMESE: VoiceLike = { lang: 'vi-VN', name: 'Vietnamese', localService: true };
export const ENGLISH: VoiceLike = { lang: 'en-US', name: 'English', localService: true };

export type FakeWords = UtteranceLike & {
  onend?: (() => void) | null;
  onerror?: (() => void) | null;
};

export class FakeSpeech implements SynthLike<VoiceLike> {
  /** What a child would hear, in order. */
  readonly words: FakeWords[] = [];
  /** Utterances without words: they only wake the engine. */
  readonly wakes: FakeWords[] = [];
  cancels = 0;
  private readonly listeners = new Set<() => void>();

  constructor(private voices: VoiceLike[] = [VIETNAMESE, ENGLISH]) {}

  getVoices(): VoiceLike[] {
    return this.voices;
  }

  speak(utterance: UtteranceLike): void {
    (utterance.text.trim() ? this.words : this.wakes).push(utterance);
  }

  cancel(): void {
    this.cancels += 1;
  }

  addEventListener(_type: 'voiceschanged', listener: () => void): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'voiceschanged', listener: () => void): void {
    this.listeners.delete(listener);
  }

  /** The device lists other voices from now on; `silently`: without telling. */
  list(voices: VoiceLike[], silently = false): void {
    this.voices = voices;
    if (!silently) for (const listener of [...this.listeners]) listener();
  }

  get said(): string[] {
    return this.words.map((words) => words.text);
  }

  get last(): FakeWords {
    const words = this.words.at(-1);
    if (!words) throw new Error('nothing was said');
    return words;
  }
}
