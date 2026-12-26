// The browser tests turn a real trackpad in Chrome; Safari's own gesture events exist nowhere else.
import { describe, expect, it, vi } from 'vitest';
import { keepPinchesOffThePage } from './pinches-leave-the-page-alone';

type Ear = (event: object) => void;

/** A page on a device whose glass knows that many fingers: whether it refuses an event. */
function aPage(maxTouchPoints: number) {
  const ears = new Map<string, { ear: Ear; options?: AddEventListenerOptions }>();
  keepPinchesOffThePage({
    defaultView: { navigator: { maxTouchPoints } },
    addEventListener: (type: string, ear: Ear, options?: AddEventListenerOptions) =>
      ears.set(type, { ear, options }),
  } as unknown as Document);
  const refuses = (type: string, event: object = {}): boolean => {
    const preventDefault = vi.fn();
    ears.get(type)?.ear({ ...event, preventDefault });
    return preventDefault.mock.calls.length > 0;
  };
  return { ears, refuses };
}

describe('a pinch and the page', () => {
  it.each([0, 5])(
    'refuses the pinch of a trackpad and lets a plain wheel scroll (%i)',
    (points) => {
      const { ears, refuses } = aPage(points);
      expect(refuses('wheel', { ctrlKey: true })).toBe(true);
      expect(refuses('wheel', { ctrlKey: false })).toBe(false);
      expect(ears.get('wheel')?.options?.passive, 'a passive ear cannot refuse').toBe(false);
    },
  );

  it.each(['gesturestart', 'gesturechange'])("refuses Safari's %s on a Mac", (type) => {
    expect(aPage(0).refuses(type)).toBe(true);
    // An iPad begins one with every second finger, also beside a thumb that only lies there.
    expect(aPage(5).refuses(type), 'on glass the other hand must still scroll').toBe(false);
  });
});
