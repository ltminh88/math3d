// The drawing of a ruler itself: its board, its ticks and a number at every centimetre, with the
// unit at the right. The workshop board (workshop-ruler-view.ts) and the grade-1 measuring
// picture both draw it, at their own size and in their own classes; the geometry is one place.
import { label, svgEl } from './workshop-shape-svg';

export interface RulerDrawing {
  readonly maxCm: number;
  /** Where the 0 mark stands, and the top of the board, in picture units. */
  readonly zeroX: number;
  readonly top: number;
  /** Picture units a millimetre. */
  readonly mmPx: number;
  readonly boardX: number;
  readonly boardWidth: number;
  readonly boardHeight: number;
  /** Whole centimetres only: no millimetre ticks between them. */
  readonly cmOnly: boolean;
  /** How long a centimetre tick is drawn. */
  readonly cmTick: number;
  readonly numberY: number;
  /** Squeeze two-digit numbers to this many picture units, so neighbours never touch. */
  readonly numberWidth?: number;
  readonly unitX: number;
  /** The unit stands on the line of the numbers unless it is given a height of its own. */
  readonly unitY?: number;
  readonly classes: {
    readonly board: string;
    readonly ticks: string;
    readonly number: string;
    readonly unit: string;
  };
}

/** The board, the ticks in one path, the centimetre numbers and the unit, in drawing order. */
export function drawRulerBoard(ruler: RulerDrawing): SVGElement[] {
  const { maxCm, zeroX, top, mmPx, cmOnly, cmTick, classes } = ruler;
  const x = (mm: number): number => zeroX + mm * mmPx;
  const parts: SVGElement[] = [
    svgEl('rect', {
      x: ruler.boardX,
      y: top,
      width: ruler.boardWidth,
      height: ruler.boardHeight,
      rx: 6,
      class: classes.board,
    }),
  ];
  let d = '';
  for (let mm = 0; mm <= maxCm * 10; mm++) {
    const cm = mm % 10 === 0;
    if (!cm && cmOnly) continue;
    const len = cm ? cmTick : mm % 5 === 0 ? 14 : 9;
    d += `M${x(mm)},${top}v${len}`;
  }
  parts.push(svgEl('path', { d, class: classes.ticks }));
  for (let cm = 0; cm <= maxCm; cm++) {
    const number = label([x(cm * 10), ruler.numberY], String(cm), classes.number);
    if (ruler.numberWidth && cm >= 10) {
      number.setAttribute('textLength', String(ruler.numberWidth));
      number.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
    parts.push(number);
  }
  parts.push(label([ruler.unitX, ruler.unitY ?? ruler.numberY], 'cm', classes.unit));
  return parts;
}
