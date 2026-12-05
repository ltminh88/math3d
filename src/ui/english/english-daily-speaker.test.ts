// Daily speaker notices (PR #172 review): a tap asks for tap speech and may say the note once
// per run; an answer before a late "no voice" drops it; a stopped tap writes nothing.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dailyWidgetSpeech, disposeDailySpeaker } from './english-daily-speaker';
import type { EnglishSpeakResult } from './english-speaker';

const speak = vi.fn();
vi.mock('./english-speaker', () => ({
  createBrowserEnglishSpeaker: () => ({ speak, dispose: vi.fn(), isAvailable: () => true }),
}));

const NO_VOICE: EnglishSpeakResult = { played: false, reason: 'unavailable' };
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  disposeDailySpeaker();
  speak.mockReset();
});

describe('dailyWidgetSpeech', () => {
  it('a tap asks for tap speech and says the note once; a read-aloud asks for neither', async () => {
    speak.mockResolvedValue(NO_VOICE);
    const onNotice = vi.fn();
    const speech = dailyWidgetSpeech(onNotice);
    speech.readAloud('cat');
    speech.onSpeak('cat');
    speech.onSpeak('cat');
    await flush();
    expect(speak.mock.calls).toEqual([['cat'], ['cat', 'tap'], ['cat', 'tap']]);
    expect(onNotice.mock.calls).toEqual([['noAudio']]);
  });

  it('an answer before a late "no voice" drops the note; a later tap still gets it', async () => {
    let finish: (r: EnglishSpeakResult) => void = () => {};
    speak
      .mockReturnValueOnce(new Promise<EnglishSpeakResult>((resolve) => (finish = resolve)))
      .mockResolvedValue(NO_VOICE);
    const onNotice = vi.fn();
    const speech = dailyWidgetSpeech(onNotice);
    speech.onSpeak('cat');
    speech.cancelNotes?.();
    finish(NO_VOICE);
    await flush();
    expect(onNotice).not.toHaveBeenCalled();
    speech.onSpeak('cat');
    await flush();
    expect(onNotice.mock.calls).toEqual([['noAudio']]);
  });

  it('a stopped tap writes nothing', async () => {
    speak.mockResolvedValue({ played: false, reason: 'stopped' });
    const onNotice = vi.fn();
    dailyWidgetSpeech(onNotice).onSpeak('cat');
    await flush();
    expect(onNotice).not.toHaveBeenCalled();
  });
});
