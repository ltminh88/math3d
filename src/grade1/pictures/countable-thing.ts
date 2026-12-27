// One thing a child counts by touching, and the counting of a whole picture: a tap lights a thing
// up and gives it its number, a thing already counted keeps its number, and the recount button
// clears them all. The taps earn nothing: the answer is still given below the picture. Counting
// starts at the touch itself, so a finger resting on the glass never stops the other finger.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { COUNTABLE_THINGS, type CountableThingId, thingParam } from '../countable-things';
import { renderGrade1Prompt } from '../grade1-words';
import { grade1PictureWords } from './grade1-picture-strings';
import { GROUND, type Spot } from './thing-layout';
import './grade1-pictures.css';

export interface CountableThing {
  readonly element: SVGGElement;
  /** The thing leaves: a faint trace, untouched. `clearCounts` wipes every number given. */
  retire(clearCounts?: boolean): void;
  /** Rings the thing as one that is about to leave. */
  markLeaving(): void;
}

export interface Counting {
  readonly things: readonly CountableThing[];
  /** The order numbers, drawn after every thing so no thing covers a number. */
  readonly numbers: SVGGElement;
  /** The "Đếm lại" button; in its strip, or in a corner no thing stands in. Away until counted. */
  recountButton(
    width: number,
    strip: boolean,
    height?: number,
    allSpots?: readonly Spot[],
  ): SVGGElement;
  /** The shared count, so a second group can count on from the first. */
  readonly counter: Counter;
}

/** The numbers given so far, in the order the things were touched. */
export interface Counter {
  readonly order: { setNumber: (n: number | null) => void }[];
  /** Counters that share one recount button, as the two rows of a comparison do. */
  readonly linked: Counter[];
  showRecount: () => void;
}

const newCounter = (): Counter => ({ order: [], linked: [], showRecount: () => {} });

let lastTouch = 0;

function pressable(element: SVGGElement, label: string, press: () => void): void {
  element.setAttribute('role', 'button');
  element.setAttribute('tabindex', '0');
  element.setAttribute('aria-label', label);
  // The touch itself counts. The click after a touch is let pass: the recount button hides as it
  // clears the numbers, and that click would land on the thing under it and count it again. A
  // click with no touch before it is a screen reader pressing the button, and that counts.
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    lastTouch = Date.now();
    press();
  });
  // A mouse press must not leave the focus on the thing: the number keys answer the question.
  element.addEventListener('mousedown', (event) => event.preventDefault());
  element.addEventListener('click', () => {
    if (Date.now() - lastTouch > 700) press();
  });
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // The level would take the key as an answer, and the page would scroll.
    event.preventDefault();
    event.stopPropagation();
    press();
  });
}

