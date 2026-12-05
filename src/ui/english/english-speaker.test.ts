// Speaker branches (Phase 3B): clip first, Web Speech en-US fallback at rate
// 0.8, muted → muted, no voice + no clip → unavailable (the caller turns the
// item into a read item). iOS WebKit rules the fallback: speech must start in
// the tap's own call stack, voices may load after the speaker without a
// voiceschanged event, cancel() right before speak() can drop the utterance,
// and speech started after an awaited clip failure may be silently blocked.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { UtteranceLike } from '../../core/audio/speech-narrator';
import {
  createBrowserEnglishSpeaker,
  EnglishSpeaker,
  type EnglishSpeakerDeps,
} from './english-speaker';

type FakeVoice = { lang: string; name: string; localService?: boolean };

function fakeSynth(voices: FakeVoice[], speaking = false) {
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

function fakeUtterance(text: string): UtteranceLike {
  return { text, lang: '', voice: null, volume: 1, rate: 1 };
}

const US = { lang: 'en-US', name: 'English US', localService: true };

function deps(
  overrides: Partial<EnglishSpeakerDeps<FakeVoice>> = {},
): EnglishSpeakerDeps<FakeVoice> {
  return {
    clipUrlsFor: () => null,
    playClips: vi.fn().mockResolvedValue(undefined),
    synth: fakeSynth([US]),
    createUtterance: fakeUtterance,
    isMuted: () => false,
    ...overrides,
  };
}

const spokenAt = (synth: ReturnType<typeof fakeSynth>, i = 0) =>
  synth.speak.mock.calls[i]?.[0] as UtteranceLike;

afterEach(() => {
  vi.useRealTimers();
});

describe('EnglishSpeaker', () => {
  it('plays the clips when the audio map has the text, and leaves speech alone', async () => {
    const playClips = vi.fn().mockResolvedValue(undefined);
    const synth = fakeSynth([US]);
    const urls = ['clips/candy.mp3', 'clips/bread.mp3'];
    const speaker = new EnglishSpeaker(deps({ clipUrlsFor: () => urls, playClips, synth }));
    expect(await speaker.speak('candy, bread')).toEqual({ played: true, via: 'clip' });
    expect(playClips).toHaveBeenCalledWith(urls);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(synth.cancel).not.toHaveBeenCalled();
  });

  it('a tap with no clip speaks within the tap, before any await', () => {
    const synth = fakeSynth([US]);
    void new EnglishSpeaker(deps({ synth })).speak('bread');
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(spokenAt(synth).text).toBe('bread');
    expect(spokenAt(synth).rate).toBe(0.8);
  });

  it('finds a voice that loaded after the speaker was made, with no voiceschanged event', async () => {
    const voices: FakeVoice[] = [];
    const synth = fakeSynth(voices);
    const speaker = new EnglishSpeaker(deps({ synth }));
    voices.push({ lang: 'en-US', name: 'Samantha', localService: true });
    expect(speaker.isAvailable('bread')).toBe(true);
    expect(await speaker.speak('bread')).toEqual({ played: true, via: 'speech' });
    expect(spokenAt(synth).lang).toBe('en-US');
  });

  it('does not cancel before speaking when nothing is speaking', async () => {
    const synth = fakeSynth([US]);
    await new EnglishSpeaker(deps({ synth })).speak('cat');
    expect(synth.cancel).not.toHaveBeenCalled();
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it('cancels the utterance still speaking before the next one', async () => {
    const synth = fakeSynth([US], true);
    await new EnglishSpeaker(deps({ synth })).speak('cat');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it('falls back to Web Speech when the clip refuses to play and the speech starts', async () => {
    const synth = fakeSynth([US]);
    synth.speak.mockImplementation((u: UtteranceLike) => u.onstart?.());
    const playClips = vi.fn().mockRejectedValue(new Error('nope'));
    const speaker = new EnglishSpeaker(
      deps({ clipUrlsFor: () => ['clips/apple.mp3'], playClips, synth }),
    );
    expect(await speaker.speak('apple')).toEqual({ played: true, via: 'speech' });
    expect(spokenAt(synth).text).toBe('apple');
    expect(spokenAt(synth).lang).toBe('en-US');
  });

  it('reports unavailable when speech after a refused clip never starts', async () => {
    vi.useFakeTimers();
    const synth = fakeSynth([US]);
    const playClips = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    const speaker = new EnglishSpeaker(
      deps({ clipUrlsFor: () => ['clips/apple.mp3'], playClips, synth }),
    );
    const result = speaker.speak('apple');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await result).toEqual({ played: false, reason: 'unavailable' });
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it('prefers en-US over en-GB', async () => {
    const synth = fakeSynth([{ lang: 'en-GB', name: 'English GB' }, US]);
    await new EnglishSpeaker(deps({ synth })).speak('cat');
    expect(spokenAt(synth).lang).toBe('en-US');
  });

  it('returns muted without touching clip or speech when the game is muted', async () => {
    const playClips = vi.fn();
    const synth = fakeSynth([US]);
    const speaker = new EnglishSpeaker(
      deps({ clipUrlsFor: () => ['clips/apple.mp3'], playClips, synth, isMuted: () => true }),
    );
    expect(await speaker.speak('apple')).toEqual({ played: false, reason: 'muted' });
    expect(playClips).not.toHaveBeenCalled();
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
        clipUrlsFor: (text) => (text === 'apple' ? ['clips/apple.mp3'] : null),
        synth: fakeSynth([]),
      }),
    );
    expect(speaker.isAvailable('apple')).toBe(true);
    expect(speaker.isAvailable('banana')).toBe(false);
  });
});

describe('createBrowserEnglishSpeaker book wiring', () => {
  it('look book: a Look-only word is available even with no speech synthesis', () => {
    const speaker = createBrowserEnglishSpeaker(() => false, 'look');
    expect(speaker.isAvailable('artist')).toBe(true);
    expect(speaker.isAvailable('elephant')).toBe(false);
  });

  it('look book: the reported Câu 4 words, and a board list of them, have clips', () => {
    const speaker = createBrowserEnglishSpeaker(() => false, 'look');
    for (const text of ['bread', 'banana', 'candy', 'lunchbox', 'candy, bread, banana']) {
      expect(speaker.isAvailable(text), text).toBe(true);
    }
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
