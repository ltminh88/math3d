// A finger on a house points at the ground far behind it. The parcel in the hand would stand there,
// out of sight, just when the child has to see where it goes.
import { type Mesh, TorusGeometry } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InteractionController } from '../../core/input/interaction-controller';
import type { InteractionEvent } from '../../core/input/interaction-types';
import { TypedEmitter } from '../../core/input/typed-emitter';
import { mulberry32 } from '../../learning/seeded-rng';
import { stubDom } from '../shared/level-controller-test-harness';
import type { LevelContext } from '../shared/level-types';
import { wireCityInput } from './city-input';
import { houseZoneCenter } from './city-layout';
import type { CityPanel } from './city-panel';
import type { CityRoundController } from './city-round-controller';
import { planCityRounds } from './city-round-flow';
import { CityStreetView, houseZoneId, parcelId } from './city-street-view';
import type { CityStrings } from './city-strings';

const BEHIND_THE_HOUSES = { x: 4.4, z: -14 };
const ON_THE_ROAD = { x: 1, z: 2.5 };

function playStreet() {
  const [round] = planCityRounds({
    facts: ['mul:7x8'],
    boxOf: () => 1,
    errorsOf: () => [],
    rng: mulberry32(7),
  });
  if (!round) throw new Error('no round');
  const street = new CityStreetView(true);
  street.show(round);
  const events = new TypedEmitter<InteractionEvent>();
  wireCityInput(
    { disposer: { signal: new AbortController().signal } } as unknown as LevelContext,
    (() => '') as unknown as CityStrings,
    { events } as unknown as InteractionController,
    { drop: () => {} } as unknown as CityRoundController,
    {} as CityPanel,
    street,
    () => {},
  );
  const ring = street.group.children.find(
    (part) => (part as Mesh).geometry instanceof TorusGeometry,
  );
  if (!ring) throw new Error('no ring');
  return {
    hold: (position: typeof ON_THE_ROAD, house: number | null) =>
      events.emit({
        type: 'drag-move',
        itemId: parcelId(0),
        position,
        zoneId: house === null ? null : houseZoneId(house),
      }),
    letGo: () => events.emit({ type: 'cancel', itemId: parcelId(0) }),
    parcel: () => street.parcelAt(0),
    /** Where the ring lies, or null while it is hidden. */
    ring: () => (ring.visible ? { x: ring.position.x, z: ring.position.z } : null),
  };
}

describe('the parcel in the hand', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it('waits at the door of the house under the finger, with the ring around it', () => {
    const { hold, parcel, ring } = playStreet();
    for (const house of [0, 1, 2, 3]) {
      hold(BEHIND_THE_HOUSES, house);
      expect(parcel()).toEqual(houseZoneCenter(house));
      expect(ring()).toEqual(houseZoneCenter(house));
    }
  });

  it('follows the finger everywhere else, without a ring', () => {
    const { hold, letGo, parcel, ring } = playStreet();
    hold(BEHIND_THE_HOUSES, 2);
    hold(ON_THE_ROAD, null);
    expect(parcel()).toEqual(ON_THE_ROAD);
    expect(ring()).toBeNull();
    hold(BEHIND_THE_HOUSES, 1);
    letGo();
    expect(ring()).toBeNull();
  });
});
