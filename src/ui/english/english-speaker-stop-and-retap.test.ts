// Speaker review fixes (PR #172): a slow voice still counts within 3.5 s; a clip refused in a tap
// sends the next tap of that text straight to speech inside the tap (WebKit then lets later
// speech sound); stop/dispose/mute end clip lists and pending checks; a clip list and an
// utterance never overlap; a quick double tap does not cancel the utterance it just queued.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { UtteranceLike } from '../../core/audio/speech-narrator';
import { EnglishSpeaker, type EnglishSpeakResult, LATE_SPEECH_START_MS } from './english-speaker';
import { fakeDeps, fakeSynth, US } from './english-speaker-fakes';

afterEach(() => {
  vi.useRealTimers();
});

const refused = () => vi.fn().mockRejectedValue(new Error('NotSupportedError'));
const clipFor = () => ['clips/apple.mp3'];

describe('EnglishSpeaker late speech', () => {
  it('waits 3.5 s for speech after a refused clip to start', async () => {
    vi.useFakeTimers();
    expect(LATE_SPEECH_START_MS).toBe(3500);
    const synth = fakeSynth([US]);
    synth.speak.mockImplementation((u: UtteranceLike) => {
      setTimeout(() => u.onstart?.(), 3000);
    });
    const speaker = new EnglishSpeaker(
      fakeDeps({ clipUrlsFor: clipFor, playClips: refused(), synth }),
    );
    const result = speaker.speak('apple', 'tap');
    await vi.advanceTimersByTimeAsync(3100);
    expect(await result).toEqual({ played: true, via: 'speech' });
  });
});

describe('EnglishSpeaker retap after a refused clip', () => {
  it('a later tap speaks inside the tap, before any await, and skips the refused clip', async () => {
    vi.useFakeTimers();
    const synth = fakeSynth([US]);
    const playClips = refused();
    const speaker = new EnglishSpeaker(fakeDeps({ clipUrlsFor: clipFor, playClips, synth }));
    const first = speaker.speak('apple', 'tap');
    await vi.advanceTimersByTimeAsync(LATE_SPEECH_START_MS + 10);
    await first;
    void speaker.speak('apple', 'tap');
    expect(playClips).toHaveBeenCalledTimes(1);
    expect(synth.speak).toHaveBeenCalledTimes(2);
  });

  it('the first tap calls play before any speech', async () => {
    const order: string[] = [];
    const synth = fakeSynth([US]);
    synth.speak.mockImplementation((u: UtteranceLike) => {
      order.push('speak');
      u.onstart?.();
    });
    const playClips = vi.fn(() => {
      order.push('play');
      return Promise.reject(new Error('NotSupportedError'));
    });
    const speaker = new EnglishSpeaker(fakeDeps({ clipUrlsFor: clipFor, playClips, synth }));
    await speaker.speak('apple', 'tap');
    expect(order).toEqual(['play', 'speak']);
  });

  it('a clip refused outside a tap is tried again on the next tap', async () => {
    vi.useFakeTimers();
    const playClips = refused();
    const speaker = new EnglishSpeaker(fakeDeps({ clipUrlsFor: clipFor, playClips }));
    const auto = speaker.speak('apple');
    await vi.advanceTimersByTimeAsync(LATE_SPEECH_START_MS + 10);
    await auto;
    void speaker.speak('apple', 'tap');
    expect(playClips).toHaveBeenCalledTimes(2);
  });
});

describe('EnglishSpeaker stop', () => {
  it('dispose ends a pending late check as stopped and stops the clips', async () => {
    vi.useFakeTimers();
    const stopClips = vi.fn();
    const speaker = new EnglishSpeaker(
      fakeDeps({ clipUrlsFor: clipFor, playClips: refused(), stopClips }),
    );
    let settled: EnglishSpeakResult | null = null;
    void speaker.speak('apple', 'tap').then((r) => {
      settled = r;
    });
    await vi.advanceTimersByTimeAsync(10);
    speaker.dispose();
    await vi.advanceTimersByTimeAsync(10);
    expect(settled).toEqual({ played: false, reason: 'stopped' });
    expect(stopClips).toHaveBeenCalled();
  });

  it('muting stops the clips, and dispose stops watching the mute', () => {
    let onMuted: () => void = () => {};
    const unwatch = vi.fn();
    const stopClips = vi.fn();
    const speaker = new EnglishSpeaker(
      fakeDeps({
        stopClips,
        watchMute: (listener) => {
          onMuted = listener;
          return unwatch;
        },
      }),
    );
    onMuted();
    expect(stopClips).toHaveBeenCalledTimes(1);
    speaker.dispose();
    expect(unwatch).toHaveBeenCalledTimes(1);
  });

  it('a clip tap cancels speech still speaking', async () => {
    const synth = fakeSynth([US], true);
    await new EnglishSpeaker(fakeDeps({ clipUrlsFor: clipFor, synth })).speak('apple', 'tap');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });

  it('speech stops a clip list still playing, before it speaks', () => {
    const order: string[] = [];
    const synth = fakeSynth([US]);
    synth.speak.mockImplementation(() => order.push('speak'));
    const stopClips = vi.fn(() => order.push('stop'));
    void new EnglishSpeaker(fakeDeps({ stopClips, synth })).speak('bread', 'tap');
    expect(order).toEqual(['stop', 'speak']);
  });

  it('a quick second tap on a text still queued neither cancels nor speaks it again', () => {
    const synth = fakeSynth([US]);
    synth.speak.mockImplementation(() => {
      synth.pending = true;
    });
    const speaker = new EnglishSpeaker(fakeDeps({ synth }));
    void speaker.speak('bread', 'tap');
    void speaker.speak('bread', 'tap');
    expect(synth.cancel).not.toHaveBeenCalled();
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });
});
