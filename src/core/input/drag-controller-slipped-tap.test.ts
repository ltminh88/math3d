// A child's finger slips on the glass: a press that ends near where it began is still a tap.
// The scenes only see the events of InteractionController, so the tests press through it.
import { BoxGeometry, Mesh, OrthographicCamera } from 'three';
import { describe, expect, it } from 'vitest';
import type { DropZone } from './drop-zone';
import { InteractionController } from './interaction-controller';
import type { InteractionEvent } from './interaction-types';
import { clientToNdc, type PointerEventInfo, type PointerInput } from './pointer-input';
import { TypedEmitter } from './typed-emitter';

/** A 400 px square looked at straight from above: 40 px on the glass is 1 unit on the ground. */
const RECT = { left: 0, top: 0, width: 400, height: 400 };
const PX_PER_UNIT = 40;
const PARCEL = { x: 200, y: 320 };
/** Doors of the two houses; they take a parcel up to 1 unit + the 0.8 snap ring = 72 px away. */
const HOUSE_A = { x: 80, y: 100 };
const HOUSE_B = { x: 240, y: 100 };

const toGround = (at: { x: number; y: number }) => ({
  x: (at.x - 200) / PX_PER_UNIT,
  z: (at.y - 200) / PX_PER_UNIT,
});

const house = (id: string, at: { x: number; y: number }): DropZone => ({
  id,
  center: toGround(at),
  shape: { kind: 'circle', radius: 1 },
  accepts: () => true,
});

function setup() {
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const parcel = new Mesh(new BoxGeometry(1, 0.2, 1));
  parcel.position.set(toGround(PARCEL).x, 0, toGround(PARCEL).z);
  parcel.updateMatrixWorld(true);

  const pointer = new TypedEmitter<PointerEventInfo>();
  const keys = new EventTarget();
  const interaction = new InteractionController(
    { events: pointer } as unknown as PointerInput,
    camera,
    keys,
  );
  interaction.setPickables([{ id: 'parcel', object: parcel }]);
  interaction.setZones([house('house:a', HOUSE_A), house('house:b', HOUSE_B)]);
  const events: InteractionEvent[] = [];
  interaction.events.on((event) => events.push(event));

  const send = (phase: PointerEventInfo['phase'], x: number, y: number) =>
    pointer.emit({
      phase,
      pointerId: 1,
      pointerType: 'touch',
      clientX: x,
      clientY: y,
      ndc: clientToNdc(x, y, RECT),
    });
  /** Finger down on `from`, a straight way over every point of `path`, then up. */
  const press = (from: { x: number; y: number }, ...path: { x: number; y: number }[]) => {
    send('down', from.x, from.y);
    for (const at of path) send('move', at.x, at.y);
    const end = path.at(-1) ?? from;
    send('up', end.x, end.y);
  };
  /** What the scene was told, without the positions of the way there. */
  const told = () =>
    events
      .filter((event) => event.type !== 'drag-move')
      .map((event) => {
        if (event.type === 'drop') return `drop ${event.itemId} on ${event.zoneId}`;
        if (event.type === 'tap-select') return `select ${event.itemId}`;
        return event.type;
      });
  const chooseParcel = () => {
    press(PARCEL);
    expect(told()).toEqual(['select parcel']);
    events.length = 0;
  };
  /** Whether the scene keeps the key for itself, so that the number pad gets no Enter. */
  const sceneTakes = (key: string): boolean => {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key });
    keys.dispatchEvent(event);
    return event.defaultPrevented;
  };
  return { interaction, send, press, told, chooseParcel, sceneTakes };
}

const moved = (from: { x: number; y: number }, dx: number, dy = 0) => ({
  x: from.x + dx,
  y: from.y + dy,
});

const DELIVERED_TO_A = ['drop parcel on house:a', 'select null'];

describe('a press on a house that slips before the finger lifts', () => {
  it.each([12, 20, 32])('still gives the house the chosen parcel after %i px', (px) => {
    const { press, told, chooseParcel } = setup();
    chooseParcel();
    press(HOUSE_A, moved(HOUSE_A, px / 2), moved(HOUSE_A, px));
    expect(told()).toEqual(DELIVERED_TO_A);
  });

  it('counts for the house the finger went down on, not the one it slipped to', () => {
    const { press, told, chooseParcel } = setup();
    chooseParcel();
    // Down 70 px from A and 90 px from B, up 100 px from A and 60 px from B.
    const between = { x: 150, y: 100 };
    press(between, moved(between, 15), moved(between, 30));
    expect(told()).toEqual(DELIVERED_TO_A);
  });

  it('is no tap once the finger went farther, not even when it comes back', () => {
    const { press, told, chooseParcel } = setup();
    chooseParcel();
    press(HOUSE_A, moved(HOUSE_A, 34));
    press(HOUSE_A, moved(HOUSE_A, 34), moved(HOUSE_A, 2));
    expect(told()).toEqual([]);
    // The parcel is still chosen, so the next tap on the house gives it.
    press(HOUSE_A);
    expect(told()).toEqual(DELIVERED_TO_A);
  });

  it('is no tap when a second finger starts a pinch or the system takes the touch away', () => {
    const { interaction, send, told, chooseParcel } = setup();
    chooseParcel();
    send('down', HOUSE_A.x, HOUSE_A.y);
    send('move', HOUSE_A.x + 20, HOUSE_A.y);
    interaction.cancelDrag();
    send('up', HOUSE_A.x + 20, HOUSE_A.y);

    send('down', HOUSE_A.x, HOUSE_A.y);
    send('move', HOUSE_A.x + 20, HOUSE_A.y);
    send('cancel', HOUSE_A.x + 20, HOUSE_A.y);
    expect(told()).toEqual([]);
  });
});

