import type { Camera } from 'three';
import { type DropZone, findSnapZone } from './drop-zone';
import type { GroundPoint, InteractionEvent } from './interaction-types';
import type { PointerEventInfo } from './pointer-input';
import { projectToGround, type RaycastPicker } from './raycast-picker';

/**
 * A child's finger often slips on the glass before it lifts: up to this far (CSS px) it still
 * meant a tap. The match-pairs game allows the same.
 */
const SLIPPED_TAP_MAX_PX = 32;

export interface DragConfig {
  camera: Camera;
  picker: RaycastPicker;
  getZones: () => readonly DropZone[];
  getPlaneY: () => number;
  getSnapRadius: () => number;
  canDrag: (itemId: string) => boolean;
  emit: (event: InteractionEvent) => void;
  /** A tap, slipped or not: itemId is the pressed pickable (if any), ground where it went down. */
  onTap: (tap: { itemId: string | null; ground: GroundPoint | null }) => void;
  /** Pointer travel (CSS px) that turns a press on an item into a drag. */
  slopPx?: number;
}

/** Where the finger went down: on the glass (CSS px) and on the ground. */
interface Press {
  x: number;
  y: number;
  ground: GroundPoint | null;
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

  private ground(info: PointerEventInfo): GroundPoint | null {
    return projectToGround(info.ndc, this.config.camera, this.config.getPlaneY());
  }

  private onDown(info: PointerEventInfo): void {
    const hit = this.config.picker.pick(info.ndc, this.config.camera);
    const itemId = hit !== null && this.config.canDrag(hit) ? hit : null;
    const ground = this.ground(info);
    this.state = { kind: 'pressed', itemId, x: info.clientX, y: info.clientY, ground };
  }

  private onMove(info: PointerEventInfo): void {
    const state = this.state;
    if (state.kind === 'idle') return;
    const { itemId } = state;
    const travel = Math.hypot(info.clientX - state.x, info.clientY - state.y);
    const slipping = travel <= SLIPPED_TAP_MAX_PX;
    if (itemId === null) {
      // Nothing to drag here, so a short way is only a finger that slipped.
      if (!slipping) this.state = { kind: 'idle' };
      return;
    }
    if (state.kind === 'pressed') {
      if (travel < (this.config.slopPx ?? 10)) return;
      this.state = { ...state, kind: 'dragging', itemId, slipping };
      this.config.emit({ type: 'pick', itemId, source: 'drag' });
    } else if (!slipping) {
      state.slipping = false;
    }
    this.emitMove(itemId, info);
  }

  private emitMove(itemId: string, info: PointerEventInfo): void {
    const position = this.ground(info);
    if (!position) return;
    const zone = findSnapZone(
      this.config.getZones(),
      position,
      itemId,
      this.config.getSnapRadius(),
    );
    this.config.emit({ type: 'drag-move', itemId, position, zoneId: zone?.id ?? null });
  }

  private onUp(info: PointerEventInfo): void {
    const state = this.state;
    this.state = { kind: 'idle' };
    if (state.kind === 'pressed') {
      this.config.onTap({ itemId: state.itemId, ground: state.ground });
    } else if (state.kind === 'dragging') {
      const position = this.ground(info);
      const zone = position
        ? findSnapZone(this.config.getZones(), position, state.itemId, this.config.getSnapRadius())
        : null;
      this.config.emit({
        type: 'drop',
        itemId: state.itemId,
        zoneId: zone?.id ?? null,
        position,
        source: 'drag',
        slipped: state.slipping,
      });
      // The item went nowhere: the child tapped it and the finger slipped.
      if (!zone && state.slipping)
        this.config.onTap({ itemId: state.itemId, ground: state.ground });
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
