// Plays English clips: one audio element per tap, started inside the tap.
// WebKit lets an element a tap has played play again later, so a list
// ("candy, bread, banana") continues on that element at `ended` without a
// new tap. The player holds the element until the next tap, so it is never
// collected mid-clip, and a new tap pauses the list before it.

/** The slice of HTMLAudioElement the player drives (fakeable in tests). */
export interface ClipAudio {
  src: string;
  play(): Promise<void>;
  pause(): void;
  addEventListener(type: 'ended', listener: () => void): void;
}

export function createClipPlayer(
  createAudio: (url: string) => ClipAudio,
): (urls: readonly string[]) => Promise<void> {
  let current: ClipAudio | null = null;
  return (urls) => {
    current?.pause();
    const element = createAudio(urls[0] as string);
    current = element;
    let index = 0;
    element.addEventListener('ended', () => {
      index += 1;
      if (current !== element || index >= urls.length) return;
      element.src = urls[index] as string;
      element.play().catch(() => {
        // A later clip refused: the list stops there; the first one already played.
      });
    });
    return element.play();
  };
}
