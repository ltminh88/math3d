// The browser tests turn a real trackpad in Chrome; Safari's own gesture events exist nowhere else.
import { describe, expect, it, vi } from 'vitest';
import { keepPinchesOffThePage } from './pinches-leave-the-page-alone';

type Ear = (event: object) => void;

const ears = new Map<string, { ear: Ear; options?: AddEventListenerOptions }>();
keepPinchesOffThePage({
  addEventListener: (type: string, ear: Ear, options?: AddEventListenerOptions) =>
    ears.set(type, { ear, options }),
} as unknown as Document);

const refused = (type: string, event: object = {}): boolean => {
  const preventDefault = vi.fn();
  ears.get(type)?.ear({ ...event, preventDefault });
  return preventDefault.mock.calls.length > 0;
};

describe('a pinch and the page', () => {
  it('refuses the pinch of a trackpad and lets a plain wheel scroll', () => {
    expect(refused('wheel', { ctrlKey: true })).toBe(true);
    expect(refused('wheel', { ctrlKey: false })).toBe(false);
    expect(ears.get('wheel')?.options?.passive, 'a passive ear cannot refuse').toBe(false);
  });

  it.each(['gesturestart', 'gesturechange'])("refuses Safari's %s", (type) => {
    expect(refused(type)).toBe(true);
  });
});
