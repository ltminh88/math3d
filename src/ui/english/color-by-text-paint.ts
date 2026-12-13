// The Starter colors as paint for the color-by-text board. A pack color outside the list
// shows its picture instead of a paint circle.
import { pictureEl } from './english-picture';

export const COLOR_HEX: Readonly<Record<string, string>> = {
  red: '#e23b3b',
  blue: '#2f6fd0',
  green: '#3da35d',
  yellow: '#f2c230',
  orange: '#f08a24',
  purple: '#8a5fc0',
  pink: '#f28bb4',
  black: '#2b2b2b',
  white: '#ffffff',
  brown: '#8a5a33',
};

/** A filled paint circle for a known color, else the choice's picture. */
export function paintEl(word: string, picture: string, doc: Document): HTMLElement {
  const hex = COLOR_HEX[word];
  if (!hex) return pictureEl(picture, doc);
  const paint = doc.createElement('span');
  paint.className = 'english-cbt-paint';
  paint.style.background = hex;
  paint.setAttribute('aria-hidden', 'true');
  return paint;
}