describe('a press on a parcel that slips and reaches no house', () => {
  it.each([12, 20, 32])('puts the parcel back and chooses it after %i px', (px) => {
    const { press, told } = setup();
    press(PARCEL, moved(PARCEL, px / 2), moved(PARCEL, px));
    expect(told()).toEqual(['pick', 'drop parcel on null', 'select parcel']);
  });

  it('leaves the parcel ready for a tap on a house', () => {
    const { press, told } = setup();
    press(PARCEL, moved(PARCEL, 0, 20));
    press(HOUSE_A);
    expect(told().slice(-2)).toEqual(DELIVERED_TO_A);
  });

  it('lets a parcel that was already chosen go, as a clean second tap does', () => {
    const { press, told, chooseParcel } = setup();
    chooseParcel();
    press(PARCEL, moved(PARCEL, 20));
    expect(told()).toEqual(['pick', 'drop parcel on null', 'select null']);
  });
});

describe('a real drag of a parcel', () => {
  it('chooses nothing when it ends far from any house', () => {
    const { press, told } = setup();
    press(PARCEL, moved(PARCEL, 20), moved(PARCEL, 34));
    expect(told()).toEqual(['pick', 'drop parcel on null']);
  });

  it('chooses nothing when it comes back after a long way', () => {
    const { press, told } = setup();
    press(PARCEL, moved(PARCEL, 20), moved(PARCEL, 90), moved(PARCEL, 4));
    expect(told()).toEqual(['pick', 'drop parcel on null']);
  });

  it('drops on a house, however short the way was', () => {
    const { interaction, press, told } = setup();
    press(PARCEL, moved(PARCEL, 0, -90), { x: HOUSE_B.x, y: HOUSE_B.y });
    expect(told()).toEqual(['pick', 'drop parcel on house:b']);

    // A house 90 px away takes the parcel 72 px from its door, so 20 px are enough.
    interaction.setZones([house('house:near', moved(PARCEL, 0, -90))]);
    press(PARCEL, moved(PARCEL, 0, -20));
    expect(told().slice(2)).toEqual(['pick', 'drop parcel on house:near']);
  });

  it('is given up without choosing when a pinch or the system takes over', () => {
    const { interaction, send, told } = setup();
    send('down', PARCEL.x, PARCEL.y);
    send('move', PARCEL.x + 20, PARCEL.y);
    interaction.cancelDrag();
    send('up', PARCEL.x + 20, PARCEL.y);

    send('down', PARCEL.x, PARCEL.y);
    send('move', PARCEL.x + 20, PARCEL.y);
    send('cancel', PARCEL.x + 20, PARCEL.y);
    expect(told()).toEqual(['pick', 'cancel', 'pick', 'cancel']);
  });
});

describe('a parcel that is moved by hand', () => {
  const slipped = moved(PARCEL, 0, 20);
  const farAway = moved(PARCEL, 90);

  it.each([
    ['a slipped tap', slipped],
    ['a clean tap', PARCEL],
  ])('is no longer chosen by %s before', (_, end) => {
    for (const goal of [HOUSE_A, farAway]) {
      const { press, told, sceneTakes } = setup();
      press(PARCEL, end);
      expect(told().at(-1)).toBe('select parcel');
      press(PARCEL, moved(PARCEL, 0, -40), goal);
      const before = told().length;
      // Nothing is lifted any more, so neither a tap on a house nor Enter may give anything.
      expect(sceneTakes('Enter')).toBe(false);
      press(HOUSE_B);
      expect(told().slice(before)).toEqual([]);
    }
  });

  it('is chosen by the next tap on it, not put down', () => {
    const { press, told } = setup();
    press(PARCEL, slipped);
    press(PARCEL, moved(PARCEL, 0, -40), farAway);
    press(PARCEL);
    press(HOUSE_A);
    expect(told().slice(-3)).toEqual(['select parcel', ...DELIVERED_TO_A]);
  });

  it('is no longer chosen when a pinch took over', () => {
    const { interaction, send, press, told } = setup();
    press(PARCEL, slipped);
    send('down', PARCEL.x, PARCEL.y);
    send('move', PARCEL.x + 20, PARCEL.y);
    interaction.cancelDrag();
    const before = told().length;
    press(HOUSE_B);
    expect(told().slice(before)).toEqual([]);
  });

  it('leaves Enter to the number pad after the arrow keys had walked to it', () => {
    const { press, sceneTakes } = setup();
    expect(sceneTakes('ArrowRight')).toBe(true);
    press(PARCEL, moved(PARCEL, 0, -40), HOUSE_A);
    expect(sceneTakes('Enter')).toBe(false);
  });
});

it('a new round begins with nothing chosen', () => {
  const { interaction, press, told, chooseParcel } = setup();
  chooseParcel();
  interaction.forgetChoice();
  expect(told()[0]).toBe('select null');
  const before = told().length;
  press(HOUSE_A);
  expect(told()).toHaveLength(before);
});
