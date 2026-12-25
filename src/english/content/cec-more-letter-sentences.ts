// Two more own sentences per letter, beside the one in
// cec-letter-sentences.ts, so a letter stage drills three sentences
// instead of one. Same shape: 3–4 words, all distinct, content words
// starting with the letter (X uses words containing x), the last word a
// bank word or its plural so the gloss line is never empty. Never a book
// sentence, chant or exercise line.

/** Letter (a–z) → its two extra sentences, as word tiles in order. */
export const CEC_MORE_LETTER_SENTENCES: Readonly<Record<string, readonly (readonly string[])[]>> = {
  a: [
    ['The', 'astronaut', 'likes', 'apples'],
    ['I', 'like', 'avocados'],
  ],
  b: [
    ['The', 'bird', 'likes', 'bread'],
    ['I', 'like', 'bikes'],
  ],
  c: [
    ['The', 'cow', 'likes', 'carrots'],
    ['I', 'like', 'cookies'],
  ],
  d: [
    ['The', 'dog', 'likes', 'dolls'],
    ['I', 'like', 'dinosaurs'],
  ],
  e: [
    ['I', 'like', 'eggs'],
    ['I', 'like', 'elephants'],
  ],
  f: [
    ['The', 'fox', 'likes', 'fish'],
    ['I', 'like', 'frogs'],
  ],
  g: [
    ['The', 'goat', 'likes', 'grapes'],
    ['The', 'girl', 'likes', 'guitars'],
  ],
  h: [
    ['The', 'hippo', 'likes', 'hay'],
    ['I', 'like', 'horses'],
  ],
  i: [
    ['I', 'like', 'igloos'],
    ['I', 'like', 'islands'],
  ],
  j: [
    ['I', 'like', 'juice'],
    ['I', 'like', 'jewels'],
  ],
  k: [
    ['The', 'kangaroo', 'likes', 'kiwis'],
    ['I', 'like', 'karate'],
  ],
  l: [
    ['I', 'like', 'lemons'],
    ['I', 'like', 'lollipops'],
  ],
  m: [
    ['The', 'mouse', 'likes', 'milk'],
    ['The', 'monkey', 'likes', 'mushrooms'],
  ],
  n: [
    ['The', 'ninja', 'likes', 'noodles'],
    ['I', 'like', 'naps'],
  ],
  o: [
    ['I', 'like', 'olives'],
    ['I', 'like', 'otters'],
  ],
  p: [
    ['The', 'pig', 'likes', 'pears'],
    ['The', 'pirate', 'likes', 'pizza'],
  ],
  q: [
    ['The', 'queen', 'likes', 'questions'],
    ['I', 'like', 'quails'],
  ],
  r: [
    ['I', 'like', 'rainbows'],
    ['I', 'like', 'robots'],
  ],
  s: [
    ['I', 'like', 'stars'],
    ['I', 'like', 'socks'],
  ],
  t: [
    ['I', 'like', 'turtles'],
    ['I', 'like', 'trains'],
  ],
  u: [
    ['I', 'like', 'unicorns'],
    ['I', 'like', 'unicycles'],
  ],
  v: [
    ['The', 'vet', 'likes', 'violins'],
    ['I', 'like', 'volleyball'],
  ],
  w: [
    ['The', 'wolf', 'likes', 'water'],
    ['I', 'like', 'whales'],
  ],
  x: [
    ['I', 'like', 'saxophones'],
    ['I', 'like', 'taxis'],
  ],
  y: [
    ['The', 'yeti', 'likes', 'yo-yos'],
    ['I', 'like', 'yoga'],
  ],
  z: [
    ['The', 'zebra', 'likes', 'zucchini'],
    ['I', 'like', 'zoos'],
  ],
};
