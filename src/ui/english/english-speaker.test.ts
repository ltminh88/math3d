// Speaker branches (Phase 3B): clip first, Web Speech en-US fallback at rate
// 0.8 with cancel() before speak, muted → muted, no voice + no clip →
// unavailable (the caller turns the item into a read item).
import { describe, expect, it, vi } from 'vitest';
import type { UtteranceLike } from '../../core/audio/speech-narrator';
import {
  createBrowserEnglishSpeaker,
  EnglishSpeaker,
  type EnglishSpeakerDeps,
  englishClipUrlAny,
  englishClipUrlForBook,
} from './english-speaker';

type FakeVoice = { lang: string; name: string; localService?: boolean };

function fakeSynth(voices: FakeVoice[]) {
  return {
    getVoices: () => voices,
    speak: vi.fn(),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

function fakeUtterance(text: string): UtteranceLike {
  return { text, lang: '', voice: null, volume: 1, rate: 1 };
}

function deps(
  overrides: Partial<EnglishSpeakerDeps<FakeVoice>> = {},
): EnglishSpeakerDeps<FakeVoice> {
  return {
    clipUrlFor: () => null,
    playClip: vi.fn().mockResolvedValue(undefined),
    synth: fakeSynth([{ lang: 'en-US', name: 'English US', localService: true }]),
    createUtterance: fakeUtterance,
    isMuted: () => false,
    ...overrides,
  };
}

describe('EnglishSpeaker', () => {
  it('plays the clip when the audio map has the text', async () => {
    const playClip = vi.fn().mockResolvedValue(undefined);
    const speaker = new EnglishSpeaker(deps({ clipUrlFor: () => 'clips/apple.mp3', playClip }));
    expect(await speaker.speak('apple')).toEqual({ played: true, via: 'clip' });
    expect(playClip).toHaveBeenCalledWith('clips/apple.mp3');
  });

  it('falls back to Web Speech when the clip refuses to play', async () => {
    const synth = fakeSynth([{ lang: 'en-US', name: 'English US' }]);
    const speaker = new EnglishSpeaker(
      deps({ playClip: vi.fn().mockRejectedValue(new Error('nope')), synth }),
    );
    expect(await speaker.speak('apple')).toEqual({ played: true, via: 'speech' });
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    const spoken = synth.speak.mock.calls[0]?.[0] as UtteranceLike;
    expect(spoken.text).toBe('apple');
    expect(spoken.lang).toBe('en-US');
    expect(spoken.rate).toBe(0.8);
  });

  it('prefers en-US over en-GB and cancels before speaking', async () => {
    const synth = fakeSynth([
      { lang: 'en-GB', name: 'English GB' },
      { lang: 'en-US', name: 'English US' },
    ]);
    const speaker = new EnglishSpeaker(deps({ synth }));
    await speaker.speak('cat');
    const spoken = synth.speak.mock.calls[0]?.[0] as UtteranceLike;
    expect(spoken.lang).toBe('en-US');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });

  it('returns muted without touching clip or speech when the game is muted', async () => {
    const playClip = vi.fn();
    const synth = fakeSynth([{ lang: 'en-US', name: 'English US' }]);
    const speaker = new EnglishSpeaker(
      deps({ clipUrlFor: () => 'clips/apple.mp3', playClip, synth, isMuted: () => true }),
    );
    expect(await speaker.speak('apple')).toEqual({ played: false, reason: 'muted' });
    expect(playClip).not.toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it('returns unavailable when there is no clip and no English voice', async () => {
    const speaker = new EnglishSpeaker(deps({ synth: fakeSynth([]) }));
    expect(await speaker.speak('apple')).toEqual({ played: false, reason: 'unavailable' });
  });

  it('returns unavailable when speech is unsupported and there is no clip', async () => {
    const speaker = new EnglishSpeaker(deps({ synth: null }));
    expect(await speaker.speak('apple')).toEqual({ played: false, reason: 'unavailable' });
  });

  it('isAvailable is true for a clip even with no voice', () => {
    const speaker = new EnglishSpeaker(
      deps({
        clipUrlFor: (text) => (text === 'apple' ? 'clips/apple.mp3' : null),
        synth: fakeSynth([]),
      }),
    );
    expect(speaker.isAvailable('apple')).toBe(true);
    expect(speaker.isAvailable('banana')).toBe(false);
  });

  it('unlock primes speech with a silent utterance', () => {
    const synth = fakeSynth([{ lang: 'en-US', name: 'English US' }]);
    const speaker = new EnglishSpeaker(deps({ synth }));
    speaker.unlock();
    const spoken = synth.speak.mock.calls[0]?.[0] as UtteranceLike;
    expect(spoken.text).toBe(' ');
    expect(spoken.volume).toBe(0);
  });
});

// Map by book (Phase 5): Look-only words and skeletons resolve to look/,
// CEC-only words resolve to the CEC clip, shared words resolve to the same
// CEC clip in both books, unknown text resolves to null in both.
describe('englishClipUrlForBook', () => {
  it('resolves Look-only words to the look/ directory', () => {
    expect(englishClipUrlForBook('look', 'artist')).toMatch(
      /^\/english-audio\/look\/artist-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('cec', 'artist')).toBeNull();
  });

  it('the LOOK workbook reads the Look clips', () => {
    expect(englishClipUrlForBook('look-wb', 'artist')).toBe(
      englishClipUrlForBook('look', 'artist'),
    );
    expect(englishClipUrlForBook('look-wb', 'artist')).not.toBeNull();
  });

  it('resolves Look skeletons to the look/ directory', () => {
    // The skeleton's spoken text is the blanked word itself ("c_t" — the
    // letter-pick round speaks item.prompt, see speakTextFor); the file
    // name slugifies the underscore to a hyphen.
    expect(englishClipUrlForBook('look', 'c_t')).toMatch(
      /^\/english-audio\/look\/c-t-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('cec', 'c_t')).toBeNull();
  });

  it('resolves CEC-only words to the CEC clip', () => {
    expect(englishClipUrlForBook('cec', 'elephant')).toMatch(
      /^\/english-audio\/elephant-[0-9a-f]{8}\.mp3$/,
    );
    expect(englishClipUrlForBook('look', 'elephant')).toBeNull();
  });

  it('resolves shared words to the same CEC clip in both books', () => {
    const cec = englishClipUrlForBook('cec', 'cat');
    expect(cec).toMatch(/^\/english-audio\/cat-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlForBook('look', 'cat')).toBe(cec);
  });

  it('returns null for text in neither map', () => {
    expect(englishClipUrlForBook('cec', 'no-such-word-zzz')).toBeNull();
    expect(englishClipUrlForBook('look', 'no-such-word-zzz')).toBeNull();
  });
});

// Either map (R180): the daily speaker looks in both maps, so a Look-only
// word, a CEC-only word and a shared word all resolve, unknown text is null.
describe('englishClipUrlAny', () => {
  it('resolves Look-only, CEC-only and shared words', () => {
    expect(englishClipUrlAny('artist')).toMatch(/^\/english-audio\/look\/artist-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlAny('elephant')).toMatch(/^\/english-audio\/elephant-[0-9a-f]{8}\.mp3$/);
    expect(englishClipUrlAny('cat')).toBe(englishClipUrlForBook('cec', 'cat'));
    expect(englishClipUrlAny('no-such-word-zzz')).toBeNull();
  });
});

describe('createBrowserEnglishSpeaker book wiring', () => {
  it('look book: a Look-only word is available even with no speech synthesis', () => {
    const speaker = createBrowserEnglishSpeaker(() => false, 'look');
    expect(speaker.isAvailable('artist')).toBe(true);
    expect(speaker.isAvailable('elephant')).toBe(false);
  });

  it('cec book (default): a CEC-only word is available, a Look-only word is not', () => {
    const speaker = createBrowserEnglishSpeaker(() => false);
    expect(speaker.isAvailable('elephant')).toBe(true);
    expect(speaker.isAvailable('artist')).toBe(false);
  });

  it('both books (R180): a Look-only word and a CEC-only word are both available', () => {
    const speaker = createBrowserEnglishSpeaker(() => false, 'both');
    expect(speaker.isAvailable('artist')).toBe(true);
    expect(speaker.isAvailable('elephant')).toBe(true);
    expect(speaker.isAvailable('no-such-word-zzz')).toBe(false);
  });
});
