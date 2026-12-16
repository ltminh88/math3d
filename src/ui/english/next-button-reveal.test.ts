import { describe, expect, it } from 'vitest';
import { revealNextButton } from './next-button-reveal';

interface FakeBox {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

function fakeButton(box: FakeBox, parent?: unknown) {
  const scrolls: ScrollIntoViewOptions[] = [];
  const button = {
    hidden: true,
    parentElement: parent ?? null,
    getBoundingClientRect: () => box,
    scrollIntoView: (opts: ScrollIntoViewOptions) => scrolls.push(opts),
  };
  return { button: button as unknown as HTMLButtonElement, scrolls };
}

function fakeDoc(reduced: boolean): Document {
  return {
    defaultView: {
      innerHeight: 640,
      innerWidth: 360,
      matchMedia: () => ({ matches: reduced }),
    },
  } as unknown as Document;
}

const ON_SCREEN = { top: 580, bottom: 624, left: 200, right: 344 };
const BELOW_FOLD = { top: 660, bottom: 704, left: 200, right: 344 };

describe('revealNextButton', () => {
  it('unhides and does not scroll when the button is already on screen', () => {
    const { button, scrolls } = fakeButton(ON_SCREEN);
    revealNextButton(button, fakeDoc(false));
    expect(button.hidden).toBe(false);
    expect(scrolls).toEqual([]);
  });

  it('scrolls just enough (block nearest, smooth) when below the fold', () => {
    const { button, scrolls } = fakeButton(BELOW_FOLD);
    revealNextButton(button, fakeDoc(false));
    expect(button.hidden).toBe(false);
    expect(scrolls).toEqual([{ block: 'nearest', behavior: 'smooth' }]);
  });

  it('jumps without smooth scrolling under reduced motion', () => {
    const { button, scrolls } = fakeButton(BELOW_FOLD);
    revealNextButton(button, fakeDoc(true));
    expect(scrolls).toEqual([{ block: 'nearest', behavior: 'instant' }]);
  });

  it('does not scroll when a scrolling ancestor fully contains the button', () => {
    const panel = {
      scrollHeight: 900,
      clientHeight: 640,
      parentElement: null,
      getBoundingClientRect: () => ({ top: 0, bottom: 640, left: 0, right: 360 }),
    };
    const { button, scrolls } = fakeButton(ON_SCREEN, panel);
    revealNextButton(button, fakeDoc(false));
    expect(scrolls).toEqual([]);
  });

  it('scrolls when a scrolling ancestor clips the button inside the viewport', () => {
    const panel = {
      scrollHeight: 900,
      clientHeight: 600,
      parentElement: null,
      getBoundingClientRect: () => ({ top: 20, bottom: 620, left: 0, right: 360 }),
    };
    const { button, scrolls } = fakeButton({ top: 590, bottom: 634, left: 200, right: 344 }, panel);
    revealNextButton(button, fakeDoc(false));
    expect(scrolls).toEqual([{ block: 'nearest', behavior: 'smooth' }]);
  });
});
