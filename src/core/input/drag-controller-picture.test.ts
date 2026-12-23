// A house stands up from the ground: under a finger on its roof lies ground far behind it. A scene
// can name what it has drawn there, and that counts before the ground. And where a drop answers at
// once, a parcel that only slipped there must not answer. Pressed through InteractionController,
// as the scenes do.
import { BoxGeometry, Mesh, OrthographicCamera } from 'three';
import { describe, expect, it } from 'vitest';
import type { DropZone } from './drop-zone';
import { InteractionController } from './interaction-controller';
import type { InteractionEvent } from './interaction-types';
import { clientToNdc, type PointerEventInfo, type PointerInput } from './pointer-input';
import { TypedEmitter } from './typed-emitter';

/** A 400 px square looked at straight from above: 40 px on the glass is 1 unit on the ground. */
const RECT = { left: 0, top: 0, width: 400, height: 400 };
type At = { x: number; y: number };
const toGround = ({ x, y }: At) => ({ x: (x - 200) / 40, z: (y - 200) / 40 });

/** Two parcels, and the ground before two doors, which takes a parcel up to 72 px away. */
const PARCELS = { 'parcel:0': { x: 100, y: 360 }, 'parcel:1': { x: 300, y: 360 } };
const DOOR_A = { x: 100, y: 200 };
const DOOR_B = { x: 300, y: 200 };

