// What a finger, a mouse or the keys do to the fruit on the table: pick one, carry it, put it down
// at a friend, in a basket or back on the pile.
import type { InteractionEvent } from '../../core/input/interaction-types';
import type { ForestRoundController } from './forest-round-controller';
import type { ForestTableView } from './forest-table-view';
import { fruitIndexOf } from './fruit-pile';

export function moveFruitByHand(
  event: InteractionEvent,
  table: ForestTableView,
  round: ForestRoundController,
): void {
  const { props } = table;
  if (event.type === 'tap-select') {
    props.setSelected(event.itemId === null ? null : fruitIndexOf(event.itemId));
  } else if (event.type === 'focus') {
    if (event.kind === 'item' && event.id) {
      const p = props.position(fruitIndexOf(event.id));
      props.focus(p ? { x: p.x, z: p.z } : null, 0.6);
    } else if (event.kind === 'zone' && event.id) {
      props.focus(table.zoneCenter(event.id, round.sharing), event.id === 'pile' ? 2.4 : 2);
    } else props.focus(null);
  } else if (event.type === 'drag-move') {
    props.dragTo(fruitIndexOf(event.itemId), event.position);
  } else if (event.type === 'drop' || event.type === 'cancel') {
    props.focus(null);
    props.setSelected(null);
    round.move(fruitIndexOf(event.itemId), event.type === 'drop' ? event.zoneId : null);
  }
}
