// The exercise kinds of each extra-book section, with how many book items the section holds
// of each kind (`kind:count`, comma-joined). The stage scripts share a stage's rounds out
// over these kinds in proportion; a pack item of one of these kinds fills the matching round
// when a pack is present. Stage 34's matching exercise is a match, not a listening round.

/** Kinds and book-item counts per stage (index 0 is stage 1). */
const KIND_ROWS: readonly string[] = [
  'match-pairs:14,spell-letters:8,true-false:5,fill-pattern:4',
  'word-search:10,spell-letters:9,match-pairs:5,fill-pattern:3',
  'letter-pick:17,spell-letters:8',
  'read-and-answer:13,true-false:6,fill-pattern:5,spell-letters:3',
  'spell-letters:6,letter-pick:5,fill-pattern:5',
  'letter-pick:11,fill-pattern:11,color-by-text:7,spell-letters:3',
  'spell-letters:11,fill-pattern:3,sentence-builder:3',
  'order-words:5,letter-pick:4,spell-letters:3',
  'fill-pattern:5,spell-letters:3',
  'fill-pattern:13,order-words:4,spell-letters:3',
  'fill-pattern:10,spell-letters:6',
  'letter-pick:10,fill-pattern:10,order-words:8,spell-letters:3',
  'order-words:8,fill-pattern:5,true-false:4,spell-letters:3',
  'fill-pattern:15,spell-letters:6',
  'letter-pick:12,fill-pattern:11,read-and-answer:4,spell-letters:3',
  'spell-letters:11,number-pictures:4,true-false:4',
  'letter-pick:10,read-and-answer:10,match-pairs:4,spell-letters:3',
  'order-words:6,spell-letters:6,true-false:5',
  'letter-pick:13',
  'sentence-builder:9,letter-pick:6',
  'letter-pick:21,spell-letters:3',
  'letter-pick:14,read-and-answer:7,spell-letters:3',
  'spell-letters:16,letter-pick:13',
  'color-by-text:8,letter-pick:6,spell-letters:3',
  'letter-pick:6,fill-pattern:4,match-pairs:4,spell-letters:3',
  'letter-pick:11,order-words:5,spell-letters:3',
  'letter-pick:8,spell-letters:6,match-pairs:5',
  'letter-pick:8,fill-pattern:5,read-and-answer:3',
  'word-search:11,letter-pick:5,sentence-builder:5,match-pairs:4',
  'sentence-builder:14,true-false:8,spell-letters:3',
  'true-false:19,letter-pick:8,read-and-answer:5,spell-letters:3,sentence-builder:2',
  'spell-letters:14,letter-pick:6,sentence-builder:6,order-words:6',
  'match-pairs:12,true-false:9,spell-letters:6,fill-pattern:6',
  'match-pairs:8,true-false:8,order-words:5,spell-letters:3',
  'spell-letters:8,match-pairs:6,read-and-answer:5',
  'word-search:10,true-false:6,spell-letters:6,sentence-builder:4',
  'sentence-builder:8,true-false:5,read-and-answer:5,spell-letters:3',
  'fill-pattern:14,read-and-answer:5',
  'spell-letters:24,letter-pick:6,fill-pattern:6,sentence-builder:4',
  'read-and-answer:10,fill-pattern:5,true-false:5,spell-letters:3',
  'spell-letters:22,true-false:6,match-pairs:6',
  'fill-pattern:13,true-false:9,spell-letters:3',
  'true-false:6,fill-pattern:5,sentence-builder:3,spell-letters:3',
  'spell-letters:17,read-and-answer:6,fill-pattern:5,order-words:5',
  'spell-letters:16,letter-pick:6,fill-pattern:3,sentence-builder:3',
  'order-words:6,spell-letters:5,read-and-answer:5,sentence-builder:4',
  'true-false:10,read-and-answer:10,fill-pattern:8,word-search:6,match-pairs:4',
  'fill-pattern:12,number-pictures:5,read-and-answer:3,spell-letters:3',
  'fill-pattern:15,match-pairs:5,read-and-answer:5,true-false:5,spell-letters:3',
  'match-pairs:24,spell-letters:7',
  'fill-pattern:9,match-pairs:8,true-false:5',
  'match-pairs:5,sentence-builder:3,spell-letters:3',
  'spell-letters:8,sentence-builder:5',
  'letter-pick:12,read-and-answer:8,spell-letters:6,sentence-builder:3',
  'sentence-builder:7,read-and-answer:5,spell-letters:3',
  'read-and-answer:5,spell-letters:4',
  'true-false:10,read-and-answer:10,spell-letters:5',
];

/** The parsed kinds and counts of a stage (1–57). */
export function lookExStageKinds(stage: number): readonly (readonly [string, number])[] {
  const row = KIND_ROWS[stage - 1];
  if (!row) throw new Error(`look-ex kinds: no section for stage ${stage}`);
  return row.split(',').map((part) => {
    const [kind, count] = part.split(':');
    return [kind as string, Number(count)] as const;
  });
}
