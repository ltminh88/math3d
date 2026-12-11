// Value-check scenes for the LOOK workbook (self-written, American English): a value word the
// round teaches ("Who is kind?") and three drawn scenes, one showing that value. The value word
// is new vocabulary, glossed after the round; every option word is a LOOK word taught by
// `minStage`, and the first option word is the scene's focus (the lesson's own unit where the
// round runs). In U3/U4/U7/U12 lessons value-check takes the sentence-match round
// (VALUE_CHECK_UNITS in look-wb-kind-support.ts). Wrong scenes show a plain other action, never
// the target value, so only one picture is right.
import { valueCheckPicture } from './look-wb-value-check-pictures';

/** Value-check needs stage 2: the Starter teaches no pictured thing to act with. */
export const VALUE_CHECK_FIRST_STAGE = 2;

/** The value words, with the Vietnamese gloss shown after the round. */
export const VALUE_WORDS: Readonly<Record<string, string>> = {
  kind: 'tốt bụng',
  friendly: 'thân thiện',
  helpful: 'hay giúp đỡ',
  tidy: 'gọn gàng',
  brave: 'dũng cảm',
  honest: 'trung thực',
};

export interface ValueCheckScene {
  readonly minStage: number;
  readonly value: string;
  readonly hint: string;
  /** The three options in written order: the right one first, then two wrong ones. */
  readonly options: readonly [
    { readonly word: string; readonly picture: string },
    { readonly word: string; readonly picture: string },
    { readonly word: string; readonly picture: string },
  ];
}

export const valueCheckPrompt = (scene: ValueCheckScene): string => `Who is ${scene.value}?`;

const s = (
  minStage: number,
  value: string,
  words: string,
  codes: string,
  hint: string,
): ValueCheckScene => {
  const [w0, w1, w2] = words.split(',') as [string, string, string];
  const [c0, c1, c2] = codes.split(',') as [string, string, string];
  return {
    minStage,
    value,
    hint,
    options: [
      { word: w0, picture: valueCheckPicture(c0) },
      { word: w1, picture: valueCheckPicture(c1) },
      { word: w2, picture: valueCheckPicture(c2) },
    ],
  };
};

export const VALUE_CHECK_SCENES: readonly ValueCheckScene[] = [
  s(2, 'kind', 'book,bag,pen', 'give-book,keep-book,read-alone', 'Look for someone sharing.'),
  s(2, 'helpful', 'bag,book,desk', 'hold-bag,carry-bag,read-alone', 'Look for someone helping.'),
  s(2, 'tidy', 'desk,book,bag', 'sweep,mess-blocks,read-alone', 'Look for someone tidying up.'),
  s(3, 'kind', 'ball,kite,doll', 'share-ball,alone-ball,grab-ball', 'Look for someone sharing.'),
  s(
    3,
    'friendly',
    'kite,ball,robot',
    'give-kite,fly-kite,alone-ball',
    'Look for someone playing together.',
  ),
  s(
    3,
    'tidy',
    'blocks,ball,puzzle',
    'tidy-blocks,mess-blocks,alone-ball',
    'Look for someone tidying up.',
  ),
  s(3, 'helpful', 'ball,blocks,kite', 'help-up,walk-past,alone-ball', 'Look for someone helping.'),
  s(
    5,
    'kind',
    'friend,classmate,teacher',
    'share-ball,alone-ball,grab-ball',
    'Look for someone sharing.',
  ),
  s(
    5,
    'friendly',
    'classmate,friend,student',
    'wave,turn-away,read-alone',
    'Look for someone saying hello.',
  ),
  s(
    5,
    'helpful',
    'teacher,student,classmate',
    'carry-box,watch-carry,read-alone',
    'Look for someone helping.',
  ),
  s(
    5,
    'honest',
    'student,teacher,friend',
    'tell-vase,hide-vase,read-alone',
    'Look for someone telling the truth.',
  ),
  s(5, 'brave', 'girl,boy,friend', 'sing-stage,hide-stage,read-alone', 'Look for someone brave.'),
  s(
    6,
    'kind',
    'grandma,mom,baby',
    'give-flower,hold-flower,read-alone',
    'Look for someone being kind.',
  ),
  s(
    6,
    'helpful',
    'mom,sister,brother',
    'carry-box,watch-carry,alone-ball',
    'Look for someone helping.',
  ),
  s(
    6,
    'friendly',
    'sister,brother,cousin',
    'clap,turn-away,read-alone',
    'Look for someone friendly.',
  ),
  s(
    6,
    'tidy',
    'brother,sister,mom',
    'tidy-blocks,mess-blocks,alone-ball',
    'Look for someone tidying up.',
  ),
  s(
    6,
    'honest',
    'brother,mom,sister',
    'return-wallet,hide-wallet,read-alone',
    'Look for someone honest.',
  ),
  s(
    9,
    'tidy',
    'chair,table,bed',
    'tidy-chairs,mess-chairs,read-alone',
    'Look for someone tidying up.',
  ),
  s(
    9,
    'helpful',
    'garden,house,chair',
    'water-plant,dry-plant,sit-tree',
    'Look for someone helping.',
  ),
  s(11, 'kind', 'park,library,zoo', 'share-ball,alone-ball,grab-ball', 'Look for someone sharing.'),
  s(
    11,
    'tidy',
    'park,street,library',
    'bin-trash,drop-trash,sit-tree',
    'Look for someone tidying up.',
  ),
  s(
    11,
    'helpful',
    'library,park,hospital',
    'read-to,read-alone,walk-past',
    'Look for someone helping.',
  ),
  s(11, 'friendly', 'zoo,park,library', 'wave,turn-away,clap', 'Look for someone saying hello.'),
  s(
    11,
    'brave',
    'hospital,park,zoo',
    'sing-stage,hide-stage,read-alone',
    'Look for someone brave.',
  ),
  s(12, 'kind', 'cat,dog,bird', 'feed-cat,chase-cat,face-dog', 'Look for someone being kind.'),
  s(12, 'brave', 'dog,cat,horse', 'face-dog,run-dog,chase-cat', 'Look for someone brave.'),
  s(
    14,
    'kind',
    'umbrella,hat,coat',
    'umbrella-two,umbrella-one,read-alone',
    'Look for someone sharing.',
  ),
  s(15, 'kind', 'cake,apple,banana', 'share-cake,eat-cake,alone-ball', 'Look for someone sharing.'),
  s(15, 'kind', 'cake,apple,lemon', 'wait-turn,push-queue,eat-cake', 'Look for someone waiting.'),
  s(
    18,
    'friendly',
    'play soccer,read a book,fly a kite',
    'play-ball,alone-ball,fly-kite',
    'Look for someone playing together.',
  ),
  s(
    18,
    'helpful',
    'read a book,play games,make a cake',
    'read-to,read-alone,eat-cake',
    'Look for someone helping.',
  ),
  s(
    18,
    'kind',
    'make a cake,play soccer,read a book',
    'share-cake,eat-cake,alone-ball',
    'Look for someone sharing.',
  ),
  s(
    18,
    'brave',
    'sing a song,read a book,play games',
    'sing-stage,hide-stage,read-alone',
    'Look for someone brave.',
  ),
  s(
    18,
    'kind',
    'play games,read a book,make a cake',
    'wait-turn,push-queue,eat-cake',
    'Look for someone waiting.',
  ),
];
