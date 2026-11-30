// The Look HUD inside the level overlay: VLM's speech card and the Look panel
// (stage title + the run's own DOM, mounted by `startEnglishRun`). The panel stays
// mounted for the whole run — the run's widgets live inside it, and the done card
// replaces them when the run resolves — so the panel is always there to be seen.
// Recovered classes: glass, question-intro.
import { tc } from '../../i18n/common-strings';
import type { LookStrings } from './look-strings';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export class LookPanel {
  readonly guide = el('div', 'look-guide glass');
  readonly panel = el('section', 'look-panel glass');
  readonly title = el('p', 'question-intro look-stage');
  /** Where `startEnglishRun` mounts the run's DOM (and the done card afterwards). */
  readonly runRoot = el('div', 'look-run');
  private readonly guideText = el('p');

  constructor(
    root: HTMLElement,
    private readonly cs: LookStrings,
  ) {
    const name = el('strong', 'look-guide__name', tc('guideName'));
    this.guide.append(el('span', 'look-guide__dot', '✦'), name, this.guideText);
    this.title.id = 'look-stage';
    this.panel.setAttribute('aria-labelledby', this.title.id);
    this.panel.append(this.title, this.runRoot);
    root.append(this.guide, this.panel);
  }

  /** Shows the stage line for a run ("Chặng 2/{total} · U1–2"). */
  showStage(stage: number, block: string, total: number): void {
    this.title.textContent = this.cs('stageName', { n: stage, total, block });
  }

  say(text: string): void {
    this.guideText.textContent = text;
  }

  hide(): void {
    this.panel.hidden = true;
  }

  destroy(): void {
    this.guide.remove();
    this.panel.remove();
  }
}
