// The clip player: a tap's element starts inside the tap; a list plays back to
// back on that element at `ended`; a new tap pauses the list still playing; stop() pauses the
// list, drops its element and ends the chain.
import { describe, expect, it, vi } from 'vitest';
import { type ClipAudio, createClipPlayer } from './english-clip-player';

const played: string[] = [];

function fakeAudio(url: string) {
  let ended: (() => void) | null = null;
  const audio = {
    src: url,
    end: () => ended?.(),
    addEventListener: (_type: 'ended', listener: () => void) => {
      ended = listener;
    },
    play: vi.fn(() => {
      played.push(audio.src);
      return Promise.resolve();
    }),
    pause: vi.fn(),
  };
  return audio;
}

function player() {
  played.length = 0;
  const made: ReturnType<typeof fakeAudio>[] = [];
  const clips = createClipPlayer((url) => {
    const audio = fakeAudio(url);
    made.push(audio);
    return audio as ClipAudio;
  });
  return { play: clips.play, stop: clips.stop, made };
}

describe('createClipPlayer', () => {
  it('starts the first clip synchronously, inside the tap', () => {
    const { play } = player();
    void play(['a.mp3']);
    expect(played).toEqual(['a.mp3']);
  });

  it('plays a list back to back on the same element', async () => {
    const { play, made } = player();
    await play(['a.mp3', 'b.mp3', 'c.mp3']);
    made[0]?.end();
    made[0]?.end();
    made[0]?.end();
    expect(played).toEqual(['a.mp3', 'b.mp3', 'c.mp3']);
    expect(made).toHaveLength(1);
  });

  it('a new tap pauses the list still playing, and the old list stops', async () => {
    const { play, made } = player();
    await play(['a.mp3', 'b.mp3']);
    await play(['z.mp3']);
    made[0]?.end();
    expect(made[0]?.pause).toHaveBeenCalled();
    expect(played).toEqual(['a.mp3', 'z.mp3']);
  });

  it('rejects when the first clip is refused', async () => {
    const { play } = createClipPlayer((url) => {
      const audio = fakeAudio(url);
      audio.play.mockImplementationOnce(() => Promise.reject(new Error('NotAllowedError')));
      return audio as ClipAudio;
    });
    await expect(play(['a.mp3'])).rejects.toThrow('NotAllowedError');
  });

  it('stop pauses the list and the chain does not go on', async () => {
    const { play, stop, made } = player();
    await play(['a.mp3', 'b.mp3', 'c.mp3']);
    stop();
    made[0]?.end();
    expect(made[0]?.pause).toHaveBeenCalledTimes(1);
    expect(played).toEqual(['a.mp3']);
  });

  it('stop drops the element: a second stop does not touch it again', async () => {
    const { play, stop, made } = player();
    await play(['a.mp3']);
    stop();
    stop();
    expect(made[0]?.pause).toHaveBeenCalledTimes(1);
  });
});
