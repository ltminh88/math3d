// Test-only: as much of a page as a question, its card and a dialog ask for. Elements have real
// parents and children, so a test can say where a button stands and what the page's HTML is.
// Imported only by *.test.ts.
import { vi } from 'vitest';

type Listener = (event: { target: SmallElement; detail: number }) => void;

class SmallText {
  parentElement: SmallElement | null = null;
  constructor(readonly textContent: string) {}
  get outerHTML(): string {
    return this.textContent;
  }
  remove(): void {
    this.parentElement?.drop(this);
  }
}

type SmallNode = SmallText | SmallElement;

const VOID = new Set(['br', 'img', 'input']);
const TOKEN = /<(\/?)([a-z][a-z0-9]*)([^<>]*?)(\/?)>|([^<]+)/gi;
const ATTRIBUTE = /([a-z-]+)(?:="([^"]*)")?/gi;

const PART = /^[a-z][a-z0-9]*|[.#][\w-]+|\[[\w-]+(?:="[^"]*")?\]/gi;
const PLAIN_SELECTOR = new RegExp(`^(?:${PART.source.replace('^', '')})+$`, 'i');

function hasPart(element: SmallElement, part: string): boolean {
  if (part[0] === '.') return element.classList.contains(part.slice(1));
  if (part[0] === '#') return element.id === part.slice(1);
  if (part[0] !== '[') return element.tagName === part;
  const [name = '', value] = part.slice(1, -1).split('=');
  return value === undefined
    ? element.hasAttribute(name)
    : element.getAttribute(name) === value.slice(1, -1);
}

/** Reads "p", ".a.b", "button.a", "#id", '[role="status"]', one inside another, and lists of these. */
function matches(element: SmallElement, selector: string): boolean {
  return selector.split(',').some((one) => {
    const around = one.trim().split(/\s+/);
    const own = around.pop() ?? '';
    if (!PLAIN_SELECTOR.test(own)) throw new Error(`the small page cannot read "${selector}"`);
    return (
      (own.match(PART) ?? []).every((part) => hasPart(element, part)) &&
      (around.length === 0 || !!element.parentElement?.closest(around.join(' ')))
    );
  });
}

export class SmallElement {
  parentElement: SmallElement | null = null;
  childNodes: SmallNode[] = [];
  type = '';
  value: unknown = 0;
  onclick: (() => void) | null = null;
  private readonly attributes = new Map<string, string>();
  private readonly listeners = new Map<string, Set<Listener>>();
  readonly style: Record<string, unknown> = {
    setProperty: (name: string, value: string) => {
      this.setAttribute('style', `${this.getAttribute('style') ?? ''}${name}: ${value};`);
    },
  };
  readonly dataset = new Proxy({} as Record<string, string>, {
    get: (_t, name) => this.getAttribute(`data-${kebab(String(name))}`) ?? undefined,
    set: (_t, name, value) => {
      this.setAttribute(`data-${kebab(String(name))}`, String(value));
      return true;
    },
  });
  readonly classList = {
    contains: (name: string) => this.classes.includes(name),
    add: (...names: string[]) => {
      this.className = [...new Set([...this.classes, ...names])].join(' ');
    },
    remove: (...names: string[]) => {
      this.className = this.classes.filter((c) => !names.includes(c)).join(' ');
    },
    toggle: (name: string, on = !this.classes.includes(name)) => {
      this.classList[on ? 'add' : 'remove'](name);
      return on;
    },
  };

  constructor(readonly tagName: string) {}

  private get classes(): string[] {
    return this.className.split(' ').filter(Boolean);
  }
  get className(): string {
    return this.getAttribute('class') ?? '';
  }
  set className(names: string) {
    this.setAttribute('class', names);
  }
  get id(): string {
    return this.getAttribute('id') ?? '';
  }
  get hidden(): boolean {
    return this.hasAttribute('hidden');
  }
  set hidden(on: boolean) {
    this.toggleAttribute('hidden', on);
  }
  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }
  set disabled(on: boolean) {
    this.toggleAttribute('disabled', on);
  }
  setAttribute = (name: string, value: string): void => void this.attributes.set(name, value);
  getAttribute = (name: string): string | null => this.attributes.get(name) ?? null;
  hasAttribute = (name: string): boolean => this.attributes.has(name);
  removeAttribute = (name: string): void => void this.attributes.delete(name);
  toggleAttribute = (name: string, on: boolean): void =>
    on ? this.setAttribute(name, '') : this.removeAttribute(name);

  get children(): SmallElement[] {
    return this.childNodes.filter((node) => node instanceof SmallElement);
  }
  get firstChild(): SmallNode | null {
    return this.childNodes[0] ?? null;
  }
  get lastElementChild(): SmallElement | null {
    return this.children.at(-1) ?? null;
  }
  get ownerDocument(): Document {
    return document;
  }
  get isConnected(): boolean {
    return this.tagName === 'body' || (this.parentElement?.isConnected ?? false);
  }
  get textContent(): string {
    return this.childNodes.map((node) => node.textContent).join('');
  }
  set textContent(text: string) {
    this.replaceChildren(...(text ? [text] : []));
  }
  drop(node: SmallNode): void {
    this.childNodes = this.childNodes.filter((child) => child !== node);
    node.parentElement = null;
  }
  private take(nodes: readonly (SmallNode | string)[]): SmallNode[] {
    return nodes.map((given) => {
      const node = typeof given === 'string' ? new SmallText(given) : given;
      node.remove();
      node.parentElement = this;
      return node;
    });
  }
  append(...nodes: (SmallNode | string)[]): void {
    this.childNodes = [...this.childNodes, ...this.take(nodes)];
  }
  prepend(...nodes: (SmallNode | string)[]): void {
    this.childNodes = [...this.take(nodes), ...this.childNodes];
  }
  appendChild(node: SmallNode): SmallNode {
    this.append(node);
    return node;
  }
  replaceChildren(...nodes: (SmallNode | string)[]): void {
    for (const child of [...this.childNodes]) this.drop(child);
    this.append(...nodes);
  }
  remove(): void {
    this.parentElement?.drop(this);
  }
  contains(node: SmallNode | null): boolean {
    return node !== null && (node === this || this.contains(node.parentElement));
  }
  private get inside(): SmallElement[] {
    return this.children.flatMap((child) => [child, ...child.inside]);
  }
  querySelectorAll(selector: string): SmallElement[] {
    return this.inside.filter((element) => matches(element, selector));
  }
  querySelector(selector: string): SmallElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
  closest(selector: string): SmallElement | null {
    return matches(this, selector) ? this : (this.parentElement?.closest(selector) ?? null);
  }
  addEventListener(type: string, listener: Listener): void {
    this.listeners.set(type, (this.listeners.get(type) ?? new Set()).add(listener));
  }
  removeEventListener(type: string, listener: Listener): void {
    this.listeners.get(type)?.delete(listener);
  }
  click(): void {
    if (this.disabled) return;
    this.onclick?.();
    const event = { target: this as SmallElement, detail: 0 };
    for (let at: SmallElement | null = this; at; at = at.parentElement)
      for (const listener of [...(at.listeners.get('click') ?? [])]) listener(event);
  }
  focus(): void {}
  scrollIntoView(): void {}
  getBoundingClientRect() {
    return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
  }
  set innerHTML(html: string) {
    this.replaceChildren();
    let open: SmallElement = this;
    for (const [, close, tag = '', given = '', selfClosing, text] of html.matchAll(TOKEN)) {
      if (text !== undefined) open.append(text);
      else if (close) open = open.parentElement ?? this;
      else {
        const element = new SmallElement(tag);
        for (const [, name = '', value = ''] of given.matchAll(ATTRIBUTE))
          element.setAttribute(name, value);
        open.append(element);
        if (!selfClosing && !VOID.has(tag)) open = element;
      }
    }
  }
  get outerHTML(): string {
    const given = [...this.attributes].map(([name, value]) => ` ${name}="${value}"`).join('');
    return `<${this.tagName}${given}>${this.childNodes.map((n) => n.outerHTML).join('')}</${this.tagName}>`;
  }
}

