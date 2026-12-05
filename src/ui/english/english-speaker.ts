// English speaker (Phase 3B): clips (english-clip-urls) → Web Speech en-US at rate 0.8 → read
// item with one parent notice. Muted: nothing plays; the caller shows "bật âm thanh".
// iOS WebKit allows audio and speech only in the tap's own call stack, so play() and, with no
// clip, speak() start before any await. Speech after a refused clip comes after an await, where
// WebKit blocks it until a speak() has run in a tap: it counts only once it starts. A text whose
// clip a tap could not play is spoken inside the next tap, with no clip first (that speak() also
// lets later speech sound); speech never starts next to a clip in one tap, so it cannot disturb
// playback. Voices are re-read at tap time (no voiceschanged on WebKit); cancel() runs only when
// something is speaking or queued (cancel then speak can drop the new utterance). A clip list
// and an utterance never overlap: each stops the other.

import type { SynthLike, UtteranceLike } from '../../core/audio/speech-narrator';
import { pickVoice, type VoiceLike } from '../../core/audio/speech-voice-picker';
import type { EnglishBookId } from '../../english/english-types';
import { appSettings } from '../../store/app-settings';
import { createClipPlayer } from './english-clip-player';
import { clipLookupFor, clipUrlsFor } from './english-clip-urls';

export { englishClipUrlAny, englishClipUrlForBook } from './english-clip-urls';

/** How long speech started after a refused clip may take to begin before it counts as blocked. */
export const LATE_SPEECH_START_MS = 3500;

export type EnglishSpeakResult =
  | { readonly played: true; readonly via: 'clip' | 'speech' }
  | { readonly played: false; readonly reason: 'muted' | 'unavailable' | 'stopped' };

/** 'tap': inside the child's tap; 'auto': the game speaks on its own (mount, a drag, an answer). */
export type SpeakOrigin = 'tap' | 'auto';

export interface EnglishSpeakerDeps<V extends VoiceLike> {
  /** The clips that say the text, in order, or null when it has none. */
  clipUrlsFor: (text: string) => readonly string[] | null;
  /** Play clips back to back; rejects when the first one is refused (falls back to speech). */
  playClips: (urls: readonly string[]) => Promise<void>;
  /** Pause the clip list still playing. */
  stopClips: () => void;
  synth: SynthLike<V> | null;
  createUtterance: (text: string) => UtteranceLike;
  isMuted: () => boolean;
  /** Calls `onMuted` when the game is muted; returns the unsubscribe. */
  watchMute?: (onMuted: () => void) => () => void;
}

type SpeechStart = { readonly started: Promise<true> };
type LateOutcome = 'started' | 'late' | 'stopped';

const UNAVAILABLE: EnglishSpeakResult = { played: false, reason: 'unavailable' };
const STOPPED: EnglishSpeakResult = { played: false, reason: 'stopped' };

/** Speaker with injected deps (fakes in tests, browser wiring below). */
export class EnglishSpeaker<V extends VoiceLike = VoiceLike> {
  private voices: V[] = [];
  private readonly onVoices = () => this.refreshVoices();
  private readonly refusedInTap = new Set<string>();
  private queued: { readonly text: string; readonly start: SpeechStart } | null = null;
  private endLateCheck: (() => void) | null = null;
  private turn = 0;
  private readonly unwatchMute: (() => void) | undefined;

