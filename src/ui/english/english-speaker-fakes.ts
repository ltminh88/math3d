// Test fakes for EnglishSpeaker: a speech engine that records calls and never
// starts on its own (WebKit outside a tap), English voices, and default deps.
import { vi } from 'vitest';
import type { UtteranceLike } from '../../core/audio/speech-narrator';
import type { EnglishSpeakerDeps } from './english-speaker';

export type FakeVoice = { lang: string; name: string; localService?: boolean };

export const US: FakeVoice = { lang: 'en-US', name: 'English US', localService: true };

export function fakeSynth(voices: FakeVoice[], speaking = false) {
  return {
    getVoices: () => voices,
    speak: vi.fn(),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    speaking,
    pending: false,
  };
}

export function fakeUtterance(text: string): UtteranceLike {
  return { text, lang: '', voice: null, volume: 1, rate: 1 };
}

export function fakeDeps(
  overrides: Partial<EnglishSpeakerDeps<FakeVoice>> = {},
): EnglishSpeakerDeps<FakeVoice> {
  return {
    clipUrlsFor: () => null,
    playClips: vi.fn().mockResolvedValue(undefined),
    stopClips: vi.fn(),
    synth: fakeSynth([US]),
    createUtterance: fakeUtterance,
    isMuted: () => false,
    ...overrides,
  };
}

export const spokenAt = (synth: ReturnType<typeof fakeSynth>, i = 0) =>
  synth.speak.mock.calls[i]?.[0] as UtteranceLike;
