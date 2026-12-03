// "Ai đang chơi?": shown every time the game opens (before <html data-boot> turns "ready") and
// from settings ("Đổi người chơi"). One big card per child, the last child highlighted. Choosing
// the other child commits pending answers to the current one, switches the store's active
// profile, then re-renders the world, HUD and sticker tracking for the chosen child. Names come
// from IndexedDB and are set as text, never as markup.
import '../styles/profile-picker.css';
import { learnerOf, type Profile } from '../store/save-schema';
import { byId } from './icons';
import { tp } from './profile-picker-strings';
import { connectedStore, switchPlayer } from './progress-sync';
import { renderProgress } from './render-progress';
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
  byId('app').append(root);
  return root;
}

export function closeProfilePicker(): void {
  const root = document.getElementById(PICKER_ID);
  if (root) root.hidden = true;
}

async function choose(profileId: string, activeId: string): Promise<void> {
  if (choosing) return;
  choosing = true;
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
  } finally {
    choosing = false;
  }
}

function profileCard(profile: Profile, activeId: string): HTMLButtonElement {
  const last = profile.id === activeId;
  const card = element('button', last ? 'profile-card selected' : 'profile-card');
  card.type = 'button';
  card.dataset.profileId = profile.id;
  if (last) card.setAttribute('aria-current', 'true');
  const face = element('span', 'profile-face', profile.avatarId === 'girl' ? '👧' : '👦');
  face.setAttribute('aria-hidden', 'true');
  card.append(
    face,
    element('strong', 'profile-name', profile.nickname),
    element('small', 'profile-grade', tp(learnerOf(profile))),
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
  root.querySelector<HTMLElement>('.profile-card.selected')?.focus({ preventScroll: true });
}
