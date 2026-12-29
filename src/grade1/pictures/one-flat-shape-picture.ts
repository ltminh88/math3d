// One flat shape drawn large, for the child to name. Its label says only that it is a shape:
// the name is the answer.
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { formById } from '../shapes-and-place/flat-shape-forms';
import { drawFlatShape } from './flat-shape-drawing';
import type { DrawGrade1Picture } from './grade1-picture';
import type { OneFlatShapeScene } from './grade1-scenes';

export const drawOneFlatShape: DrawGrade1Picture<OneFlatShapeScene> = ({ form, colour }) => {
  const element = sceneRoot(360, 300, renderGrade1Prompt({ key: 'oneFlatShape' }));
  element.append(drawFlatShape(formById(form), colour, 60, 30, 240));
  return { element };
};
