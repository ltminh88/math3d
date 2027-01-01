// Welcome menu: language toggle (persists then reloads), avatar choice, start/continue and
// returning to the menu from settings.

import { getLegacyLanguage, setLegacyLanguage } from '../i18n/legacy-translator';
import type { Avatar } from '../save/save-types';
import { appSettings } from '../store/app-settings';
import { viet3Allowed } from '../viet3/viet3-access';
import { activeLearner } from './active-learner';
import { whenStoreReady } from './boot-window-action-gate';
import { closeDialog } from './dialog';
import { th } from './english/english-home-strings';
import { gameState, getWorld } from './game-state';
import { refreshHud } from './hud';
import { byId } from './icons';
import { placePlayerAtLastArea } from './last-area-game-hooks';
import {
  englishHomeOpen,
  landOnEnglishHome,
  leaveEnglishHome,
  mathAllowed,
  openEnglishHome,
  openViet3Home,
} from './learner-landing';
import { closeMap, drawMinimap } from './map-overlay';
import { saveAvatar, saveGameMeta } from './progress-sync';
import { openSaveCodeImport } from './save-code-dialog';
import { showToast } from './toast-and-persist';
import { doorWords, syncViet3Door } from './viet3-door';
import { updateCurrentArea } from './world-labels';

/** Leaves the menu: starts music, activates the world and shows the HUD. */
export function startAdventure(): void {
  if (!mathAllowed()) {
    openEnglishHome();
    return;
  }
  gameState.audio.unlock();
  gameState.audio.music(appSettings.get().music);
  gameState.progress.started = true;
  const world = getWorld();
  // Wakes a world that still sleeps after a level; the English home has done so already.
  world.resume();
  world.active = true;
  world.paused = false;
  world.setAvatar(gameState.progress.avatar);
  const openedAwayFromVillage = placePlayerAtLastArea();
  byId('welcome').hidden = true;
  byId('hud').hidden = false;
  byId('area-label').hidden = false;
  byId('world-caption').hidden = true;
  byId('menu-footer').hidden = true;
  document.body.classList.add('playing');
  void saveGameMeta({ started: true });
  appSettings.update({ playMode: 'game' });
  refreshHud();
  gameState.currentRegionId = '';
  updateCurrentArea();
  requestAnimationFrame(() => drawMinimap());
  // The greeting points at VLM in the village: not for a child who opens in another area.
  if (!openedAwayFromVillage) showToast('Chào bạn! Di chuyển đến VLM, hoặc chạm xuống đất để đi.');
}

/** Back to the welcome menu: closes dialog/map, deactivates the world, stops music. */
export function returnToMenu(): void {
  closeDialog();
  closeMap();
  if (!mathAllowed()) {
    landOnEnglishHome();
    return;
  }
  // The settings open over the English home too: it goes first and then calls for the menu itself.
  if (englishHomeOpen()) {
    void leaveEnglishHome();
    return;
  }
  const world = getWorld();
  // The welcome shows the live village: a world that still sleeps after a level is woken. The
  // English home has done so already, and has let the village move again.
  world.resume();
  world.active = false;
  world.clearInput();
  byId('welcome').hidden = false;
  byId('hud').hidden = true;
  byId('area-label').hidden = true;
  byId('world-caption').hidden = false;
  byId('menu-footer').hidden = false;
  document.body.classList.remove('playing');
  refreshModeButtons();
  refreshHud();
  gameState.audio.music(false);
}

/** Highlights the welcome button of the remembered mode; the child still taps one each time. */
export function refreshModeButtons(): void {
  const mode = appSettings.get().playMode;
  // The English button's label comes from the home strings, so it translates in en mode
  // (the legacy translator's table is golden-guarded and takes no new entries).
  byId('play-english').innerHTML = doorWords(th('title'));
  byId('play').classList.toggle('selected', mode === 'game');
  byId('play-english').classList.toggle('selected', mode === 'english');
  document.getElementById('play-viet3')?.classList.toggle('selected', mode === 'viet3');
}

export function wireMenu(): void {
  byId('language').onclick = () => {
    setLegacyLanguage(getLegacyLanguage() === 'vi' ? 'en' : 'vi');
    location.reload();
  };
  // Progress-changing clicks wait for the store boot (boot-window-action-gate.ts).
  byId('play').onclick = () => whenStoreReady('play', startAdventure);
  // English mode is its own lazy chunk (openEnglishHome): the world is never activated here.
  byId('play-english').onclick = () => whenStoreReady('play-english', openEnglishHome);
  syncViet3Door(() => whenStoreReady('play-viet3', openViet3Home), viet3Allowed(activeLearner()));
  refreshModeButtons();
  for (const avatar of ['boy', 'girl'] as const satisfies readonly Avatar[]) {
    byId(avatar).onclick = () =>
      whenStoreReady('avatar', () => {
        gameState.progress.avatar = avatar;
        getWorld().setAvatar(avatar);
        refreshHud();
        void saveAvatar(avatar);
      });
  }
  byId('import-save-code').onclick = () => whenStoreReady('import', () => openSaveCodeImport());
}
