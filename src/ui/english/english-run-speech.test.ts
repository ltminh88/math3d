// Run speech notices: a "🔊" tap that cannot play writes one notice to the feedback line; a
// read-aloud the widget starts on its own (a finished answer) never does, so it cannot replace
// the praise the child just earned.
import { describe, expect, it, vi } from 'vitest';
import { createEnglishRunSpeech } from './english-run-speech';
import type { EnglishSpeaker, EnglishSpeakResult } from './english-speaker';
import { tei } from './english-strings';

function speakerThat(result: EnglishSpeakResult) {
  const speak = vi.fn().mockResolvedValue(result);
  return { speaker: { speak } as unknown as EnglishSpeaker, speak };
}

const NO_VOICE: EnglishSpeakResult = { played: false, reason: 'unavailable' };
const MUTED: EnglishSpeakResult = { played: false, reason: 'muted' };

describe('createEnglishRunSpeech', () => {
  it('a tap with no voice says the no-voice note once per run', async () => {
    const { speaker } = speakerThat(NO_VOICE);
    const say = vi.fn();
    const speech = createEnglishRunSpeech(speaker, say);
    await speech.onSpeak('ball');
    await speech.onSpeak('ball');
    expect(say.mock.calls).toEqual([[tei('noAudio')]]);
  });

  it('a read-aloud with no voice speaks the text but writes nothing', async () => {
    const { speaker, speak } = speakerThat(NO_VOICE);
    const say = vi.fn();
    await createEnglishRunSpeech(speaker, say).readAloud('I can see a cat.');
    expect(speak).toHaveBeenCalledWith('I can see a cat.');
    expect(say).not.toHaveBeenCalled();
  });

  it('a read-aloud while muted writes nothing either', async () => {
    const { speaker } = speakerThat(MUTED);
    const say = vi.fn();
    await createEnglishRunSpeech(speaker, say).readAloud('I can see a cat.');
    expect(say).not.toHaveBeenCalled();
  });

  it('a silent read-aloud does not use up the note for a later tap', async () => {
    const { speaker } = speakerThat(NO_VOICE);
    const say = vi.fn();
    const speech = createEnglishRunSpeech(speaker, say);
    await speech.readAloud('I can see a cat.');
    await speech.onSpeak('cat');
    expect(say.mock.calls).toEqual([[tei('noAudio')]]);
  });

  it('a tap asks the speaker for tap speech; a read-aloud does not', async () => {
    const { speaker, speak } = speakerThat(NO_VOICE);
    const speech = createEnglishRunSpeech(speaker, vi.fn());
    await speech.onSpeak('ball');
    await speech.readAloud('ball');
    expect(speak.mock.calls).toEqual([['ball', 'tap'], ['ball']]);
  });

  it('a stopped tap (next item, leaving) writes nothing and keeps the note', async () => {
    const speak = vi
      .fn()
      .mockResolvedValueOnce({ played: false, reason: 'stopped' })
      .mockResolvedValue(NO_VOICE);
    const say = vi.fn();
    const speech = createEnglishRunSpeech({ speak } as unknown as EnglishSpeaker, say);
    await speech.onSpeak('ball');
    expect(say).not.toHaveBeenCalled();
    await speech.onSpeak('ball');
    expect(say.mock.calls).toEqual([[tei('noAudio')]]);
  });

  it('an answer before a late "no voice" drops the note; a later tap still gets it', async () => {
    let finish: (r: EnglishSpeakResult) => void = () => {};
    const speak = vi
      .fn()
      .mockReturnValueOnce(new Promise<EnglishSpeakResult>((resolve) => (finish = resolve)))
      .mockResolvedValue(NO_VOICE);
    const say = vi.fn();
    const speech = createEnglishRunSpeech({ speak } as unknown as EnglishSpeaker, say);
    const late = speech.onSpeak('ball');
    speech.cancelNotes?.();
    finish(NO_VOICE);
    await late;
    expect(say).not.toHaveBeenCalled();
    await speech.onSpeak('ball');
    expect(say.mock.calls).toEqual([[tei('noAudio')]]);
  });
});
