// Run speech notices: a "🔊" tap that cannot play writes one notice to the feedback line; a
// read-aloud the widget starts on its own (a finished answer) never does, so it cannot replace
// the praise the child just earned.
import { describe, expect, it, vi } from 'vitest';
import { createEnglishRunSpeech } from './english-run-speech';
import type { EnglishSpeaker, EnglishSpeakResult } from './english-speaker';
import { tei } from './english-strings';

function speakerThat(result: EnglishSpeakResult) {
  const speak = vi.fn().mockResolvedValue(result);
  const unlock = vi.fn();
  return { speaker: { speak, unlock } as unknown as EnglishSpeaker, speak, unlock };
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
});
