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

/**
 * Fetches a clip whole so the service worker stores it: the audio element
 * asks by Range and a 206 answer is never cached, so without this a heard
 * clip is gone offline. A plain fetch gets the full 200, which CacheFirst
 * stores; later range requests are sliced from that copy (rangeRequests).
 */
export async function warmClipCache(url: string): Promise<void> {
  // No worker in control: nothing would store the copy, so don't fetch twice.
  if (!navigator.serviceWorker?.controller) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`clip cache warm: ${response.status}`);
}

export function createClipPlayer(
  createAudio: (url: string) => ClipAudio,
  warm: (url: string) => Promise<void> | void = warmClipCache,
): ClipPlayer {
  let current: ClipAudio | null = null;
  const warmed = new Set<string>();
  const warmOnce = (url: string): void => {
    if (warmed.has(url)) return;
    warmed.add(url);
    // A failed warm (offline at first hearing) is forgotten, so the next
    // play tries again instead of never caching the clip all session.
    Promise.resolve(warm(url)).catch(() => warmed.delete(url));
  };
  const stop = () => {
    current?.pause();
    current = null;
  };
  return {
    stop,
    play: (urls) => {
      stop();
      for (const url of urls) warmOnce(url);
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
