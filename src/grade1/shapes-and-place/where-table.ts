// Where each thing of a place picture could really stand: on which marks, under which, and
// beside a lorry. Every scene is drawn from this table, the third thing that is never asked
// included, so no scene shows a dog on a tree or an apple under a bed.

export const WHERE_THINGS: readonly string[] = [
  'cat',
  'dog',
  'rabbit',
  'bird',
  'butterfly',
  'ball',
  'apple',
  'flower-pot',
];
/** Marks with no front, so left and right of them are the child's left and right. */
export const LANDMARKS: readonly string[] = ['stool', 'table', 'tree', 'crate', 'bed'];
/** The only marks that have a front: a child and a lorry, each facing one clear way. */
export const FACINGS: readonly string[] = ['person', 'lorry'];

/** The marks each thing may stand on. A bird alone may stand in a tree. */
export const ON: Readonly<Record<string, readonly string[]>> = {
  cat: ['table', 'stool', 'bed', 'crate'],
  dog: ['stool', 'bed', 'crate'],
  rabbit: ['stool', 'bed', 'crate'],
  ball: ['table', 'stool', 'bed', 'crate'],
  apple: ['table', 'stool', 'crate'],
  'flower-pot': ['table', 'stool', 'crate'],
  bird: ['table', 'stool', 'crate', 'tree'],
  butterfly: ['table', 'stool', 'crate'],
};
/** The marks each thing may stand under; a bird and a butterfly never stand under anything. */
export const UNDER: Readonly<Record<string, readonly string[]>> = {
  cat: ['table', 'stool', 'bed'],
  dog: ['table', 'stool', 'bed'],
  rabbit: ['table', 'stool', 'bed'],
  ball: ['table', 'stool', 'bed'],
  apple: ['table', 'stool'],
  'flower-pot': ['table'],
  bird: [],
  butterfly: [],
};
/** Beside a lorry only things that could be set down there, never an animal at its front. */
export const BY_LORRY: readonly string[] = ['ball', 'apple', 'flower-pot'];
