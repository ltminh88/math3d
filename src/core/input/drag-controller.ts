import type { Camera } from 'three';
import { type DropZone, findTouchedZone } from './drop-zone';
import type { GroundPoint, InteractionEvent, Touched } from './interaction-types';
import type { PointerEventInfo } from './pointer-input';
import { projectToGlass, projectToGround, type RaycastPicker } from './raycast-picker';

/**
 * A child's finger often slips on the glass before it lifts: up to this far (CSS px) it still
 * meant a tap. The match-pairs game allows the same.
 */
const SLIPPED_TAP_MAX_PX = 32;
/** On a small screen a zone may be nearer than that. This share of the way to it is no slip. */
const ARRIVED = 0.9;
/** However near the zone is, a shorter way (CSS px) is always a slip. */
const SHORTEST_DRAG_PX = 22;

/**
 * Names the item or zone drawn under the pointer, null for neither. `dragging`: an item is in the
 * hand already, so the pictures of the other items are not what is meant.
 */
export type PictureFinder = (info: PointerEventInfo, dragging: boolean) => string | null;

export interface DragConfig {
  camera: Camera;
  picker: RaycastPicker;
  pictureAt: PictureFinder;
  getZones: () => readonly DropZone[];
  getPlaneY: () => number;
  getSnapRadius: () => number;
  canDrag: (itemId: string) => boolean;
  emit: (event: InteractionEvent) => void;
  /** A tap, slipped or not: the pressed pickable (if any), and what the finger went down on. */
  onTap: (tap: { itemId: string | null; touched: Touched }) => void;
  /** Pointer travel (CSS px) that turns a press on an item into a drag. */
  slopPx?: number;
}

/** Where on the glass (CSS px, NDC) the finger went down, and on what. */
interface Press {
  x: number;
  y: number;
  ndc: PointerEventInfo['ndc'];
  touched: Touched;
}

interface Drag extends Press {
  itemId: string;
  /** Where the item stood when the finger went down; null when it is not in the scene. */
  home: GroundPoint | null;
  /** The finger has never been farther from its press than a slipped tap goes. */
  slipping: boolean;
}

type State =
  | { kind: 'idle' }
  | ({ kind: 'pressed'; itemId: string | null; home: GroundPoint | null } & Press)
  | ({ kind: 'dragging' } & Drag);

/** Press -> (tap | drag). Pointer capture lives in PointerInput; pointercancel aborts the drag. */
export class DragController {
  private state: State = { kind: 'idle' };

  constructor(private readonly config: DragConfig) {}

  handle(info: PointerEventInfo): void {
    switch (info.phase) {
      case 'down':
        this.onDown(info);
        break;
      case 'move':
        this.onMove(info);
        break;
      case 'up':
        this.onUp(info);
        break;
      case 'cancel':
        this.onCancel();
        break;
    }
  }

  private touched(info: PointerEventInfo, dragging: boolean): Touched {
    const { camera, getPlaneY, pictureAt } = this.config;
    return {
      picture: pictureAt(info, dragging),
      ground: projectToGround(info.ndc, camera, getPlaneY()),
    };
  }

  /** The zone that gets the item if the finger lets go of it at `info`, on `touched`. */
  private zoneFor(drag: Drag, info: PointerEventInfo, touched: Touched): DropZone | null {
    const { getZones, getSnapRadius } = this.config;
    const zone = findTouchedZone(getZones(), touched, drag.itemId, getSnapRadius());
    const slipped = drag.slipping && zone?.ignoresSlips && !this.arrived(zone, drag, info);
    return slipped ? null : zone;
  }

  /**
   * Whether the finger has gone as far as the way from the item to `zone`. The way from the press
   * would be no measure: a board of the item may hang right beside the zone.
   */
  private arrived(zone: DropZone, drag: Drag, info: PointerEventInfo): boolean {
    if (Math.hypot(info.clientX - drag.x, info.clientY - drag.y) < SHORTEST_DRAG_PX) return false;
    const { camera, getPlaneY } = this.config;
    const center = projectToGlass(zone.center, camera, getPlaneY());
    const from = drag.home ? projectToGlass(drag.home, camera, getPlaneY()) : drag.ndc;
    // NDC run from -1 to 1 both across and up a screen that is wider or higher.
    const { elements } = camera.projectionMatrix;
    const aspect = (elements[5] ?? 1) / (elements[0] ?? 1);
    const way = { x: (center.x - from.x) * aspect, y: center.y - from.y };
    const gone = { x: (info.ndc.x - drag.ndc.x) * aspect, y: info.ndc.y - drag.ndc.y };
    return way.x * gone.x + way.y * gone.y >= ARRIVED * (way.x ** 2 + way.y ** 2);
  }

  private onDown(info: PointerEventInfo): void {
    const { camera, canDrag, picker } = this.config;
    const touched = this.touched(info, false);
    // What hangs in front of the items is touched before them.
    const hits = [touched.picture, picker.pick(info.ndc, camera)];
    const itemId = hits.find((id) => id !== null && canDrag(id)) ?? null;
    const home = itemId === null ? null : picker.placeOf(itemId);
    const { clientX: x, clientY: y, ndc } = info;
    this.state = { kind: 'pressed', itemId, home, x, y, ndc, touched };
  }

  private onMove(info: PointerEventInfo): void {
    const state = this.state;
    if (state.kind === 'idle') return;
    const { itemId } = state;
    const travel = Math.hypot(info.clientX - state.x, info.clientY - state.y);
    const slipping = travel <= SLIPPED_TAP_MAX_PX && (state.kind === 'pressed' || state.slipping);
    if (itemId === null) {
      // Nothing to drag here, so a short way is only a finger that slipped.
      if (!slipping) this.state = { kind: 'idle' };
      return;
    }
    if (state.kind === 'pressed' && travel < (this.config.slopPx ?? 10)) return;
    const drag: State = { ...state, kind: 'dragging', itemId, slipping };
    this.state = drag;
    if (state.kind === 'pressed') this.config.emit({ type: 'pick', itemId, source: 'drag' });
    this.emitMove(drag, info);
  }

  private emitMove(drag: Drag, info: PointerEventInfo): void {
    const touched = this.touched(info, true);
    const position = touched.ground;
    if (!position) return;
    const zoneId = this.zoneFor(drag, info, touched)?.id ?? null;
    this.config.emit({ type: 'drag-move', itemId: drag.itemId, position, zoneId });
  }

  private onUp(info: PointerEventInfo): void {
    const state = this.state;
    this.state = { kind: 'idle' };
    if (state.kind === 'pressed') {
      this.config.onTap(state);
    } else if (state.kind === 'dragging') {
      const touched = this.touched(info, true);
      const zone = this.zoneFor(state, info, touched);
      this.config.emit({
        type: 'drop',
        itemId: state.itemId,
        zoneId: zone?.id ?? null,
        position: touched.ground,
        source: 'drag',
        slipped: state.slipping,
      });
      // The item went nowhere: the child tapped it and the finger slipped.
      if (!zone && state.slipping) this.config.onTap(state);
    }
  }

  private onCancel(): void {
    const state = this.state;
    this.state = { kind: 'idle' };
    if (state.kind === 'dragging') this.config.emit({ type: 'cancel', itemId: state.itemId });
  }

  /** Abort a press/drag as if the pointer was cancelled (a pinch took over). */
  cancel(): void {
    this.onCancel();
  }

  reset(): void {
    this.state = { kind: 'idle' };
  }
}
