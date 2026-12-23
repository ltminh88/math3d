// The sharing table in 3D: which friends stand where, the fruit and baskets for a sharing state,
// the drop zones that go with it and the count chips. Owns no rules (see sharing-model.ts).
import type { Group, Material, Mesh } from 'three';
import type { DropZone } from '../../core/input/drop-zone';
import type { GroundPoint } from '../../core/input/interaction-types';
import { type AnimalKind, createAnimalFriend } from './animal-friend-factory';
import type { CountLabel } from './forest-count-labels';
import { animalPosition, fruitPositions, PILE_CENTER, tableLayout } from './forest-layout';
import { stageAnimalOrder } from './forest-stage-plan';
import { ANIMAL_NAME_KEYS, type ForestStrings } from './forest-strings';
import { ForestProps, fruitIndexOf } from './fruit-pile';
import { canMove, countsOf, type SharingState, type Spot, visibleGroups } from './sharing-model';

export type TableKind = 'share' | 'pack';

/** The screens for which forest-labels-celebration-responsive.css draws small counts. */
const PHONE = '(max-width: 700px), (max-height: 520px) and (max-width: 1000px)';

export const zoneSpot = (zoneId: string): Spot =>
  zoneId === 'pile' ? 'pile' : Number(zoneId.slice('group:'.length));

export class ForestTableView {
  readonly props: ForestProps;
  private readonly animals = new Map<AnimalKind, Mesh>();
  private kind: TableKind = 'share';
  private layout = tableLayout('share', 1);
  private hop = 0;

  constructor(
    root: Group,
    material: Material,
    private readonly ts: ForestStrings,
    private readonly reducedMotion: boolean,
    /** Stage dressing: which friend stands first (same five friends, rotated per stage). */
    private readonly stage = 1,
  ) {
    this.props = new ForestProps(root, reducedMotion);
    for (const kind of ANIMAL_NAME_KEYS) {
      const mesh = createAnimalFriend(kind, material);
      mesh.visible = false;
      this.animals.set(kind, mesh);
      root.add(mesh);
    }
  }

  /** Friends taking part: one for each group when sharing, Bear alone when packing. */
  private placeAnimals(kind: TableKind): void {
    for (const mesh of this.animals.values()) mesh.visible = false;
    const { bear, centers } = this.layout;
    const friends = kind === 'pack' ? (['bear'] as const) : stageAnimalOrder(this.stage);
    const places = kind === 'pack' ? [bear] : centers.map(animalPosition);
    places.forEach(({ x, z }, i) => {
      const mesh = this.animals.get(friends[i] ?? 'bear');
      if (mesh) Object.assign(mesh, { visible: true }).position.set(x, 0, z);
    });
  }

  /** Half-width of the scene the camera must show for this table. */
  get halfWidth(): number {
    return this.layout.halfWidth;
  }

  /** Lays out a round's table; `snap` places fruit at once (new round). */
  show(kind: TableKind, state: SharingState, snap: boolean, withFruit = true): void {
    this.kind = kind;
    if (snap) this.layout = tableLayout(kind, state.groups, matchMedia(PHONE).matches);
    const { centers } = this.layout;
    this.placeAnimals(kind);
    this.props.setFruit(withFruit ? fruitPositions(kind, state.spots, centers) : [], snap);
    this.props.setBaskets(kind === 'pack' ? centers.slice(0, visibleGroups(state)) : []);
  }

  zones(state: SharingState): DropZone[] {
    const accepts = (spot: Spot) => (itemId: string) => canMove(state, fruitIndexOf(itemId), spot);
    const seen = this.layout.centers.slice(0, visibleGroups(state));
    const groups: DropZone[] = seen.map((center, i) => ({
      id: `group:${i}`,
      center,
      shape: { kind: 'circle', radius: this.kind === 'share' ? 0.95 : 0.6 },
      accepts: accepts(i),
    }));
    return [
      ...groups,
      {
        id: 'pile',
        center: PILE_CENTER,
        shape: { kind: 'circle', radius: 1.1 },
        accepts: accepts('pile'),
      },
    ];
  }

  zoneCenter(zoneId: string): GroundPoint {
    const spot = zoneSpot(zoneId);
    return (spot === 'pile' ? undefined : this.layout.centers[spot]) ?? PILE_CENTER;
  }

  labels(state: SharingState): CountLabel[] {
    const counts = countsOf(state);
    return this.layout.centers.slice(0, visibleGroups(state)).map((center, i) => {
      const count = counts[i] ?? 0;
      const name = stageAnimalOrder(this.stage)[i] ?? 'bear';
      const ariaLabel =
        this.kind === 'share'
          ? this.ts('animalCount', { name: this.ts(name), count })
          : this.ts('basketCount', { n: i + 1, count });
      const anchor = this.kind === 'share' ? animalPosition(center) : center;
      return { anchor, height: this.kind === 'share' ? 2 : 1.1, text: String(count), ariaLabel };
    });
  }

  /** Friends hop for joy (no motion when reduced motion is on). */
  celebrate(): void {
    this.hop = this.reducedMotion ? 0 : 1;
  }

  update(dt: number, time: number): void {
    this.props.update(dt);
    if (this.hop <= 0) return;
    let i = 0;
    for (const mesh of this.animals.values()) {
      if (mesh.visible) mesh.position.y = Math.abs(Math.sin(time * 6 + i)) * 0.35;
      i += 1;
    }
  }
}
