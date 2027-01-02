// The island HUD inside the level overlay: VLM's speech card and the island panel
// (stage title + the run's own DOM, mounted by `startEnglishRun`). The panel stays
// mounted for the whole run — the run's widgets live inside it, and the done card
// replaces them when the run resolves — so the panel is always there to be seen.
// Recovered classes: glass, question-intro.
import { englishStageDisplayName } from '../../english/english-stage-display-name';
import type { EnglishItemKind } from '../../english/english-types';
import { tc } from '../../i18n/common-strings';
import { getLanguage } from '../../i18n/i18n';
import { bandMediaQuery } from '../shared/english-level-framing';
import { ISLAND_BAND_MIN_HEIGHT } from './island-band';
import type { IslandStrings } from './island-strings';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/**
 * Kinds whose measured content height on a phone (asking / answered, frame
 * 575 px under the island band) does not fit the band in both states:
 * trace-letter 604/604, same-initial-sound 510/660. Every other CEC kind
 * measured within the frame in both states, so those rounds keep the band
 * and the child stays in sight; a tall round's panel covers the islet and
 * she walks the leg behind it, seen again next round. The overflow guard
 * below still promotes any unexpected taller sample rather than scroll.
 */
const TALL_KINDS: ReadonlySet<EnglishItemKind> = new Set(['trace-letter', 'same-initial-sound']);

export class IslandPanel {
  readonly guide = el('button', 'island-guide glass');
  readonly panel = el('section', 'island-panel glass');
  readonly title = el('p', 'question-intro island-stage');
  /** Where `startEnglishRun` mounts the run's DOM (and the done card afterwards). */
  readonly runRoot = el('div', 'island-run');
  /** Called when the panel's own height changes outside a round change. */
  layoutChanged: (() => void) | null = null;
  private readonly guideText = el('span', 'island-guide__text');
  private expanded = true;
  private readonly observer: MutationObserver;
  private readonly resizer: ResizeObserver | null;

  constructor(
    root: HTMLElement,
    private readonly cs: IslandStrings,
  ) {
    const name = el('strong', 'island-guide__name', tc('guideName'));
    this.guide.type = 'button';
    this.guide.append(el('span', 'island-guide__dot', '✦'), name, this.guideText);
    this.guide.addEventListener('click', () => this.setExpanded(!this.expanded));
    this.setExpanded(true);
    this.title.id = 'island-stage';
    this.panel.setAttribute('aria-labelledby', this.title.id);
    this.panel.append(this.title, this.runRoot);
    root.append(this.guide, this.panel);
    // No-scroll guard: if a round's content ever outgrows the band frame
    // (a taller sample than the measured ones), the panel takes the full
    // height for that round instead of scrolling inside itself.
    this.observer = new MutationObserver(() => this.guardOverflow());
    this.observer.observe(this.runRoot, { childList: true, subtree: true, characterData: true });
    this.resizer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.guardOverflow());
    this.resizer?.observe(this.panel);
  }

  /** Shows the stage line for a run ("Chặng 3/{total} · Chữ I–L"). */
  showStage(stage: number, block: string, total: number): void {
    this.title.textContent = this.cs('stageName', {
      n: stage,
      total,
      block: englishStageDisplayName(block, getLanguage()),
    });
  }

  say(text: string): void {
    this.guideText.textContent = text;
  }

  /**
   * A new round is showing. The speech card folds into its chip from the
   * second question on (the intro has been read; the card would cover the
   * child's head at the back stops) — reopening it lasts one round. A tall
   * kind's panel covers the islet for that round only.
   */
  onRound(round: number, kind: EnglishItemKind): void {
    if (round > 0) this.setExpanded(false);
    this.panel.classList.toggle('island-panel--tall', TALL_KINDS.has(kind));
  }

  private setExpanded(expanded: boolean): void {
    this.expanded = expanded;
    this.guide.classList.toggle('island-guide--chip', !expanded);
    this.guide.setAttribute('aria-expanded', String(expanded));
    // Open, the card's own words are its accessible name; folded, the
    // chip would only read "VLM", so it names the action instead.
    if (expanded) this.guide.removeAttribute('aria-label');
    else this.guide.setAttribute('aria-label', this.cs('guideShow'));
  }

  private guardOverflow(): void {
    if (this.panel.classList.contains('island-panel--tall')) return;
    if (!this.panel.classList.contains('english-panel--asking')) return;
    if (!window.matchMedia(bandMediaQuery(ISLAND_BAND_MIN_HEIGHT)).matches) return;
    const run = this.runRoot.querySelector('.english-run');
    if (run && run.scrollHeight > run.clientHeight + 1) {
      this.panel.classList.add('island-panel--tall');
      this.layoutChanged?.();
    }
  }

  hide(): void {
    this.panel.hidden = true;
  }

  destroy(): void {
    this.observer.disconnect();
    this.resizer?.disconnect();
    this.guide.remove();
    this.panel.remove();
  }
}
