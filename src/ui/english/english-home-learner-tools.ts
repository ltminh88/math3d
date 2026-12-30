// What the English home adds for a child without math, who never reaches the world: a gentle
// line saying the rest opens later, and the shop and daily practice the world's HUD would hold.
import { openShop } from '../../shop/shop-panel';
import { tshop } from '../../shop/shop-strings';
import { openDailyPractice } from '../daily-practice';
import { td } from '../daily-practice-strings';
import { th } from './english-home-strings';
import { threeSubjects, twoSubjects } from './home-subject-tabs';

function toolButton(id: string, label: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = id;
  button.className = 'secondary english-home-tool';
  button.textContent = label;
  button.onclick = onClick;
  return button;
}

/** Fills `host` for a child without math; empties it otherwise. */
export function renderEnglishHomeLearnerTools(host: HTMLElement, mathAllowed: boolean): void {
  if (mathAllowed) {
    host.replaceChildren();
    host.hidden = true;
    return;
  }
  const note = document.createElement('p');
  note.className = 'english-home-locked-note';
  note.textContent = th(
    threeSubjects() ? 'threeSubjectsNote' : twoSubjects() ? 'twoSubjectsNote' : 'englishOnlyNote',
  );
  const row = document.createElement('div');
  row.className = 'english-home-tools';
  row.append(
    toolButton('english-home-daily', td('button'), openDailyPractice),
    toolButton('english-home-shop', tshop('hudButton'), openShop),
  );
  host.replaceChildren(note, row);
  host.hidden = false;
}
