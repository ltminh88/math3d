// The one voice that reads maths questions aloud, made when it is first needed. It speaks only with
// voices that live on the device: nothing a child sees is sent to a server.
import {
  SpeechNarrator,
  type SynthLike,
  type UtteranceLike,
} from '../../core/audio/speech-narrator';
import type { VoiceLike } from '../../core/audio/speech-voice-picker';
import { spokenQuestion } from '../../grade1/spoken-question';
import { getLanguage } from '../../i18n/i18n';
import { appSettings } from '../../store/app-settings';

declare global {
  /** Test builds only: a spec puts it in place of the computer's speech before the page loads. */
  var __testSpeech: SynthLike<VoiceLike> | undefined;
}

/** Hears when the words start (true) and when they are over or cut (false). */
export type OnSpeaking = (speaking: boolean) => void;

export interface QuestionVoice {
  /** The device itself has a voice for the language of the game. */
  hasVoice(): boolean;
  /** It has, and the sound is on: words can be had for a press. */
  canSay(): boolean;
  /** Reading aloud is switched on as well: the words come by themselves. */
  mayRead(): boolean;
  /**
   * Says the text in place of what is being said. False when nothing is said: no words, no voice,
   * a switch turned off or a page out of sight.
   */
  say(text: string, onSpeaking?: OnSpeaking): boolean;
  /** Says it even while reading aloud is switched off: somebody has pressed for the words. */
  sayOnPress(text: string, onSpeaking?: OnSpeaking): boolean;
  stop(): void;
  /** Lets an iPad speak later on, when called inside a tap. */
  unlock(): void;
  /**
   * Calls the listener when more or less may be said than before: voices have come, a switch is
   * turned, the page is back in sight. Returns the way to end that.
   */
  onChange(listener: () => void): () => void;
}

type Words = UtteranceLike & { onend?: (() => void) | null; onerror?: (() => void) | null };

interface Engine {
  readonly synth: SynthLike<VoiceLike> | null;
  readonly words: (text: string) => Words;
}

/** A test build never reaches the computer's own speech, so no test run makes a sound. */
function engineOf(mode: string): Engine {
  if (mode === 'test')
    return {
      synth: globalThis.__testSpeech ?? null,
      words: (text) => ({ text, lang: '', voice: null, volume: 1, rate: 1 }),
    };
  const canSpeak =
    typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  return {
    synth: canSpeak ? (speechSynthesis as unknown as SynthLike<VoiceLike>) : null,
    words: (text) => new SpeechSynthesisUtterance(text) as unknown as Words,
  };
}

export function createQuestionVoice(mode: string = import.meta.env.MODE): QuestionVoice {
  const { synth, words } = engineOf(mode);
  const listeners = new Set<() => void>();
  /** What is being said. A browser may drop words nobody holds, and with them their events. */
  let current: { readonly tell: OnSpeaking; readonly pressed: boolean; words?: Words } | null =
    null;
  let saidSinceTheLastCut = false;
  let awake = false;
  let pressedFor = false;
  let readVoicesAgain = (): void => {};

  const over = (): void => {
    const ended = current;
    current = null;
    ended?.tell(false);
  };

  const narrator = new SpeechNarrator<VoiceLike>({
    synth: synth && {
      getVoices: () => synth.getVoices().filter((voice) => voice.localService === true),
      speak: (utterance) => synth.speak(utterance),
      // Some engines drop words that follow a cut, so there is none without words to cut.
      cancel: () => {
        if (!saidSinceTheLastCut) return;
        saidSinceTheLastCut = false;
        synth.cancel();
      },
      addEventListener: (type, listener) => {
        readVoicesAgain = listener;
        synth.addEventListener?.(type, listener); // Safari 15 has no such events
      },
      removeEventListener: (type, listener) => synth.removeEventListener?.(type, listener),
    },
    createUtterance: (text) => {
      const utterance = words(text);
      const mine = text.trim() ? current : null;
      if (mine) mine.words = utterance;
      const ended = (): void => {
        if (!mine || mine !== current) return;
        saidSinceTheLastCut = false; // Nothing is left to cut.
        over();
      };
      utterance.onstart = () => {
        awake = true;
        if (mine && mine === current) mine.tell(true);
      };
      utterance.onend = ended;
      utterance.onerror = ended;
      return utterance;
    },
    getLanguage,
    isMuted: () => !appSettings.get().sound,
    isReadAloudEnabled: () => pressedFor || appSettings.get().readAloud,
  });

  const switchedOn = (): boolean => appSettings.get().sound && appSettings.get().readAloud;
  const hasVoice = (): boolean => {
    // Not every engine tells when its voices have come.
    if (!narrator.isAvailable()) readVoicesAgain();
    return narrator.isAvailable();
  };
  const stop = (): void => {
    over();
    narrator.cancel();
  };
  const say = (text: string, onSpeaking: OnSpeaking = () => {}): boolean => {
    stop();
    if (!text.trim() || (typeof document !== 'undefined' && document.hidden)) return false;
    current = { tell: onSpeaking, pressed: pressedFor };
    const said = narrator.speak(spokenQuestion(text, getLanguage()));
    if (said) saidSinceTheLastCut = true;
    else current = null;
    return said;
  };
  const changed = (): void => {
    for (const listener of [...listeners]) listener();
  };

  narrator.onAvailabilityChange(changed);
  appSettings.subscribe(() => {
    const goesOn = current?.pressed ? appSettings.get().sound : switchedOn();
    if (!goesOn) stop();
    changed();
  });
  if (typeof document !== 'undefined')
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else changed();
    });

  return {
    hasVoice,
    canSay: () => appSettings.get().sound && hasVoice(),
    mayRead: () => switchedOn() && hasVoice(),
    say,
    sayOnPress: (text, onSpeaking) => {
      pressedFor = true;
      try {
        return say(text, onSpeaking);
      } finally {
        pressedFor = false;
      }
    },
    stop,
    // Once it has spoken, it may: every further silent start would only stand in the way.
    unlock: () => {
      if (!awake && switchedOn()) narrator.unlock();
    },
    onChange: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

let theVoice: QuestionVoice | null = null;

export function questionVoice(): QuestionVoice {
  theVoice ??= createQuestionVoice();
  return theVoice;
}

/** Call it inside the tap that opens a stage: an iPad lets a page speak only after a tap. */
export function unlockQuestionVoice(): void {
  questionVoice().unlock();
}