const kebab = (name: string): string => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Puts such a page in place of the browser's; `vi.unstubAllGlobals()` takes it away again. */
export function openSmallPage() {
  const body = new SmallElement('body');
  const listeners = new Map<string, Set<() => void>>();
  const page = {
    body,
    hidden: false,
    activeElement: null,
    defaultView: null,
    createElement: (tag: string) => new SmallElement(tag),
    createElementNS: (_ns: string, tag: string) => new SmallElement(tag),
    createTextNode: (text: string) => new SmallText(text),
    getElementById: (id: string) => body.querySelector(`#${id}`),
    querySelector: (selector: string) => body.querySelector(selector),
    querySelectorAll: (selector: string) => body.querySelectorAll(selector),
    addEventListener: (type: string, listener: () => void) =>
      void listeners.set(type, (listeners.get(type) ?? new Set()).add(listener)),
    removeEventListener: (type: string, listener: () => void) =>
      void listeners.get(type)?.delete(listener),
    /** The child goes to another tab, or comes back. */
    hide: (hidden = true) => {
      page.hidden = hidden;
      for (const listener of listeners.get('visibilitychange') ?? []) listener();
    },
  };
  vi.stubGlobal('document', page);
  vi.stubGlobal('window', { document: page });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('getComputedStyle', () => ({ overflowY: 'visible' }));
  return page;
}
