// What a finger does in the street, on the screens the level is played on: the real houses, camera,
// parcels and input code; only the glass is made up.
import { type Mesh, Raycaster, Scene, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { InteractionController } from '../../core/input/interaction-controller';
import type { InteractionEvent } from '../../core/input/interaction-types';
import {
  clientToNdc,
  type PointerEventInfo,
  type PointerInput,
} from '../../core/input/pointer-input';
import { TypedEmitter } from '../../core/input/typed-emitter';
import { mulberry32 } from '../../learning/seeded-rng';
import { CityCamera, type FreeArea, STREET_FRAME } from './city-camera';
import { buildCityDiorama } from './city-diorama-builder';
import { HOUSE_X, HOUSE_Z, PARCEL_SIZE, PARCEL_Z, REVERSE_HOUSE } from './city-layout';
import { cityPictureFinder } from './city-picture-finder';
import { planCityRounds, REVERSE_BOX } from './city-round-flow';
import { CityStreetView, houseZoneId, parcelId } from './city-street-view';

/** What VLM's line and the panel leave free, as measured in the running game. */
const SCREENS: [string, FreeArea][] = [
  ['an upright phone', { width: 360, height: 640, coverTop: 143, coverRight: 0, coverBottom: 344 }],
  [
    'a phone on its side',
    { width: 667, height: 331, coverTop: 197, coverRight: 407, coverBottom: 0 },
  ],
  ['an iPad', { width: 834, height: 1194, coverTop: 148, coverRight: 364, coverBottom: 0 }],
  ['a laptop', { width: 1280, height: 720, coverTop: 106, coverRight: 0, coverBottom: 388 }],
];
/** Parts of a house's picture, from the middle of its foot. */
const PARTS = {
  door: [-0.3, 0.81, -0.24],
  wall: [1.2, 0.5, -0.32],
  window: [0.85, 1.32, -0.24],
  'middle of the roof': [0, 2.9, -0.8],
  'corner of the roof': [-1.5, 2.2, -0.1],
  chimney: [-0.72, 3.9, -2.1],
} as const;
type At = { x: number; y: number };
const NO_BOARDS = { children: [] } as unknown as HTMLElement;
const { root, houses } = buildCityDiorama(new Scene());
root.updateMatrixWorld(true);

/** The middle of every triangle of `mesh`. */
function surfaceOf(mesh: Mesh): Vector3[] {
  const corners = mesh.geometry.getAttribute('position');
  return Array.from({ length: corners.count / 3 }, (_, i) => {
    const middle = new Vector3();
    for (const corner of [0, 1, 2])
      middle.add(new Vector3().fromBufferAttribute(corners, i * 3 + corner));
    return middle.divideScalar(3);
  });
}

const roundOf = (box: number) => {
  const [round] = planCityRounds({
    facts: ['mul:7x8'],
    boxOf: () => box,
    errorsOf: () => [],
    rng: mulberry32(7),
  });
  if (!round) throw new Error('no round');
  return round;
};
const ONE_PARCEL = roundOf(1);
const THREE_PARCELS = roundOf(REVERSE_BOX);

function play(screen: FreeArea, round = ONE_PARCEL, zoom = 1) {
  const view = new CityCamera();
  view.setFrame(STREET_FRAME);
  view.setArea(screen);
  view.setZoomFactor(zoom);
  const onGlass = (x: number, y: number, z: number): At => {
    const p = new Vector3(x, y, z).project(view.camera);
    return { x: ((p.x + 1) / 2) * screen.width, y: ((1 - p.y) / 2) * screen.height };
  };
  const street = new CityStreetView(true);
  street.show(round);
  street.group.updateMatrixWorld(true);
  // The boards stand on their points in the street and are as big on every screen.
  const boards = street.labels().map(({ x, y, z, kind, id }) => {
    const foot = onGlass(x, y, z);
    const [width, height] = kind === 'house' ? [44, 36] : [52, 29];
    const left = foot.x - width / 2;
    const box = { left, right: left + width, top: foot.y - height, bottom: foot.y };
    return { dataset: { id }, getBoundingClientRect: () => box };
  });
  const boardOf = (id: string) => {
    const box = boards.find((board) => board.dataset.id === id)?.getBoundingClientRect();
    if (!box) throw new Error(`no board of ${id}`);
    return box;
  };

  const pointer = new TypedEmitter<PointerEventInfo>();
  const interaction = new InteractionController(
    { events: pointer } as unknown as PointerInput,
    view.camera,
  );
  interaction.setPickables(street.pickables());
  interaction.setZones(street.zones());
  const labels = { children: boards } as unknown as HTMLElement;
  interaction.setPictureFinder(cityPictureFinder(labels, houses, view.camera));
  const events: InteractionEvent[] = [];
  interaction.events.on((event) => events.push(event));
  const infoAt = ({ x, y }: At, phase: PointerEventInfo['phase'] = 'down'): PointerEventInfo => {
    const ndc = clientToNdc(x, y, { left: 0, top: 0, ...screen });
    return { phase, pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, ndc };
  };
  /** Finger down, straight to `to`, up; returns what the scene is told about the parcels. */
  const press = (from: At, to = from): string[] => {
    pointer.emit(infoAt(from));
    if (to !== from) pointer.emit(infoAt(to, 'move'));
    pointer.emit(infoAt(to, 'up'));
    return events.splice(0).flatMap((event) => {
      if (event.type === 'drop') return `drop ${event.itemId} on ${event.zoneId}`;
      return event.type === 'tap-select' && event.itemId ? `select ${event.itemId}` : [];
    });
  };
  const parcelAt = (i: number): At => {
    const at = street.parcelAt(i);
    if (!at) throw new Error(`no parcel ${i}`);
    return onGlass(at.x, 0.32, at.z);
  };
  const partsOf = (house: number): [string, At][] => {
    const number = boardOf(houseZoneId(house));
    return [
      ...Object.entries(PARTS).map(([part, [x, y, z]]): [string, At] => [
        part,
        onGlass((HOUSE_X[house] ?? 0) + x, y, z),
      ]),
      ['number', { x: number.left + 6, y: number.top + 6 }],
      ['ground before the door', onGlass(HOUSE_X[house] ?? 0, 0, 0.9)],
    ];
  };
  return { view, infoAt, press, parcelAt, partsOf, boardOf, onGlass };
}

describe.each(SCREENS)('in the street on %s', (_name, screen) => {
  it.each([1, 0.6, 1.6])('a house is found wherever it is drawn (zoom %f)', (zoom) => {
    const { view, infoAt, onGlass } = play(screen, ONE_PARCEL, zoom);
    const find = cityPictureFinder(NO_BOARDS, houses, view.camera);
    const missed = new Set<string>();
    for (const { x, y, z } of surfaceOf(houses)) {
      // The houses stand 4.8 apart.
      const house = houseZoneId(Math.round((x + 7.2) / 4.8));
      const found = find(infoAt(onGlass(x, y, z)), false);
      if (found !== house) missed.add(`${house} at ${x}, ${y}, ${z}: ${found}`);
    }
    expect([...missed]).toEqual([]);
  });

  it('every part of a house takes the parcel, by a tap and by a drag', () => {
    const { press, parcelAt, partsOf, boardOf } = play(screen);
    const from = parcelAt(0);
    const sum = boardOf('parcel:0');
    for (const house of HOUSE_X.keys())
      for (const [part, at] of partsOf(house)) {
        const taken = [`drop parcel:0 on ${houseZoneId(house)}`];
        // On a phone the near corner of the two middle houses is so close that a finger can slip
        // there, and the sum of the parcel hangs over it: what is pressed there is the parcel.
        const near = Math.hypot(at.x - from.x, at.y - from.y) <= 32;
        const covered = at.x >= sum.left && at.x <= sum.right && at.y >= sum.top;
        if (near || covered) expect(['wall', 'window']).toContain(part);
        expect(press(from, at), `drag to the ${part} of house ${house}`).toEqual(
          near ? ['drop parcel:0 on null', 'select parcel:0'] : taken,
        );
        if (!near) press(from);
        expect(press(at), `tap on the ${part} of house ${house}`).toEqual(covered ? [] : taken);
      }
  });

  it('no parcel lies behind the postman or VLM', () => {
    for (const round of [ONE_PARCEL, THREE_PARCELS])
      for (const i of round.parcels.keys()) {
        const { view, infoAt, parcelAt, onGlass } = play(screen, round);
        const middle = parcelAt(i);
        const end = PARCEL_SIZE / 2;
        const ends = [-end, end].map(
          (x) => onGlass(x, 0.32, PARCEL_Z).x - onGlass(0, 0.32, PARCEL_Z).x,
        );
        for (const dx of [0, ...ends]) {
          const { x, y } = infoAt({ x: middle.x + dx, y: middle.y }).ndc;
          const ray = new Raycaster();
          ray.setFromCamera(new Vector2(x, y), view.camera);
          // Without the parcel the eye meets the road behind it.
          expect(ray.intersectObject(root)[0]?.point.z, parcelId(i)).toBeLessThan(PARCEL_Z);
        }
      }
  });

  it('a tap between the houses or on the road puts the parcel down', () => {
    const { press, parcelAt, onGlass } = play(screen);
    for (const at of [onGlass(0, 1.5, HOUSE_Z), onGlass(0, 0, 6), onGlass(4.8, 2, HOUSE_Z)]) {
      press(parcelAt(0));
      expect(press(at)).toEqual(['drop parcel:0 on null']);
    }
  });

  it('a parcel that only slips answers nothing, whichever way it goes', () => {
    for (const round of [ONE_PARCEL, THREE_PARCELS])
      for (const i of round.parcels.keys())
        for (let degrees = 0; degrees < 360; degrees += 15)
          for (const px of [11, 20, 31.9]) {
            const { press, parcelAt } = play(screen, round);
            const from = parcelAt(i);
            const way = (degrees * Math.PI) / 180;
            const to = { x: from.x + Math.cos(way) * px, y: from.y + Math.sin(way) * px };
            const id = parcelId(i);
            expect(press(from, to), `${id}, ${px} px, ${degrees}°`).toEqual([
              `drop ${id} on null`,
              `select ${id}`,
            ]);
          }
  });

  it('each of three parcels reaches the house: its door, wall and roof are a real drag away', () => {
    const { press, parcelAt, onGlass } = play(screen, THREE_PARCELS);
    const x = HOUSE_X[REVERSE_HOUSE] ?? 0;
    for (const i of THREE_PARCELS.parcels.keys())
      for (const at of [onGlass(x, 0, 0.9), onGlass(x, 1.27, -0.32), onGlass(x, 2.9, -0.8)])
        expect(press(parcelAt(i), at)).toEqual([
          `drop ${parcelId(i)} on ${houseZoneId(REVERSE_HOUSE)}`,
        ]);
  });

  it('a tap on the sum of a parcel takes that parcel and answers nothing', () => {
    for (const i of THREE_PARCELS.parcels.keys())
      for (const chosen of THREE_PARCELS.parcels.keys()) {
        const { press, parcelAt, boardOf } = play(screen, THREE_PARCELS);
        // The left end of a board: the next board covers the rest of it on a phone.
        const { left, top } = boardOf(parcelId(i));
        if (i !== chosen) press(parcelAt(chosen));
        expect(press({ x: left + 6, y: top + 8 })).toEqual([`select ${parcelId(i)}`]);
      }
  });
});
