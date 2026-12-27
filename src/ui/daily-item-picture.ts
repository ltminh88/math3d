// The picture of a practice item, with the question's words under it. A column sum is redrawn
// as the child answers, so the digits stand where they would on paper; every other picture
// stays as dealt.
import type { ColumnCalcScene } from '../arithmetic/column-calc-scene-types';
import { columnSceneAfter } from '../arithmetic/column-scene-progress';
import type { Grade1Item } from '../grade1/grade1-item';
import { drawGrade1Picture, isGrade1Scene } from '../grade1/pictures/grade1-picture-registry';
import { sceneAsTold } from '../measurement/scene-as-told';
import type { PracticeItem, PracticeScene } from '../practice/practice-scene';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { renderScene } from './dialog-scenes/dialog-scene-registry';

export interface ItemPicture {
  /** Shows the picture as it stands after `done` answered steps. */
  after(done: number): void;
  /** Shows in the picture what the hint of `rung` speaks of; most pictures stay as they are. */
  hint?(rung: number): void;
  /**
   * Moves the question's words from the step card to the picture they speak of: on top of
   * the steps they scrolled out of sight with them on a phone held sideways.
   */
  caption(story: HTMLElement): void;
}

const isColumnSum = (scene: PracticeScene): scene is ColumnCalcScene =>
  scene.kind === 'column-calc';

/**
 * CSS cannot read an SVG's proportions, and the dialog lets a picture shrink only down to a
 * least height: a flat one (a row of beads) would get an empty band up to that height.
 */
function setPictureShape(host: HTMLElement, picture: SVGElement): void {
  const [, , width = 0, height = 0] = (picture.getAttribute('viewBox') ?? '')
    .split(/\s+/)
    .map(Number);
  if (width > 0 && height > 0)
    host.style.setProperty('--picture-height-per-width', String(height / width));
}

/** Draws the item's scene into `host`; an item without one leaves the host empty. */
export function mountItemPicture(host: HTMLElement, item: PracticeItem): ItemPicture {
  const scene = sceneAsTold(item);
  const steps = playableSteps(item);
  const place = (picture: SVGElement): void => {
    host.querySelector('svg')?.remove();
    host.prepend(picture);
    setPictureShape(host, picture);
  };
  const caption = (story: HTMLElement): void => {
    if (host.firstChild) host.append(story);
  };
  if (scene && isGrade1Scene(scene)) {
    const picture = drawGrade1Picture(scene);
    place(picture.element);
    return {
      after: (done) => picture.after?.(done),
      hint: (rung) => picture.hint?.(rung),
      caption,
    };
  }
  const hintScene = (item as Partial<Grade1Item>).hintScene;
  if (!scene && hintScene) {
    // The picture waits for the second hint, but its room is kept from the start, so the
    // answers do not move when it appears.
    const picture = drawGrade1Picture(hintScene);
    picture.element.style.visibility = 'hidden';
    picture.element.dataset.waits = '';
    picture.element.setAttribute('aria-hidden', 'true');
    place(picture.element);
    return {
      after: (done) => picture.after?.(done),
      hint: (rung) => {
        if (rung >= 2) {
          picture.element.style.visibility = '';
          delete picture.element.dataset.waits;
          picture.element.removeAttribute('aria-hidden');
        }
        picture.hint?.(rung);
      },
      caption,
    };
  }
  const draw = (shown: PracticeScene): void => {
    // A scene kind without a renderer never reaches the dialog (the daily filter plans only
    // renderable skills), so a null is a no-op.
    const picture = renderScene(shown);
    if (picture) place(picture);
  };
  if (scene) draw(scene);
  if (!scene || !isColumnSum(scene) || scene.buggy) return { after: () => {}, caption };
  // The answers stay readable in the picture, so the list may fold its older steps
  // (practice-dialog-picture-room.css).
  host.dataset.keepsAnswers = '';
  return { after: (done) => draw(columnSceneAfter(scene, steps, done)), caption };
}
