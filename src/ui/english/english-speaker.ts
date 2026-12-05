// English speaker (Phase 3B): clip → Web Speech en-US → read item.
// Order: the pre-generated MP3 clips for the text (english-clip-urls) first;
// else Web Speech with an en-US voice at rate 0.8; with neither, the caller
// turns the item into a read item and shows one parent notice. Muted game:
// nothing plays — the caller shows the "bật âm thanh" prompt instead.
//
// iOS WebKit (Safari, and Chrome on iPad) allows audio and speech only in
// the tap's own call stack, so both start before any await: the clip's
// play() and, with no clip, speechSynthesis.speak(). It may load voices after
// the speaker exists without firing voiceschanged, so the voice list is read
// again at tap time; and cancel() right before speak() can drop the new
// utterance, so cancel() runs only when something is still speaking. Speech
// after a refused clip comes after an await, where WebKit may block it
// without an error: it counts as played only once the utterance starts.

import type { SynthLike, UtteranceLike } from '../../core/audio/speech-narrator';
import { pickVoice, type VoiceLike } from '../../core/audio/speech-voice-picker';
import type { EnglishBookId } from '../../english/english-types';
import { createClipPlayer } from './english-clip-player';
import { clipLookupFor, clipUrlsFor } from './english-clip-urls';

export { englishClipUrlAny, englishClipUrlForBook } from './english-clip-urls';

/** How long speech started after a refused clip may take to begin before it counts as blocked. */
export const LATE_SPEECH_START_MS = 2000;

export type EnglishSpeakResult =
  | { readonly played: true; readonly via: 'clip' | 'speech' }
  | { readonly played: false; readonly reason: 'muted' | 'unavailable' };

export interface EnglishSpeakerDeps<V extends VoiceLike> {
  /** The clips that say the text, in order, or null when it has none. */
  clipUrlsFor: (text: string) => readonly string[] | null;
  /** Play clips back to back; rejects when the first one is refused (falls back to speech). */
  playClips: (urls: readonly string[]) => Promise<void>;
  synth: SynthLike<V> | null;
  createUtterance: (text: string) => UtteranceLike;
  isMuted: () => boolean;
}

/** Resolves true when the engine reports the utterance has started. */
type SpeechStart = { readonly started: Promise<true> } | null;

/** Speaker with injected deps (fakes in tests, browser wiring below). */
export class EnglishSpeaker<V extends VoiceLike = VoiceLike> {
  private voices: V[] = [];
  private readonly onVoices = () => this.refreshVoices();

  constructor(private readonly deps: EnglishSpeakerDeps<V>) {
    deps.synth?.addEventListener('voiceschanged', this.onVoices);
    this.refreshVoices();
  }

  private refreshVoices(): void {
    try {
      this.voices = this.deps.synth?.getVoices() ?? [];
    } catch {
      this.voices = [];
    }
  }

  private voice(): V | null {
    if (this.voices.length === 0) this.refreshVoices();
    return pickVoice(this.voices, 'en');
  }

  /** True when a clip exists for the text or an English voice is available. */
  isAvailable(text: string): boolean {
    return this.deps.clipUrlsFor(text) !== null || this.voice() !== null;
  }

  /** Speak the text; never throws — failures fall through to the next branch. */
  async speak(text: string): Promise<EnglishSpeakResult> {
    if (!text.trim()) return { played: false, reason: 'unavailable' };
    if (this.deps.isMuted()) return { played: false, reason: 'muted' };
    const clips = this.deps.clipUrlsFor(text);
    if (clips === null) {
      const started = this.startSpeech(text);
      return started ? { played: true, via: 'speech' } : { played: false, reason: 'unavailable' };
    }
    try {
      await this.deps.playClips(clips);
      return { played: true, via: 'clip' };
    } catch {
      // Clip refused (autoplay / missing file) — fall through to speech.
    }
    const speech = this.startSpeech(text);
    if (speech && (await this.startsSoon(speech.started))) {
      return { played: true, via: 'speech' };
    }
    return { played: false, reason: 'unavailable' };
  }

  private startSpeech(text: string): SpeechStart {
    const { synth } = this.deps;
    const voice = synth ? this.voice() : null;
    if (!synth || !voice) return null;
    try {
      if (synth.speaking || synth.pending) synth.cancel();
      const utterance = this.deps.createUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.8;
      utterance.volume = 1;
      const started = new Promise<true>((resolve) => {
        utterance.onstart = () => resolve(true);
      });
      synth.speak(utterance);
      return { started };
    } catch {
      return null;
    }
  }

  private async startsSoon(started: Promise<true>): Promise<boolean> {
    if (this.deps.synth?.speaking) return true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<false>((resolve) => {
      timer = setTimeout(() => resolve(false), LATE_SPEECH_START_MS);
    });
    const result = await Promise.race([started, timeout]);
    clearTimeout(timer);
    return result;
  }

  dispose(): void {
    try {
      this.deps.synth?.cancel();
    } catch {
      // Dispose is best-effort.
    }
    this.deps.synth?.removeEventListener('voiceschanged', this.onVoices);
  }
}

/** Browser wiring: clips from the run's book audio map ('both' looks in both
 * maps, for runs that mix books), `speechSynthesis`, one reused audio element. */
export function createBrowserEnglishSpeaker(
  isMuted: () => boolean,
  bookId: EnglishBookId | 'both' = 'cec',
): EnglishSpeaker<SpeechSynthesisVoice> {
  const supported =
    typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  const lookup = clipLookupFor(bookId);
  const playClips = createClipPlayer((url) => new Audio(url));
  return new EnglishSpeaker<SpeechSynthesisVoice>({
    clipUrlsFor: (text) => clipUrlsFor(lookup, text),
    playClips,
    synth: supported ? (speechSynthesis as unknown as SynthLike<SpeechSynthesisVoice>) : null,
    createUtterance: (text) => new SpeechSynthesisUtterance(text) as unknown as UtteranceLike,
    isMuted,
  });
}
