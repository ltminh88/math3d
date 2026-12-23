// What is drawn under a finger in the street. The houses stand up from the ground, and their
// numbers and the sums of the parcels hang in the air, so on the glass all of them are far from
// the ground they belong to. Children tap what they see.
import { Box3, BoxGeometry, type Camera, Mesh } from 'three';
import type { PictureFinder } from '../../core/input/drag-controller';
import { RaycastPicker } from '../../core/input/raycast-picker';
import { HOUSE_X } from './city-layout';
import { houseZoneId } from './city-street-view';

/** An invisible box around every house, cut out of the row: all of them are baked into one mesh. */
function houseBoxes(row: Mesh): RaycastPicker {
  const { min, max } = new Box3().setFromObject(row);
  const picker = new RaycastPicker();
  picker.set(
    HOUSE_X.map((x, house) => {
      const left = min.x + x - Math.min(...HOUSE_X);
      const right = max.x + x - Math.max(...HOUSE_X);
      const box = new Mesh(new BoxGeometry(right - left, max.y - min.y, max.z - min.z));
      box.position.set((left + right) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2);
      box.updateMatrixWorld();
      return { id: houseZoneId(house), object: box };
    }),
  );
  return picker;
}

/** `labels` holds the boards with the numbers and sums, `houses` is hidden in a windows round. */
export function cityPictureFinder(
  labels: HTMLElement,
  houses: Mesh,
  camera: Camera,
): PictureFinder {
  const boxes = houseBoxes(houses);
  return ({ clientX: x, clientY: y, ndc }, dragging) => {
    if (!houses.visible) return null;
    // A later board covers an earlier one. A parcel in the hand is meant for a house, whatever
    // sum hangs in front of it.
    const board = ([...labels.children] as HTMLElement[]).reverse().find((label) => {
      const { left, right, top, bottom } = label.getBoundingClientRect();
      const under = x >= left && x <= right && y >= top && y <= bottom;
      return under && !(dragging && label.dataset.id?.startsWith('parcel:'));
    });
    return board?.dataset.id ?? boxes.pick(ndc, camera);
  };
}
