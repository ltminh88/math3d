// Save codes in the UI: "Nhập mã lưu" on the start screen (paste -> parent PIN -> confirm
// overwrite when there is progress -> import) and "Xuất mã lưu" in settings (code + copy
// button). Importing resets the per-day counters, so a parent must pass the PIN gate first;
// cancelling it returns to the paste box with the code untouched. Export writes M3D8
// (levels, cosmetics, skills, stage stars, daily fields and the exporting child); import also
// takes old M3D1–M3D7 codes and always lands in the child playing now (a code exported by the
// other child asks first). A bad code never touches the store; the error is shown in the dialog.
import '../styles/save-code-dialog.css';
import { tgift } from '../shop/shop-gift-strings';
import { appSettings } from '../store/app-settings';
import {
  type DecodedSaveCode,
  encodeSaveCodeCurrent,
  importOfDecodedSaveCode,
} from '../store/save-code-codec';
import { learnerOf } from '../store/save-schema';
import { closeDialog, openDialog } from './dialog';
import { gameState } from './game-state';
import { byId, icon } from './icons';
import { tp } from './profile-picker-strings';
import { connectedStore, factCountsView, flushProgress, replaceAllProgress } from './progress-sync';
import { renderProgress } from './render-progress';
import { openSaveCodePin } from './save-code-pin-dialog';
import { decodeSaveCodeAfterPin } from './save-code-pin-gate';
import { ts } from './save-code-strings';
import { openSettings } from './settings-dialog';
import { showToast } from './toast-and-persist';

function showError(text: string): void {
  const box = byId('save-code-error');
  box.textContent = text;
  box.hidden = false;
}

function hasProgress(): boolean {
  const p = gameState.progress;
  return (
    p.xp > 0 ||
    p.coins > 0 ||
    p.eCoins > 0 ||
    p.bridge > 0 ||
    p.questAccepted ||
    p.started ||
    Object.keys(factCountsView()).length > 0
  );
}

async function applyImport(decoded: DecodedSaveCode, draft: string, pinSaved = ''): Promise<void> {
  // Through the store API (one transaction, new active profile), never localStorage.
  const { records, audio } = importOfDecodedSaveCode(decoded, Date.now());
  const options = 'owner' in decoded ? { codeOwner: decoded.owner.learner } : {};
  if (!(await replaceAllProgress(records, options))) {
    openSaveCodeImport(draft);
    showError(pinSaved ? `${pinSaved} ${ts('errorStore')}` : ts('errorStore'));
    return;
  }
  appSettings.update({ sound: audio.sound, music: audio.music });
  gameState.audio.enabled = audio.sound;
  renderProgress();
  closeDialog();
  showToast(pinSaved ? `${pinSaved} ${ts('imported')}` : ts('imported'));
}

const activeNickname = (): string => connectedStore()?.getSnapshot().profile.nickname ?? '';

/** A code exported by the other child (M3D8 carries its owner; older codes carry none). */
function fromOtherChild(decoded: DecodedSaveCode): boolean {
  const profile = connectedStore()?.getSnapshot().profile;
  return 'owner' in decoded && !!profile && decoded.owner.learner !== learnerOf(profile);
}

function confirmOverwrite(decoded: DecodedSaveCode, draft: string, pinSaved = ''): void {
  if (
    !openDialog(
      ts('overwriteTitle'),
      `<p class="dialog-copy">${ts('overwriteCopy')}</p><p id="import-who" class="dialog-copy"></p><button id="overwrite-yes" class="primary danger-bg wide">${ts('overwriteYes')}</button><button id="overwrite-no" class="text-button centered">${ts('overwriteNo')}</button>`,
      'save-code',
    )
  )
    return;
  // As text: both names come from the device or the pasted code.
  const owner = fromOtherChild(decoded) && 'owner' in decoded ? decoded.owner.nickname : '';
  byId('import-who').textContent = [
    tp('importInto', { name: activeNickname() }),
    owner ? tp('importOwner', { owner }) : '',
  ].join(' ');
  if (pinSaved) showToast(pinSaved);
  byId('overwrite-yes').onclick = () => void applyImport(decoded, draft);
  byId('overwrite-no').onclick = () => openSaveCodeImport(draft);
}

function submitImport(): void {
  const draft = byId<HTMLTextAreaElement>('save-code-input').value;
  openSaveCodePin({
    onPassed: (pinWasSet) => {
      // A PIN set just now is announced like in the gift flow, whatever happens next.
      const pinSaved = pinWasSet ? tgift('pinSaved') : '';
      const result = decodeSaveCodeAfterPin(draft);
      if (!result.ok) {
        openSaveCodeImport(draft);
        showError(pinSaved ? `${pinSaved} ${result.error}` : result.error);
        return;
      }
      if (hasProgress() || fromOtherChild(result.decoded)) {
        confirmOverwrite(result.decoded, draft, pinSaved);
      } else void applyImport(result.decoded, draft, pinSaved);
    },
    onCancelled: () => openSaveCodeImport(draft),
  });
}

/** Start screen: paste a code. */
export function openSaveCodeImport(draft = ''): void {
  if (
    !openDialog(
      ts('importTitle'),
      `<p class="dialog-copy">${ts('importIntro')}</p><p id="import-target" class="dialog-copy"></p><textarea id="save-code-input" class="save-code-input" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="${ts('codeLabel')}"></textarea><p id="save-code-error" class="feedback gentle save-code-error" role="alert" hidden></p><button id="save-code-confirm" class="primary wide">${ts('importConfirm')} ${icon('arrow')}</button>`,
      'save-code',
    )
  )
    return;
  byId('import-target').textContent = tp('importInto', { name: activeNickname() });
  const input = byId<HTMLTextAreaElement>('save-code-input');
  input.value = draft;
  input.focus();
  byId('save-code-confirm').onclick = submitImport;
}

/** Settings: show the current progress as a code (pending answers are committed first). */
export async function openSaveCodeExport(): Promise<void> {
  await flushProgress();
  const store = connectedStore();
  if (!store) return;
  const { sound, music } = appSettings.get();
  const code = encodeSaveCodeCurrent(store.getSnapshot(), { sound, music });
  if (
    !openDialog(
      ts('exportTitle'),
      `<p class="dialog-copy">${ts('exportIntro')}</p><textarea id="save-code-output" class="save-code-input" readonly spellcheck="false" aria-label="${ts('codeLabel')}"></textarea><button id="save-code-copy" class="primary wide">${icon('save')} ${ts('copy')}</button><button id="save-code-back" class="text-button centered">${ts('back')}</button>`,
      'save-code',
    )
  )
    return;
  // Set as a value, never through innerHTML/translation, so the code stays byte-exact.
  const output = byId<HTMLTextAreaElement>('save-code-output');
  output.value = code;
  byId('save-code-copy').onclick = () => {
    output.select();
    const copied = () => showToast(ts('copied'));
    // Plain-http LAN pages have no `navigator.clipboard`; copy the selection the old way there.
    const copySelection = () => {
      if (document.execCommand('copy')) copied();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(copied, copySelection);
    else copySelection();
  };
  byId('save-code-back').onclick = openSettings;
}
