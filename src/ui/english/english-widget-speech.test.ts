// Widget speech wiring (PR #172 review): speech a widget starts on its own goes through the
// no-notice path, so a refused clip there writes no "no voice" note and leaves it for a later
// tap; an answer or the end of the item drops the notice of a tap still waiting.
import { describe, expect, it, vi } from 'vitest';
import { createEnglishRunSpeech } from './english-run-speech';
import type { EnglishSpeaker, EnglishSpeakResult } from './english-speaker';
import { tei } from './english-strings';
import type { EnglishWidget, EnglishWidgetHooks } from './english-widget-layout';
import {
  hooksThatDropNotes,
  widgetSpeechOptions,
  widgetThatDropsNotes,
} from './english-widget-speech';

const NO_VOICE: EnglishSpeakResult = { played: false, reason: 'unavailable' };

describe('widgetSpeechOptions', () => {
  it('auto speech whose clip is refused writes no note; a later tap still gets it', async () => {
    const speak = vi.fn().mockResolvedValue(NO_VOICE);
    const say = vi.fn();
    const speech = createEnglishRunSpeech({ speak } as unknown as EnglishSpeaker, say);
    const options = widgetSpeechOptions(speech, 'ball');
    options.speak?.autoSpeak();
    await vi.waitFor(() => expect(speak).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(say).not.toHaveBeenCalled();
    await speech.onSpeak('ball');
    expect(say.mock.calls).toEqual([[tei('noAudio')]]);
    expect(speak.mock.calls).toEqual([['ball'], ['ball', 'tap']]);
  });

  it('a kind with no "🔊 Nghe" gets no speak option, but keeps line speech', () => {
    const onSpeak = vi.fn();
    const options = widgetSpeechOptions({ onSpeak, readAloud: vi.fn() }, null);
    expect(options).not.toHaveProperty('speak');
    options.speakLine('line one');
    expect(onSpeak).toHaveBeenCalledWith('line one');
  });
});

describe('dropping a waiting notice', () => {
  const hooks = (): EnglishWidgetHooks => ({
    onAttempt: vi.fn(() => ({ correct: true, reveal: false })),
    onSolved: vi.fn(),
  });

  it('an attempt or a solve drops the notice before the run hears it', () => {
    const order: string[] = [];
    const inner = hooks();
    vi.mocked(inner.onAttempt).mockImplementation(() => {
      order.push('attempt');
      return { correct: true, reveal: false };
    });
    vi.mocked(inner.onSolved).mockImplementation(() => order.push('solved'));
    const speech = { onSpeak: vi.fn(), readAloud: vi.fn(), cancelNotes: () => order.push('drop') };
    const wrapped = hooksThatDropNotes(inner, speech);
    wrapped.onAttempt({ kind: 'letter-pick', index: 0 });
    wrapped.onSolved();
    expect(order).toEqual(['drop', 'attempt', 'drop', 'solved']);
  });

  it('destroying the widget drops the notice too', () => {
    const cancelNotes = vi.fn();
    const destroy = vi.fn();
    const widget = { destroy } as unknown as EnglishWidget;
    widgetThatDropsNotes(widget, { onSpeak: vi.fn(), readAloud: vi.fn(), cancelNotes }).destroy();
    expect(cancelNotes).toHaveBeenCalledTimes(1);
    expect(destroy).toHaveBeenCalledTimes(1);
  });
});
