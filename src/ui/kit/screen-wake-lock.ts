// A child reads a long text for a minute or two without touching the iPad, and by then its screen
// goes dark. While the text is there the page asks the device to keep the screen on. The device
// takes that back by itself whenever another app is in front, so it is asked for again afterwards;
// one that cannot do it, or does not want to, leaves everything as it was.
import { watchPageShownAgain } from '../../core/page-shown-again';

export function keepScreenOn(signal: AbortSignal): void {
  const device = (navigator as Partial<Navigator>).wakeLock;
  if (!device || signal.aborted) return;
  const ask = async (): Promise<void> => {
    try {
      const lock = await device.request('screen');
      const release = (): void => void lock.release().catch(() => {});
      if (signal.aborted) release();
      else signal.addEventListener('abort', release, { once: true });
    } catch {
      // A low battery, or a page that is not in front: the screen sleeps as it always did.
    }
  };
  void ask();
  signal.addEventListener('abort', watchPageShownAgain(ask), { once: true });
}
