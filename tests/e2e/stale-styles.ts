// Finds style rules a browser missed. Safari's engine does not look at some rules again when
// the element they ask about changes, so a screen keeps the layout of an earlier moment. Making
// the browser work the page out from scratch and comparing the two shows such a rule, whatever
// it asks about, without knowing how the screen should look. Looked at: what places and sizes
// the parts of a panel.
import type { Page } from '@playwright/test';

/** Elements under `selector` whose style is not what the page says now, one line each. */
export async function staleStyles(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((root) => {
    const top = document.querySelector<HTMLElement>(root);
    if (!top) throw new Error(`${root} missing`);
    const looked = [
      'display',
      'position',
      'fontSize',
      'lineHeight',
      'rowGap',
      'columnGap',
      'paddingTop',
      'paddingLeft',
      'marginTop',
      'marginBottom',
      'maxHeight',
      'minHeight',
      'maxWidth',
      'minWidth',
      'gridTemplateColumns',
      'gridTemplateRows',
      'gridColumnStart',
      'gridRowStart',
      'flexDirection',
      'flexGrow',
      'overflowY',
      'visibility',
    ] as const;
    const elements = [top, ...top.querySelectorAll<HTMLElement>('*')].filter(
      (el) => !(el instanceof SVGElement) || el.tagName === 'svg',
    );
    const read = () =>
      elements.map((el) => {
        const style = getComputedStyle(el);
        return looked.map((name) => style[name]);
      });
    const kept = read();
    const shown = top.style.display;
    top.style.display = 'none';
    void document.body.offsetHeight;
    top.style.display = shown;
    void document.body.offsetHeight;
    const fresh = read();
    return elements.flatMap((el, i) => {
      const changed = looked.flatMap((name, k) =>
        kept[i]?.[k] === fresh[i]?.[k] ? [] : [`${name} ${kept[i]?.[k]}, not ${fresh[i]?.[k]}`],
      );
      const name = `${el.tagName.toLowerCase()}#${el.id}.${el.classList.value}`;
      return changed.length ? [`${name}: ${changed.slice(0, 3).join('; ')}`] : [];
    });
  }, selector);
}
