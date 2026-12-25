// "Ai đang chơi?": shown every time the game opens (before <html data-boot> turns "ready") and
// from settings ("Đổi người chơi"). One big card per child, the last child highlighted. Choosing
// the other child commits pending answers to the current one, switches the store's active
// profile, then re-renders the world, HUD and sticker tracking for the chosen child. Names come
// from IndexedDB and are set as text, never as markup; a closed picker keeps no card (and no
// name) in the page. While it is open the game behind it is inert, except the shared <dialog>
// and the toast, so the settings dialog can still open over it.
import '../styles/profile-picker.css';
import { learnerOf, type Profile } from '../store/save-schema';
import { activeLearner } from './active-learner';
import { byId } from './icons';
import { restDoubleTaps } from './kit/next-step-rests';
import { landAfterPick } from './learner-landing';
import { tp } from './profile-picker-strings';
import { connectedStore, switchPlayer } from './progress-sync';
import { renderProgress } from './render-progress';
import { savedRunsNote } from './runs-left-behind';
import { restartStickerEarning } from './sticker-book';
import { showToast } from './toast-and-persist';

const PICKER_ID = 'profile-picker';
let choosing = false;

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text = '',
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function pickerRoot(): HTMLElement {
  const existing = document.getElementById(PICKER_ID);
  if (existing) return existing;
  const root = element('section', 'profile-picker');
  root.id = PICKER_ID;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'profile-picker-title');
  // Behind the cards stands the menu, or the stages of a child who only learns English.
  restDoubleTaps(root);
  byId('app').append(root);
  return root;
}

const STAYS_LIVE = new Set(['dialog', 'toast']);

function setGameInert(inert: boolean): void {
  const shell = document.querySelector('#app > .game-shell');
  for (const child of shell?.children ?? []) {
    if (!STAYS_LIVE.has(child.id)) (child as HTMLElement).inert = inert;
  }
}

export function closeProfilePicker(): void {
  const root = document.getElementById(PICKER_ID);
  if (!root) return;
  root.replaceChildren();
  root.hidden = true;
  setGameInert(false);
}

async function choose(profileId: string, activeId: string): Promise<void> {
  if (choosing) return;
  choosing = true;
  const before = activeLearner();
  try {
    if (profileId !== activeId) {
      if (!(await switchPlayer(profileId))) {
        showToast(tp('switchFailed'));
        return;
      }
      restartStickerEarning();
      renderProgress();
    }
    closeProfilePicker();
    await landAfterPick(before);
    const saved = savedRunsNote(profileId);
    if (saved) showToast(saved);
  } finally {
    choosing = false;
  }
}

function profileCard(profile: Profile, activeId: string): HTMLButtonElement {
  const last = profile.id === activeId;
  const card = element('button', last ? 'profile-card selected' : 'profile-card');
  card.type = 'button';
  const learner = learnerOf(profile);
  card.dataset.profileId = profile.id;
  card.dataset.learner = learner;
  if (last) card.setAttribute('aria-current', 'true');
  // The card shows who the child is (the learner), not the in-game character they picked.
  const face = element('span', 'profile-face', learner === 'grade1' ? '👧' : '👦');
  face.setAttribute('aria-hidden', 'true');
  card.append(
    face,
    element('strong', 'profile-name', profile.nickname),
    element('small', 'profile-grade', tp(learner)),
  );
  if (last) card.append(element('span', 'profile-last', tp('lastPlayer')));
  card.onclick = () => void choose(profile.id, activeId);
  return card;
}

/** Shows the picker; a no-op without a connected store holding both child profiles. */
export async function openProfilePicker(): Promise<void> {
  const store = connectedStore();
  if (!store) return;
  const profiles = await store.listProfiles();
  if (profiles.length < 2) return;
  const activeId = store.getSnapshot().profile.id;
  const title = element('h2', 'profile-picker-title', tp('title'));
  title.id = 'profile-picker-title';
  const cards = element('div', 'profile-cards');
  cards.append(...profiles.map((p) => profileCard(p, activeId)));
  const panel = element('div', 'profile-picker-panel');
  panel.append(title, element('p', 'profile-picker-intro', tp('intro')), cards);
  const root = pickerRoot();
  root.replaceChildren(panel);
  root.hidden = false;
  setGameInert(true);
  root.querySelector<HTMLElement>('.profile-card.selected')?.focus({ preventScroll: true });
}