/** What is drawn on the glass, the topmost first. */
interface Picture {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/** The roofs meet in the middle, more than 72 px away from the ground before both doors. */
const ROOF_A: Picture = { id: 'house:a', left: 20, right: 199, top: 20, bottom: 100 };
const ROOF_B: Picture = { id: 'house:b', left: 201, right: 380, top: 20, bottom: 100 };
const ON_ROOF_A = { x: 100, y: 60 };
const ON_ROOF_B = { x: 300, y: 60 };
/** A board of `id` that hangs in front of `at`. */
const boardOver = (at: At, id: string): Picture => ({
  id,
  left: at.x - 20,
  right: at.x + 20,
  top: at.y - 10,
  bottom: at.y + 10,
});

const zone = (id: string, door: At, more: Partial<DropZone> = {}): DropZone => ({
  id,
  center: toGround(door),
  shape: { kind: 'circle', radius: 1 },
  accepts: () => true,
  ...more,
});
const HOUSES = [zone('house:a', DOOR_A), zone('house:b', DOOR_B)];

function setup(pictures: Picture[] = [ROOF_A, ROOF_B], zones: DropZone[] = HOUSES) {
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const pointer = new TypedEmitter<PointerEventInfo>();
  const interaction = new InteractionController(
    { events: pointer } as unknown as PointerInput,
    camera,
  );
  const register = () => {
    interaction.setPickables(
      Object.entries(PARCELS).map(([id, at]) => {
        const object = new Mesh(new BoxGeometry(1, 0.2, 1));
        object.position.set(toGround(at).x, 0, toGround(at).z);
        object.updateMatrixWorld(true);
        return { id, object };
      }),
    );
    interaction.setZones(zones);
  };
  register();
  interaction.setPictureFinder(({ clientX: x, clientY: y }, dragging) => {
    const here = pictures.filter((p) => x > p.left && x < p.right && y > p.top && y < p.bottom);
    const meant = here.filter((p) => !dragging || !p.id.startsWith('parcel:'));
    return meant[0]?.id ?? null;
  });
  const events: InteractionEvent[] = [];
  interaction.events.on((event) => events.push(event));

  const send = (phase: PointerEventInfo['phase'], { x, y }: At) =>
    pointer.emit({
      phase,
      pointerId: 1,
      pointerType: 'touch',
      clientX: x,
      clientY: y,
      ndc: clientToNdc(x, y, RECT),
    });
  /** Finger down on `from`, a straight way over every point of `path`, then up. */
  const press = (from: At, ...path: At[]) => {
    send('down', from);
    for (const at of path) send('move', at);
    send('up', path.at(-1) ?? from);
  };
  /** What the scene was told since the last time, without the moves on the way. */
  const told = () =>
    events.splice(0).flatMap((event) => {
      if (event.type === 'drop') return `drop ${event.itemId} on ${event.zoneId}`;
      if (event.type === 'tap-select') return `select ${event.itemId}`;
      return event.type === 'drag-move' ? [] : event.type;
    });
  /** The zones the scene was told on the way, each once. */
  const passed = () => [
    ...new Set(events.flatMap((event) => (event.type === 'drag-move' ? event.zoneId : []))),
  ];
  const choose = (id: keyof typeof PARCELS) => {
    press(PARCELS[id]);
    expect(told()).toEqual([`select ${id}`]);
  };
  return { interaction, register, press, told, passed, choose };
}

const moved = (from: At, dx: number, dy = 0): At => ({ x: from.x + dx, y: from.y + dy });
const given = (parcel: string, house: string) => [`drop ${parcel} on ${house}`, 'select null'];

describe('a tap on the picture of a house', () => {
  it('gives the house the chosen parcel, though the ground there is far behind it', () => {
    const { press, told, choose } = setup();
    choose('parcel:0');
    press(ON_ROOF_B);
    expect(told()).toEqual(given('parcel:0', 'house:b'));
  });

  it('counts before the ground behind the picture', () => {
    const { press, told, choose } = setup([boardOver(DOOR_A, 'house:b')]);
    choose('parcel:0');
    press(DOOR_A);
    expect(told()).toEqual(given('parcel:0', 'house:b'));
    // Beside the board the ground before the door is as good as ever.
    choose('parcel:0');
    press(moved(DOOR_A, 30));
    expect(told()).toEqual(given('parcel:0', 'house:a'));
  });

  it('gives nothing when that house is out of play, not even to the house whose ground it is', () => {
    const { press, told, choose } = setup(
      [boardOver(DOOR_B, 'house:a')],
      [zone('house:a', DOOR_A, { accepts: () => false }), zone('house:b', DOOR_B)],
    );
    choose('parcel:0');
    press(DOOR_B);
    expect(told()).toEqual(['drop parcel:0 on null', 'select null']);
  });

  it('needs no ground behind the picture', () => {
    const { interaction, press, told, choose } = setup();
    choose('parcel:0');
    // Above the camera: no way down from the glass ever meets this ground.
    interaction.setPlaneY(20);
    press({ x: 200, y: 200 });
    expect(told()).toEqual([]);
    press(ON_ROOF_A);
    expect(told()).toEqual(given('parcel:0', 'house:a'));
  });

  it('counts for the picture the finger went down on, not the one it slipped to', () => {
    const { press, told, choose } = setup();
    choose('parcel:0');
    const edgeOfA = { x: 190, y: 60 };
    press(edgeOfA, moved(edgeOfA, 10), moved(edgeOfA, 30));
    expect(told()).toEqual(given('parcel:0', 'house:a'));
  });

  it('means nothing in the next scene, which draws something else there', () => {
    const { interaction, register, press, told, choose } = setup();
    interaction.reset();
    register();
    choose('parcel:0');
    press(ON_ROOF_A);
    expect(told()).toEqual(['drop parcel:0 on null', 'select null']);
  });
});

describe('a drag that ends on the picture of a house', () => {
  it('drops the parcel on that house and names it on the way', () => {
    const { press, told, passed } = setup();
    press(PARCELS['parcel:0'], { x: 200, y: 300 }, ON_ROOF_B);
    expect(passed()).toEqual([null, 'house:b']);
    expect(told()).toEqual(['pick', 'drop parcel:0 on house:b']);
  });

  it('looks past the board of another parcel to the house behind it', () => {
    const { press, told, passed } = setup([boardOver(ON_ROOF_A, 'parcel:1'), ROOF_A, ROOF_B]);
    press(PARCELS['parcel:0'], ON_ROOF_A);
    expect(passed()).toEqual(['house:a']);
    expect(told()).toEqual(['pick', 'drop parcel:0 on house:a']);
  });
});

describe('a press on the board of a parcel', () => {
  const onBoard = [boardOver(DOOR_A, 'parcel:1'), ROOF_A, ROOF_B];

  it('chooses that parcel and gives nothing to the house behind the board', () => {
    const { press, told, choose } = setup(onBoard);
    choose('parcel:0');
    press(DOOR_A);
    expect(told()).toEqual(['select parcel:1']);
  });

  it('chooses that parcel though the board hangs over another one', () => {
    const { press, told } = setup([boardOver(PARCELS['parcel:0'], 'parcel:1')]);
    press(PARCELS['parcel:0']);
    expect(told()).toEqual(['select parcel:1']);
  });

  it('drags that parcel', () => {
    const { press, told } = setup(onBoard);
    press(DOOR_A, ON_ROOF_B);
    expect(told()).toEqual(['pick', 'drop parcel:1 on house:b']);
  });

  it('gives nothing either when that parcel is out of play', () => {
    const { press, told, choose } = setup([boardOver(DOOR_A, 'parcel:gone')]);
    choose('parcel:0');
    press(DOOR_A);
    expect(told()).toEqual(['drop parcel:0 on null', 'select null']);
  });
});

describe('a zone that answers at once', () => {
  /** So near that the parcel is in its reach after 10 px. */
  const door = moved(PARCELS['parcel:0'], 0, -82);
  const near = () => setup([], [zone('house:near', door, { ignoresSlips: true })]);

  it.each([12, 20, 32])('gets no parcel that slipped %i px: the parcel is chosen', (px) => {
    const { press, told, passed, choose } = near();
    const parcel = PARCELS['parcel:0'];
    press(parcel, moved(parcel, 0, -px));
    expect(passed()).toEqual([null]);
    expect(told()).toEqual(['pick', 'drop parcel:0 on null', 'select parcel:0']);
    // One tap on the house is all that is left to do.
    press(door);
    expect(told()).toEqual(given('parcel:0', 'house:near'));
    // A slip of a chosen parcel lets it go, as a clean second tap does.
    choose('parcel:0');
    press(parcel, moved(parcel, 0, -px));
    expect(told()).toEqual(['pick', 'drop parcel:0 on null', 'select null']);
  });

  it('gets a parcel that was dragged farther than a finger slips', () => {
    const { press, told, passed } = near();
    const parcel = PARCELS['parcel:0'];
    press(parcel, moved(parcel, 0, -20), moved(parcel, 0, -34));
    expect(passed()).toEqual([null, 'house:near']);
    expect(told()).toEqual(['pick', 'drop parcel:0 on house:near']);
  });

  it('gets a parcel that went a long way and came back to it', () => {
    const { press, told } = near();
    const parcel = PARCELS['parcel:0'];
    press(parcel, moved(parcel, 0, -90), moved(parcel, 0, -20));
    expect(told()).toEqual(['pick', 'drop parcel:0 on house:near']);
  });

  it('takes the chosen parcel from a tap that slips on it', () => {
    const { press, told, choose } = near();
    choose('parcel:0');
    press(door, moved(door, 15), moved(door, 30));
    expect(told()).toEqual(given('parcel:0', 'house:near'));
  });
});
