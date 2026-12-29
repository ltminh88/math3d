// The floating label over the west-bank signpost, created on first use after the bridge
// label: the recovered shell template stays verbatim. Locked look until the bridge quest.
import { Vector3 } from 'three';
import { tx } from '../config/expansion-region-strings';
import { EXPANSION_SIGNPOSTS, LABELED_SIGNPOST_ID } from '../config/expansion-signposts';
import { gameState } from './game-state';
import { byId } from './icons';

const SIGNPOST_POSITION = EXPANSION_SIGNPOSTS.find((p) => p.id === LABELED_SIGNPOST_ID)?.position;
/** The signpost label floats over the pole cap (4.9). */
export const SIGNPOST_LABEL_AT = new Vector3(SIGNPOST_POSITION?.[0], 5.6, SIGNPOST_POSITION?.[1]);

let signpostLabel: HTMLElement | undefined;

export function signpostLabelElement(): HTMLElement {
  if (!signpostLabel) {
    signpostLabel = document.createElement('div');
    signpostLabel.id = 'signpost-label';
    signpostLabel.className = 'world-label landmark region-label';
    signpostLabel.innerHTML = '<span class="region-icon"></span><strong></strong><small></small>';
    (signpostLabel.querySelector('strong') as HTMLElement).textContent = tx('caveName');
    (signpostLabel.querySelector('small') as HTMLElement).textContent = tx('signpostHint');
    byId('bridge-label').after(signpostLabel);
  }
  const locked = !gameState.progress.questComplete;
  if (signpostLabel.classList.contains('locked') !== locked || !signpostLabel.dataset.icon) {
    signpostLabel.classList.toggle('locked', locked);
    signpostLabel.dataset.icon = locked ? '🔒' : '🧩';
    (signpostLabel.querySelector('.region-icon') as HTMLElement).textContent =
      signpostLabel.dataset.icon;
  }
  return signpostLabel;
}