/** Things of one kind at the given spots, counted together from one. */
export function countingThings(
  thing: CountableThingId,
  spots: readonly Spot[],
  ground: number = GROUND,
  counter: Counter = newCounter(),
): Counting {
  const params = { thing: thingParam(thing) };
  const { order } = counter;
  let recount: SVGGElement | null = null;
  const counted = (): number =>
    order.length + counter.linked.reduce((sum, other) => sum + other.order.length, 0);
  const showRecount = (): void => {
    recount?.classList.toggle('g1-recount--away', counted() === 0);
    recount?.setAttribute('aria-hidden', String(counted() === 0));
    recount?.setAttribute('tabindex', counted() === 0 ? '-1' : '0');
  };
  const renumber = (): void => {
    order.forEach((one, i) => {
      one.setNumber(i + 1);
    });
    counter.showRecount();
  };

  const numberLayer = svgEl('g', { class: 'g1-numbers' });
  const things = spots.map((spot) => {
    const element = svgEl('g', { class: `g1-thing ${spot.className ?? ''}`.trim() });

    const number = svgEl('text', {
      x: spot.x + ground / 2 - 21,
      y: spot.y + ground / 2 - 23,
      class: 'g1-thing__number',
    });
    const picture = svgEl(
      'text',
      { x: spot.x + (spot.dx ?? 0), y: spot.y + (spot.dy ?? 0), class: 'g1-thing__picture' },
      COUNTABLE_THINGS[thing].picture,
    );
    if (spot.turn)
      picture.setAttribute(
        'transform',
        `rotate(${spot.turn} ${spot.x + (spot.dx ?? 0)} ${spot.y + (spot.dy ?? 0)})`,
      );
    picture.style.fontSize = `${Math.round(ground * 0.66)}px`;
    element.append(
      svgEl('rect', {
        x: spot.x - ground / 2,
        y: spot.y - ground / 2,
        width: ground,
        height: ground,
        rx: 22,
        class: 'g1-thing__ground',
      }),
      picture,
    );
    numberLayer.append(number);
    const self = {
      setNumber: (n: number | null): void => {
        number.textContent = n === null ? '' : String(n);
        element.setAttribute('aria-pressed', String(n !== null));
      },
    };
    self.setNumber(null);
    pressable(element, renderGrade1Prompt({ key: 'oneThing', params }), () => {
      if (element.classList.contains('g1-thing--gone') || order.includes(self)) return;
      order.push(self);
      renumber();
    });
    return {
      element,
      markLeaving: () => element.classList.add('g1-thing--leaving'),
      retire: (clearCounts = false) => {
        element.classList.add('g1-thing--gone');
        element.setAttribute('aria-hidden', 'true');
        element.setAttribute('tabindex', '-1');
        if (clearCounts) {
          // A hint must not renumber what is left into the answer: counting starts again.
          for (const one of order) one.setNumber(null);
          order.length = 0;
        } else {
          const at = order.indexOf(self);
          if (at >= 0) order.splice(at, 1);
          self.setNumber(null);
          renumber();
        }
      },
    };
  });

  return {
    things,
    numbers: numberLayer,
    recountButton(width, strip, height = 0, allSpots = spots) {
      const wide = 212;
      const tall = 52;
      // Without a strip the button stands in a corner where no thing's ground lies under it,
      // so a tap meant for a thing never clears the count instead.
      const corners = [
        { x: width - wide - 8, y: height - tall - 4 },
        { x: 8, y: height - tall - 4 },
        { x: width - wide - 8, y: 4 },
        { x: 8, y: 4 },
      ];
      const clear = ({ x, y }: { x: number; y: number }): boolean =>
        allSpots.every(
          (spot) =>
            spot.x + ground / 2 <= x ||
            spot.x - ground / 2 >= x + wide ||
            spot.y + ground / 2 <= y ||
            spot.y - ground / 2 >= y + tall,
        );
      const at = strip
        ? { x: width - wide - 8, y: 22 }
        : (corners.find(clear) ?? (corners[0] as { x: number; y: number }));
      recount = svgEl('g', { class: 'g1-recount g1-recount--away' });
      recount.append(
        // In its strip the touch area is the whole strip, taller than the words it holds;
        // in a corner it is the button itself, so it reaches over no thing.
        svgEl('rect', {
          x: strip ? width - wide - 32 : at.x - 8,
          y: strip ? 0 : at.y - 8,
          width: strip ? wide + 32 : wide + 16,
          height: strip ? 96 : tall + 16,
          class: 'g1-recount__hit',
        }),
        svgEl('rect', {
          x: at.x,
          y: at.y,
          width: wide,
          height: tall,
          rx: 26,
          class: 'g1-recount__ground',
        }),
        svgEl(
          'text',
          { x: at.x + wide / 2, y: at.y + 27, class: 'g1-recount__words' },
          `↺ ${grade1PictureWords('recount')}`,
        ),
      );
      pressable(recount, grade1PictureWords('recount'), () => {
        for (const each of [counter, ...counter.linked]) {
          for (const one of each.order) one.setNumber(null);
          each.order.length = 0;
        }
        renumber();
      });
      counter.showRecount = showRecount;
      for (const other of counter.linked) other.showRecount = showRecount;
      showRecount();
      return recount;
    },
    counter,
  };
}
