// Test-only: the small page's element, with the moves that a card, its copy and its room make on a
// board with cards to put in order. Imported only by *.test.ts.
import { SmallElement } from './small-dom-for-tests';

/** How high a card is. */
export const ROW = 56;

export class BoardElement extends SmallElement {
  private swap(put: SmallElement[], around: 0 | 1): void {
    const home = this.parentElement as SmallElement;
    for (const one of put) one.remove();
    home.childNodes.splice(home.childNodes.indexOf(this), around, ...put);
    for (const one of put) one.parentElement = home;
    if (around) this.parentElement = null;
  }
  /** The finger is on it. */
  pressed = false;
  scrollTop = 0;
  /** How many are told of what happens to it, until they no longer want to be. */
  listening = 0;
  override addEventListener(
    type: string,
    listener: Parameters<SmallElement['addEventListener']>[1],
    { signal }: { signal?: AbortSignal } = {},
  ): void {
    super.addEventListener(type, listener);
    this.listening += 1;
    signal?.addEventListener('abort', () => {
      super.removeEventListener(type, listener);
      this.listening -= 1;
    });
  }
  override querySelector(selector: string): SmallElement | null {
    if (selector !== ':active') return super.querySelector(selector);
    const pressed = (el: SmallElement): boolean =>
      (el instanceof BoardElement && el.pressed) || el.children.some(pressed);
    return this.children.find(pressed) ?? null;
  }
  get childElementCount(): number {
    return this.children.length;
  }
  /** In a bank two cards lie side by side. */
  get offsetTop(): number {
    const home = this.parentElement as SmallElement | null;
    return home ? ROW * Math.floor(home.children.indexOf(this) / 2) : 0;
  }
  before(...put: SmallElement[]): void {
    this.swap(put, 0);
  }
  replaceWith(...put: SmallElement[]): void {
    this.swap(put, 1);
  }
  cloneNode(): BoardElement {
    const copy = new BoardElement(this.tagName);
    copy.textContent = this.textContent;
    return copy;
  }
}

/** What lies in a bank from left to right: a card's name, or "·" for the room of one. */
export const lyingIn = (bank: SmallElement): string =>
  bank.children.map((el) => (el.tagName === 'button' ? el.textContent : '·')).join(' ');