  constructor(private readonly deps: EnglishSpeakerDeps<V>) {
    deps.synth?.addEventListener('voiceschanged', this.onVoices);
    this.refreshVoices();
    this.unwatchMute = deps.watchMute?.(() => this.stop());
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
  async speak(text: string, origin: SpeakOrigin = 'auto'): Promise<EnglishSpeakResult> {
    if (!text.trim()) return UNAVAILABLE;
    if (this.deps.isMuted()) return { played: false, reason: 'muted' };
    const turn = ++this.turn;
    this.endLateCheck?.();
    const clips = this.deps.clipUrlsFor(text);
    if (clips === null || (origin === 'tap' && this.refusedInTap.has(text))) {
      if (this.startSpeech(text, origin === 'tap')) return { played: true, via: 'speech' };
      if (clips === null) return UNAVAILABLE;
    }
    this.cancelSpeech();
    try {
      await this.deps.playClips(clips);
      return { played: true, via: 'clip' };
    } catch {}
    if (turn !== this.turn) return STOPPED;
    if (origin === 'tap') this.refusedInTap.add(text);
    const speech = this.startSpeech(text, false);
    if (!speech) return UNAVAILABLE;
    const outcome = await this.startsSoon(speech.started);
    if (outcome === 'started') return { played: true, via: 'speech' };
    return outcome === 'stopped' || turn !== this.turn ? STOPPED : UNAVAILABLE;
  }

  /** `inTap`: started inside a tap, so a quick second tap may reuse it while it is queued. */
  private startSpeech(text: string, inTap: boolean): SpeechStart | null {
    const { synth } = this.deps;
    const voice = synth ? this.voice() : null;
    if (!synth || !voice) return null;
    try {
      const queued = this.queued;
      if (inTap && queued?.text === text && synth.pending && !synth.speaking) return queued.start;
      this.deps.stopClips();
      this.cancelSpeech();
      const utterance = this.deps.createUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.8;
      utterance.volume = 1;
      const started = new Promise<true>((resolve) => {
        utterance.onstart = () => resolve(true);
      });
      synth.speak(utterance);
      const start = { started };
      this.queued = inTap ? { text, start } : null;
      return start;
    } catch {
      return null;
    }
  }

  private cancelSpeech(): void {
    const { synth } = this.deps;
    try {
      if (synth?.speaking || synth?.pending) synth.cancel();
    } catch {}
  }

  private startsSoon(started: Promise<true>): Promise<LateOutcome> {
    if (this.deps.synth?.speaking) return Promise.resolve('started');
    return new Promise<LateOutcome>((resolve) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const finish = (outcome: LateOutcome) => {
        clearTimeout(timer);
        if (this.endLateCheck === stop) this.endLateCheck = null;
        resolve(outcome);
      };
      const stop = () => finish('stopped');
      this.endLateCheck = stop;
      timer = setTimeout(() => finish('late'), LATE_SPEECH_START_MS);
      void started.then(() => finish('started'));
    });
  }

  /** Stops the clip list, the utterance and any pending late check (mute, next item, leaving). */
  stop(): void {
    this.turn += 1;
    this.endLateCheck?.();
    this.deps.stopClips();
    this.cancelSpeech();
  }

  dispose(): void {
    this.stop();
    this.unwatchMute?.();
    this.deps.synth?.removeEventListener('voiceschanged', this.onVoices);
  }
}

/** Browser wiring: clips from the run's book audio map ('both' looks in both maps, for runs
 * that mix books), `speechSynthesis`, one audio element per tap; muting stops what plays. */
export function createBrowserEnglishSpeaker(
  isMuted: () => boolean,
  bookId: EnglishBookId | 'both' = 'cec',
): EnglishSpeaker<SpeechSynthesisVoice> {
  const supported =
    typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  const lookup = clipLookupFor(bookId);
  const player = createClipPlayer((url) => new Audio(url));
  return new EnglishSpeaker<SpeechSynthesisVoice>({
    clipUrlsFor: (text) => clipUrlsFor(lookup, text),
    playClips: player.play,
    stopClips: player.stop,
    synth: supported ? (speechSynthesis as unknown as SynthLike<SpeechSynthesisVoice>) : null,
    createUtterance: (text) => new SpeechSynthesisUtterance(text) as unknown as UtteranceLike,
    isMuted,
    watchMute: (onMuted) =>
      appSettings.subscribe(() => {
        if (isMuted()) onMuted();
      }),
  });
}
