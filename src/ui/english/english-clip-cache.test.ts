// A played clip must stay playable offline: the audio element asks by Range
// and a 206 is never stored, so the player also fetches the whole file once
// (a 200 the service worker caches) and later range requests are sliced from
// that cached copy.
import { describe, expect, it, vi } from 'vitest';
import { type ClipAudio, createClipPlayer } from './english-clip-player';

function fakeAudio(url: string) {
  let ended: (() => void) | null = null;
  const audio = {
    src: url,
    end: () => ended?.(),
    addEventListener: (_type: 'ended', listener: () => void) => {
      ended = listener;
    },
    play: vi.fn(() => Promise.resolve()),
    pause: vi.fn(),
  };
  return audio;
}

describe('clip player cache warming', () => {
  it('fetches each clip whole once, alongside playing it', async () => {
    const warmed: string[] = [];
    const made: ReturnType<typeof fakeAudio>[] = [];
    const clips = createClipPlayer(
      (url) => {
        const audio = fakeAudio(url);
        made.push(audio);
        return audio as ClipAudio;
      },
      (url) => {
        warmed.push(url);
      },
    );
    await clips.play(['a.mp3', 'b.mp3']);
    made[0]?.end();
    await clips.play(['a.mp3']);
    expect(warmed).toEqual(['a.mp3', 'b.mp3']);
  });
});
