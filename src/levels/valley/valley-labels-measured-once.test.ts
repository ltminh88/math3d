// A letter chip keeps the size it was measured at while the camera turns; the
// browser is asked again only when the chip is new or shown again.
import { PerspectiveCamera } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ValleyLabels } from './valley-labels';

class FakeElement {
  className = '';
  textContent = '';
  hidden = false;
  dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  readonly children: FakeElement[] = [];
  reads = 0;

  get offsetWidth(): number {
    this.reads++;
    return this.hidden ? 0 : 24;
  }

  get offsetHeight(): number {
    this.reads++;
    return this.hidden ? 0 : 18;
  }

  setAttribute(): void {}
  addEventListener(): void {}
  append(...children: FakeElement[]): void {
    this.children.push(...children);
  }
  prepend(child: FakeElement): void {
    this.children.unshift(child);
  }
  replaceChildren(...children: FakeElement[]): void {
    this.children.splice(0, this.children.length, ...children);
  }
  remove(): void {}
}

afterEach(() => vi.unstubAllGlobals());

describe('valley letter chips', () => {
  it('are measured once, then again when shown after being hidden', () => {
    const made: FakeElement[] = [];
    vi.stubGlobal('document', {
      createElement: () => {
        const el = new FakeElement();
        made.push(el);
        return el;
      },
    });
    const labels = new ValleyLabels(
      new FakeElement() as never,
      () => '',
      () => {},
    );
    labels.setSize(640, 360);
    labels.setRound([{ kind: 'letter', text: 'A', at: [0, 0], afterAction: true }], []);
    const chip = made.at(-1) as FakeElement;
    const camera = new PerspectiveCamera(40, 640 / 360, 0.1, 100);
    const look = {
      picked: null,
      selected: new Set<string>(),
      tested: new Map<string, boolean>(),
      actionDone: false,
      active: true,
    };

    labels.refresh(look);
    camera.position.set(0, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    const hiddenReads = chip.reads;
    camera.position.set(2, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    expect(chip.reads).toBe(hiddenReads);

    labels.refresh({ ...look, actionDone: true });
    camera.position.set(3, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    const shownReads = chip.reads;
    expect(shownReads).toBeGreaterThan(hiddenReads);
    camera.position.set(4, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    expect(chip.reads).toBe(shownReads);
  });

  it('are measured again when the screen changes size', () => {
    const made: FakeElement[] = [];
    vi.stubGlobal('document', {
      createElement: () => {
        const el = new FakeElement();
        made.push(el);
        return el;
      },
    });
    const labels = new ValleyLabels(
      new FakeElement() as never,
      () => '',
      () => {},
    );
    labels.setSize(640, 360);
    labels.setRound([{ kind: 'letter', text: 'A', at: [0, 0] }], []);
    const chip = made.at(-1) as FakeElement;
    const camera = new PerspectiveCamera(40, 640 / 360, 0.1, 100);
    camera.position.set(0, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    const firstReads = chip.reads;
    expect(firstReads).toBeGreaterThan(0);

    // Turning the phone: the chip type may change size with the screen.
    labels.setSize(360, 640);
    labels.place(camera);
    const turnedReads = chip.reads;
    expect(turnedReads).toBeGreaterThan(firstReads);
    camera.position.set(2, 8, 10);
    camera.lookAt(0, 0, 0);
    labels.place(camera);
    expect(chip.reads).toBe(turnedReads);
  });
});
