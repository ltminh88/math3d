// The shared modal <dialog>: every dialog (VLM, quiz, book, help, settings, reset, complete)
// swaps its content. Opening pauses the world; closing restores the map-pause state. While a level
// loads or runs only a reload notice may open (levels draw their own UI in `ctx.ui`).
import { translateLongText } from '../i18n/legacy-translator';
import { isLevelRunning } from '../levels/shared/level-gates';
import { type DialogKind, gameState, getWorld } from './game-state';
import { byId } from './icons';
import { restDoubleTaps } from './kit/next-step-rests';
import { closeMap } from './map-overlay';
import { holdQuestionBox, letQuestionBoxGo } from './question-box-stays-put';
import { finishQuizOnClose } from './quiz-answer';

/** Shows `bodyHtml` under a translated `<h2 id="dialog-title">`, closing the map first. */
export function openDialog(title: string, bodyHtml: string, kind: DialogKind): void {
  if (kind !== 'notice' && isLevelRunning()) return;
  if (gameState.mapOpen) {
    closeMap();
  }
  const world = getWorld();
  world.paused = true;
  world.clearInput();
  const previousKind = gameState.dialogKind;
  gameState.dialogKind = kind;
  const content = byId('dialog-content');
  content.innerHTML = translateLongText(`<h2 id="dialog-title">${title}</h2>${bodyHtml}`);
  // A dialog opened from another starts at its top, title and all, however far the one
  // before was scrolled; the same dialog drawn again keeps its place, so the settings
  // do not jump when a switch redraws them.
  if (kind !== previousKind) content.scrollTop = 0;
  const dialog = byId<HTMLDialogElement>('dialog');
  if (!dialog.open) {
    dialog.showModal();
  } else {
    // The content was swapped while the dialog stayed open: the control that
    // had focus may have been removed with the old content, leaving focus on
    // <body>. Move it to the content container itself (tabindex -1, not a
    // control) so keyboard / screen-reader users land inside the dialog without
    // focusing the close button — a focused button would swallow number keys
    // meant for the number pad and turn Enter into "close".
    content.focus({ preventScroll: true });
  }
  holdQuestionBox(dialog, bodyHtml);
}

export function closeDialog(): void {
  byId<HTMLDialogElement>('dialog').close();
}

export function wireDialog(): void {
  // Every screen a button can open another from, sharing one memory of the
  // last tap (next-step-rests.ts): a double tap on "Bản đồ" must not choose
  // another place on the map that appears under the finger, nor one on
  // "Về thế giới" press the HUD button it uncovers.
  restDoubleTaps(byId('dialog'));
  restDoubleTaps(byId('welcome'));
  restDoubleTaps(byId('hud'));
  restDoubleTaps(byId('world-map'));
  const topbar = document.querySelector<HTMLElement>('.topbar');
  if (topbar) restDoubleTaps(topbar);
  const dialog = byId<HTMLDialogElement>('dialog');
  dialog.addEventListener('close', () => {
    // The browser tells of it late: another question may have been opened meanwhile.
    if (!dialog.open) letQuestionBoxGo();
    if (gameState.dialogKind === 'quiz') finishQuizOnClose();
    const world = getWorld();
    world.paused = gameState.mapOpen;
    world.clearInput();
    gameState.dialogKind = '';
    gameState.question = undefined;
  });
  byId('close-dialog').onclick = closeDialog;
}
