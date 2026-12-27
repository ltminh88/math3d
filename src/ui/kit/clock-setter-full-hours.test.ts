// The clock of the youngest: only full hours. The long hand stays at 12 and a finger anywhere on
// the face moves the short one, so a child of six never sets "a quarter past" by accident.
import { describe, expect, it, vi } from 'vitest';
import { isSetClockCorrect } from '../../time/clock-setter';
import { createClockSetter } from './clock-setter';

/** What the clock needs of a page: children, classes, and events with a place on the face. */
class FakePart {
  textContent = '';
  className = '';
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  readonly children: FakePart[] = [];
  readonly added: string[] = [];
  readonly classList = { add: (...names: string[]) => void this.added.push(...names) };
  readonly offsetHeight = 60;
  private readonly heard = new Map<string, (event: unknown) => void>();
  setAttribute(): void {}
  setPointerCapture(): void {}
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 220, height: 220 };
  }
  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.heard.set(type, listener);
  }
  append(...parts: FakePart[]): void {
    this.children.push(...parts);
  }
  appendChild(part: FakePart): FakePart {
    this.children.push(part);
    return part;
  }
  send(type: string, x = 0, y = 0): void {
    this.heard.get(type)?.({ clientX: x, clientY: y, pointerId: 1, preventDefault: () => {} });
  }
}

function clockFor(snapMinutes: 5 | 1 | 60) {
  const parts: FakePart[] = [];
  const doc = {
    createElement: () => {
      const part = new FakePart();
      parts.push(part);
      return part;
    },
  } as unknown as Document;
  const onDone = vi.fn();
  createClockSetter({ snapMinutes, onDone }, doc);
  const named = (name: string) => parts.find((part) => part.className.split(' ').includes(name));
  const done = parts.find((part) => part.added.includes('kit-clock-setter__done'));
  const face = named('kit-clock-setter__face');
  if (!face || !done) throw new Error('no clock');
  return {
    face,
    kinds: parts.map((part) => part.dataset.clock).filter(Boolean),
    readout: named('kit-clock-setter__readout'),
    press: (kind: string) => parts.find((part) => part.dataset.clock === kind)?.send('click'),
    /** The time "Xong" hands in. */
    set: () => {
      done.send('click');
      return onDone.mock.lastCall?.[0];
    },
  };
}
/** Where the number `hour` stands on a face of 220 px, `far` from its middle. */
const at = (hour: number, far = 84): [number, number] => [
  110 + far * Math.sin((hour * Math.PI) / 6),
  110 - far * Math.cos((hour * Math.PI) / 6),
];

describe('a clock for full hours only', () => {
  it('sends the short hand to the number that is tapped, the long one stays at 12', () => {
    const clock = clockFor(60);
    for (let hour = 1; hour <= 12; hour++) {
      clock.face.send('pointerdown', ...at(hour));
      clock.face.send('pointerup');
      expect(clock.set()).toEqual({ h: hour, m: 0 });
    }
  });

  it('lets the short hand follow the finger, also from the tip of the long one', () => {
    const clock = clockFor(60);
    clock.face.send('pointerdown', ...at(12, 90));
    clock.face.send('pointermove', ...at(3));
    expect(clock.set()).toEqual({ h: 3, m: 0 });
    clock.face.send('pointermove', ...at(8));
    clock.face.send('pointerup');
    expect(clock.set()).toEqual({ h: 8, m: 0 });
  });

  it('has buttons for the hour and none for the minutes', () => {
    const clock = clockFor(60);
    expect(clock.kinds).toEqual(['hour-minus', 'hour-plus']);
    clock.press('hour-plus');
    clock.press('hour-plus');
    expect(clock.set()).toEqual({ h: 2, m: 0 });
  });

  it('does not write the time in digits below the face, which would do the reading', () => {
    expect(clockFor(60).readout?.className.split(' ')).toContain('kit-sr-only');
    expect(clockFor(5).readout?.className.split(' ')).not.toContain('kit-sr-only');
  });

  it('leaves the clocks with minutes as they were', () => {
    const clock = clockFor(5);
    expect(clock.kinds).toEqual(['hour-minus', 'hour-plus', 'minute-minus', 'minute-plus']);
    clock.face.send('pointerdown', ...at(3));
    clock.face.send('pointerup');
    expect(clock.set()).toEqual({ h: 12, m: 15 });
  });

  it('is right at one hour only', () => {
    for (let h = 1; h <= 12; h++)
      for (let set = 1; set <= 12; set++)
        expect(isSetClockCorrect({ h: set, m: 0 }, { h, m: 0 }, 60), `${set} for ${h}`).toBe(
          set === h,
        );
  });
});
