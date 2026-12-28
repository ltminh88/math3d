// The drawn parts of the clock setter: the face with its numbers and hands, the readout of the
// time being set, and the note that asks for a first tap. The setter itself keeps the state.
import { tk } from './ui-kit-strings';

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

export interface ClockFaceParts {
  readonly face: HTMLElement;
  readonly hourHand: HTMLElement;
  readonly minuteHand: HTMLElement;
  readonly readout: HTMLElement;
  readonly note: HTMLElement;
}

export function createClockFace(fullHours: boolean, doc: Document): ClockFaceParts {
  const face = doc.createElement('div');
  face.className = 'kit-clock-setter__face';
  face.setAttribute('role', 'img');
  face.setAttribute('aria-label', tk('clockSetter'));

  for (const hour of HOURS) {
    const a = (hour * 30 * Math.PI) / 180;
    const num = doc.createElement('span');
    num.className = 'kit-clock-setter__num';
    num.style.left = `${50 + 38 * Math.sin(a)}%`;
    num.style.top = `${50 - 38 * Math.cos(a)}%`;
    num.textContent = String(hour);
    face.appendChild(num);
  }

  const makeHand = (kind: 'hour' | 'minute'): HTMLElement => {
    const hand = doc.createElement('div');
    hand.className = `kit-clock-setter__hand kit-clock-setter__hand--${kind}`;
    const line = doc.createElement('div');
    line.className = 'kit-clock-setter__hand-line';
    hand.appendChild(line);
    face.appendChild(hand);
    return hand;
  };
  const hourHand = makeHand('hour');
  const minuteHand = makeHand('minute');
  const dot = doc.createElement('div');
  dot.className = 'kit-clock-setter__dot';
  face.appendChild(dot);

  // On a full-hours clock the time is not written below the face: reading it is the task.
  const readout = doc.createElement('p');
  readout.className = `kit-clock-setter__readout${fullHours ? ' kit-sr-only' : ''}`;
  readout.setAttribute('aria-live', 'polite');

  const note = doc.createElement('p');
  note.className = 'kit-clock-setter__note';
  note.setAttribute('aria-live', 'polite');
  note.textContent = tk('clockTapFirst');
  note.hidden = true;

  return { face, hourHand, minuteHand, readout, note };
}
