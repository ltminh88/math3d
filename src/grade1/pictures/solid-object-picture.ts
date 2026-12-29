// A real thing drawn large, for the child to say which solid it is shaped like. Its label names
// the thing, never its solid: the solid is the answer.
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { wordsParam } from '../grade1-block-words';
import { renderGrade1Prompt } from '../grade1-words';
import { solidThingKey } from '../shapes-and-place/shape-names';
import type { DrawGrade1Picture } from './grade1-picture';
import type { SolidObjectScene } from './grade1-scenes';
import { drawSolidThing } from './solid-things-drawing';
import './shapes-and-place.css';

export const drawSolidObject: DrawGrade1Picture<SolidObjectScene> = ({ object }) => {
  const element = sceneRoot(
    360,
    300,
    renderGrade1Prompt({
      key: 'pictureOf',
      params: { thing: wordsParam(solidThingKey(object)) },
    }),
  );
  const thing = drawSolidThing(object);
  thing.setAttribute('transform', 'translate(60 30) scale(2)');
  element.append(thing);
  return { element };
};
