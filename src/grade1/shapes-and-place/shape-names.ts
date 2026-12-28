// The word keys of the shapes block, in one place: a shape's name inside a sentence, on a
// button, and a real thing's name, each built from the id the data carries.
import { wordsParam } from '../grade1-block-words';
import type { FlatShapeKind } from './flat-shape-forms';

const capitalised = (word: string): string => word.replace(/^./, (c) => c.toUpperCase());

/** The shape's name inside a sentence, as a prompt parameter: `hình tam giác`. */
export const shapeParam = (kind: FlatShapeKind): string => wordsParam(`shape${capitalised(kind)}`);

/** The shape's name on its own, on a button and on the done line: `Hình tam giác`. */
export const pickKey = (kind: string): string => `pick${capitalised(kind)}`;

/** A real thing's name, from its id: `wall-clock` is `objectWallClock`. */
export const objectKey = (id: string): string =>
  `object${id.replace(/(^|-)(.)/g, (_all, _dash, c: string) => c.toUpperCase())}`;

const camel = (id: string): string =>
  id.replace(/(^|-)(.)/g, (_all, _dash, c: string) => c.toUpperCase());

/** A solid thing's name, from its id: `party-hat` is `solidThingPartyHat`. */
export const solidThingKey = (id: string): string => `solidThing${camel(id)}`;

/** A thing in a place picture, inside a sentence and on a button: `placeCat`, `pickPlaceCat`. */
export const placeKey = (id: string): string => `place${camel(id)}`;
export const pickPlaceKey = (id: string): string => `pickPlace${camel(id)}`;
