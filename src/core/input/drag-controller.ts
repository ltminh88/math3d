import type { Camera } from 'three';
import { type DropZone, findTouchedZone } from './drop-zone';
import type { InteractionEvent, Touched } from './interaction-types';
import type { PointerEventInfo } from './pointer-input';
import { projectToGround, type RaycastPicker } from './raycast-picker';

/**
 * A child's finger often slips on the glass before it lifts: up to this far (CSS px) it still
 * meant a tap. The match-pairs game allows the same.
 */
const SLIPPED_TAP_MAX_PX = 32;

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

/** Where on the glass (CSS px) the finger went down, and on what. */
interface Press {
  x: number;
  y: number;
  touched: Touched;
}

type State =
  | { kind: 'idle' }
  | ({ kind: 'pressed'; itemId: string | null } & Press)
  /** `slipping`: the finger has never been farther from its press than a slipped tap goes. */
  | ({ kind: 'dragging'; itemId: string; slipping: boolean } & Press);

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

  /** The zone that gets the item if the finger lets go of it on `touched`. */
  private zoneFor(itemId: string, slipping: boolean, touched: Touched): DropZone | null {
    const { getZones, getSnapRadius } = this.config;
    const zone = findTouchedZone(getZones(), touched, itemId, getSnapRadius());
    return slipping && zone?.ignoresSlips ? null : zone;
  }

  private onDown(info: PointerEventInfo): void {
    const { camera, canDrag, picker } = this.config;
    const touched = this.touched(info, false);
    // What hangs in front of the items is touched before them.
    const hits = [touched.picture, picker.pick(info.ndc, camera)];
    const itemId = hits.find((id) => id !== null && canDrag(id)) ?? null;
    this.state = { kind: 'pressed', itemId, x: info.clientX, y: info.clientY, touched };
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
    if (state.kind === 'pressed') {
      if (travel < (this.config.slopPx ?? 10)) return;
      this.state = { ...state, kind: 'dragging', itemId, slipping };
      this.config.emit({ type: 'pick', itemId, source: 'drag' });
    } else {
      state.slipping = slipping;
    }
    this.emitMove(itemId, slipping, info);
  }

  private emitMove(itemId: string, slipping: boolean, info: PointerEventInfo): void {
    const touched = this.touched(info, true);
    const position = touched.ground;
    if (!position) return;
    const zoneId = this.zoneFor(itemId, slipping, touched)?.id ?? null;
    this.config.emit({ type: 'drag-move', itemId, position, zoneId });
  }

  private onUp(info: PointerEventInfo): void {
    const state = this.state;
    this.state = { kind: 'idle' };
    if (state.kind === 'pressed') {
      this.config.onTap(state);
    } else if (state.kind === 'dragging') {
      const touched = this.touched(info, true);
      const zone = this.zoneFor(state.itemId, state.slipping, touched);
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
