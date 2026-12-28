// Settings dialog (sound/music switches, progress summary, save, save codes, menu, reset)
// and the reset confirmation. Also wires the top-bar sound button and the jump/zoom buttons.
// Sound and music live in the app settings store; progress in the game store.
import { formatNumber } from '../numbers/numbers-format';
import { appSettings } from '../store/app-settings';
import { emptyProgressRecords } from '../store/profile-replacement';
import { openDialog } from './dialog';
import { defaultProgressView, gameState, getWorld } from './game-state';
import { grade1MathsProgressButtonHtml, wireGrade1MathsProgress } from './grade1-maths-progress';
import { refreshHud } from './hud';
import { byId, icon } from './icons';
import { forgetLastArea, lastAreaResetDidNotLand } from './last-area-game-hooks';
import { mathAllowed } from './learner-landing';
import { returnToMenu } from './menu-language-start';
import { openProfilePicker } from './profile-picker';
import { tp } from './profile-picker-strings';
import { connectedStore, factCountsView, flushProgress, replaceAllProgress } from './progress-sync';
import { renderProgress } from './render-progress';
import { openSaveCodeExport, openSaveCodeImport } from './save-code-dialog';
import { ts } from './save-code-strings';
import { questionVoiceSettingsHtml, wireQuestionVoiceSettings } from './settings-question-voice';
import { showToast } from './toast-and-persist';

/**
 * "Xuất mã lưu", and beside it "Nhập mã lưu" for the child who opens on the English home: the
 * start screen, where the other child enters a code, never shows for them.
 */
function saveCodeButtonsHtml(): string {
  const button = (id: string, label: string): string =>
    `<button id="${id}" class="secondary wide">${icon('save')} ${label}</button>`;
  const out = button('export-save-code', ts('exportButton'));
  if (mathAllowed()) return out;
  return `<div class="settings-save-codes">${out}${button('settings-enter-save-code', ts('importButton'))}</div>`;
}

/**
 * "Đổi người chơi", and beside it the grade-1 maths progress for a parent of that child: the
 * two share one row, so the settings do not grow. Empty progress, the button stands alone.
 */
function switchPlayerHtml(): string {
  const out = `<button id="switch-player" class="secondary wide">${icon('reset')} ${tp('switchButton')}</button>`;
  const progress = grade1MathsProgressButtonHtml();
  if (!progress) return out;
  return `<div class="settings-two-buttons">${progress}${out}</div>`;
}

function settingsBodyHtml(): string {
  const { sound, music } = appSettings.get();
  const stats = Object.values(factCountsView());
  const attempts = stats.reduce((sum, stat) => sum + stat.attempts, 0);
  const correct = stats.reduce((sum, stat) => sum + stat.correct, 0);
  return `<div class="settings-row"><span>Hiệu ứng âm thanh</span><button id="toggle-sound" class="switch" role="switch" aria-checked="${sound}" aria-label="Hiệu ứng âm thanh"><i></i></button></div><div class="settings-row"><span>Nhạc nền nhẹ nhàng</span><button id="toggle-music" class="switch" role="switch" aria-checked="${music}" aria-label="Nhạc nền"><i></i></button></div>${questionVoiceSettingsHtml()}<div class="progress-summary"><span><strong>${formatNumber(gameState.progress.xp)}</strong>XP tích lũy</span><span><strong>${formatNumber(attempts)}</strong>Lượt trả lời</span><span><strong>${attempts ? Math.round((correct / attempts) * 100) : 0}%</strong>Trả lời đúng</span></div><p class="book-note">Tiến trình tự lưu trên trình duyệt này, không cần tài khoản. Xóa dữ liệu trình duyệt sẽ xóa tiến trình.</p><button id="save-now" class="secondary wide">${icon('save')} Lưu tiến trình</button>${saveCodeButtonsHtml()}${switchPlayerHtml()}<button id="return-menu" class="text-button centered">Về màn hình chính</button><button id="reset-progress" class="text-button danger centered">${icon('reset')} Chơi lại từ đầu</button>`;
}

/** Wipes progress: fresh profile, bridge reset, player back at the start, back to the menu. */
function confirmReset(): void {
  gameState.progress = { ...defaultProgressView(), avatar: gameState.progress.avatar };
  // The child keeps their character: once the reset is saved, draw what the store holds.
  void replaceAllProgress(emptyProgressRecords()).then((ok) => {
    if (ok) renderProgress();
    else lastAreaResetDidNotLand();
  });
  const world = getWorld();
  world.setBridge(0);
  world.player.position.set(-6, 0, 6);
  forgetLastArea();
  world.setAvatar(gameState.progress.avatar);
  world.resetCamera();
  returnToMenu();
  showToast('Một hành trình mới đang chờ bạn!');
}

function openResetConfirm(): void {
  openDialog(
    'Bắt đầu lại hành trình?',
    '<p class="dialog-copy">XP, xu, cây cầu và lịch sử luyện tập trên thiết bị này sẽ bị xóa. Không thể hoàn tác.</p><p id="reset-who" class="dialog-copy"></p><button id="confirm-reset" class="primary danger-bg wide">Xóa tiến trình và chơi lại</button><button id="cancel-reset" class="text-button centered">Giữ lại hành trình</button>',
    'reset',
  );
  if (gameState.dialogKind !== 'reset') return;
  // As text: the name comes from IndexedDB.
  byId('reset-who').textContent = tp('resetWho', {
    name: connectedStore()?.getSnapshot().profile.nickname ?? '',
  });
  byId('cancel-reset').onclick = openSettings;
  byId('confirm-reset').onclick = confirmReset;
}

/** Opens settings (also on Esc and, as in the original, whenever the window loses focus). */
export function openSettings(): void {
  openDialog('Một chút cài đặt', settingsBodyHtml(), 'settings');
  // openDialog refuses while a level runs: nothing to wire then.
  if (gameState.dialogKind !== 'settings') return;
  const audio = gameState.audio;
  byId('toggle-sound').onclick = () => {
    audio.unlock();
    audio.enabled = appSettings.update({ sound: !appSettings.get().sound }).sound;
    refreshHud();
    openSettings();
  };
  byId('toggle-music').onclick = () => {
    audio.unlock();
    audio.music(appSettings.update({ music: !appSettings.get().music }).music);
    openSettings();
  };
  wireQuestionVoiceSettings();
  wireGrade1MathsProgress();
  byId('save-now').onclick = () => {
    void flushProgress().then((ok) => {
      if (ok && connectedStore()?.persistent) {
        showToast('Đã lưu hành trình của bạn trên thiết bị này.');
      } else if (ok) {
        showToast(ts('notPersistent'));
      }
    });
  };
  byId('export-save-code').onclick = () => void openSaveCodeExport();
  const enterCode = document.getElementById('settings-enter-save-code');
  if (enterCode) enterCode.onclick = () => openSaveCodeImport();
  byId('switch-player').onclick = () => {
    returnToMenu();
    void openProfilePicker();
  };
  byId('return-menu').onclick = returnToMenu;
  byId('reset-progress').onclick = openResetConfirm;
}

export function wireSettingsAndToolbar(): void {
  byId('settings').onclick = openSettings;
  byId('sound').onclick = () => {
    gameState.audio.unlock();
    appSettings.update({ sound: !appSettings.get().sound });
    refreshHud();
  };
  byId('jump').onclick = () => getWorld().jump();
  byId('zoom-in').onclick = () => getWorld().zoom(-8);
  byId('zoom-out').onclick = () => getWorld().zoom(8);
}
