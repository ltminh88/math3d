// Own-written items for thin extra-book stages 1, 4, 5.
import type { EnglishSkillId } from '../../english-types';
import { fill, read } from './look-ex-own-entry-helpers';
import type { LookExOwnEntry } from './look-ex-own-item-types';

const STARTER_PATTERN: EnglishSkillId = 'en-look-starter-pattern';
const U1_PATTERN: EnglishSkillId = 'en-look-u1-pattern';

export const LOOK_EX_OWN_ITEMS_THIN_EARLY: readonly LookExOwnEntry[] = [
  read(4, ['My book is big.', 'My bag is blue.'], 'What is big?', ['book', 'bag', 'desk'], 'book'),
  fill(4, U1_PATTERN, ['I', 'write', 'with', 'a', 'pen'], ['pen', 'bag', 'desk']),
  fill(4, U1_PATTERN, ['I', 'cut', 'with', 'my', 'scissors'], ['scissors', 'ruler', 'book']),
  fill(4, U1_PATTERN, ['I', 'color', 'with', 'my', 'crayon'], ['crayon', 'bag', 'poster']),
  fill(4, U1_PATTERN, ['I', 'sit', 'at', 'my', 'desk'], ['desk', 'bag', 'poster']),
  fill(4, U1_PATTERN, ['I', 'write', 'in', 'my', 'notebook'], ['notebook', 'bag', 'lunchbox']),
  fill(4, U1_PATTERN, ['I', 'find', 'my', 'lunchbox'], ['lunchbox', 'board', 'poster']),
  fill(4, U1_PATTERN, ['I', 'write', 'on', 'paper'], ['paper', 'bag', 'lunchbox']),
  fill(4, U1_PATTERN, ['We', 'look', 'at', 'the', 'board'], ['board', 'bag', 'lunchbox']),
  fill(4, U1_PATTERN, ['I', 'need', 'my', 'bag'], ['bag', 'board', 'desk']),
  fill(4, U1_PATTERN, ['I', 'open', 'my', 'book'], ['book', 'bag', 'desk']),
  fill(5, U1_PATTERN, ['I', 'need', 'my', 'pencil'], ['pencil', 'bag', 'desk']),
  fill(5, U1_PATTERN, ['I', 'take', 'my', 'ruler'], ['ruler', 'bag', 'poster']),
  fill(5, U1_PATTERN, ['I', 'take', 'my', 'eraser'], ['eraser', 'desk', 'poster']),
  fill(5, U1_PATTERN, ['I', 'find', 'my', 'sharpener'], ['sharpener', 'bag', 'board']),
  fill(5, U1_PATTERN, ['I', 'want', 'a', 'poster'], ['poster', 'bag', 'lunchbox']),
  fill(5, U1_PATTERN, ['I', 'need', 'my', 'book'], ['book', 'desk', 'poster']),
  fill(5, U1_PATTERN, ['I', 'carry', 'my', 'notebook'], ['notebook', 'desk', 'poster']),
  fill(5, U1_PATTERN, ['I', 'see', 'my', 'crayon'], ['crayon', 'desk', 'board']),
  fill(5, U1_PATTERN, ['I', 'want', 'my', 'scissors'], ['scissors', 'bag', 'desk']),
  fill(5, U1_PATTERN, ['I', 'take', 'my', 'lunchbox'], ['lunchbox', 'bag', 'desk']),
  fill(5, U1_PATTERN, ['I', 'write', 'on', 'the', 'board'], ['board', 'bag', 'desk']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'red'], ['red', 'blue', 'green']),
  fill(1, STARTER_PATTERN, ['I', 'like', 'blue'], ['blue', 'pink', 'yellow']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'green'], ['green', 'orange', 'purple']),
  fill(1, STARTER_PATTERN, ['I', 'like', 'pink'], ['pink', 'black', 'white']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'three'], ['three', 'five', 'eight']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'seven'], ['seven', 'two', 'nine']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'ten'], ['ten', 'four', 'six']),
  fill(1, STARTER_PATTERN, ['This', 'is', 'four'], ['four', 'one', 'five']),
];
