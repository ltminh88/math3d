// The generator of every skill of block 5.
import type { Grade1Generator } from '../grade1-item';
import { countShapes } from './count-shapes';
import { pickTheShape } from './pick-the-shape';
import { pickTheSolid } from './pick-the-solid';
import { whereIsIt } from './where-is-it';

export const SHAPES_AND_PLACE_GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  'g1-flat-shapes': pickTheShape,
  'g1-count-shapes': countShapes,
  'g1-box-and-cube': pickTheSolid,
  'g1-where-is-it': whereIsIt,
};
