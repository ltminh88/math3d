// Plays English clips: one audio element per tap, started inside the tap.
// WebKit lets an element a tap has played play again later, so a list
// ("candy, bread, banana") continues on that element at `ended` without a
// new tap. The player holds the element until the next tap or stop(), so it
// is never collected mid-clip; a new tap or stop() pauses the list and drops
// its element, which ends the chain.

/** The slice of HTMLAudioElement the player drives (fakeable in tests). */
export interface ClipAudio {
  src: string;
  play(): Promise<void>;
  pause(): void;
  addEventListener(type: 'ended', listener: () => void): void;
}

export interface ClipPlayer {
  /** Plays the clips back to back; rejects when the first one is refused. */
  play(urls: readonly string[]): Promise<void>;
  /** Pauses the list still playing and drops its element. */
  stop(): void;
}

export function createClipPlayer(createAudio: (url: string) => ClipAudio): ClipPlayer {
  let current: ClipAudio | null = null;
  const stop = () => {
    current?.pause();
    current = null;
  };
  return {
    stop,
    play: (urls) => {
      stop();
      const element = createAudio(urls[0] as string);
      current = element;
      let index = 0;
      element.addEventListener('ended', () => {
        index += 1;
        if (current !== element) return;
        if (index >= urls.length) {
          current = null;
          return;
        }
        element.src = urls[index] as string;
        element.play().catch(() => {
          // A later clip refused: the list stops there; the first one already played.
        });
      });
      return element.play();
    },
  };
}
