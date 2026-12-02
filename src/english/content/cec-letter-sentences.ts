// Own alliterative sentences (Phase 1B, expansion): one per letter, for the
// order-words kind in the per-unit stages (3B wires them into the stage-skill
// maps). Each sentence is 3–4 words — one tile per word in the order-words
// widget, so ≤ 4 tiles — with all-distinct words, so its one correct order is
// unique; the last word is a bank word (or its plural), so the gloss line
// after the item is never empty. The content words (mostly animal/food — V is
// vet/vans: a vet is a person, vans a vehicle, both starting with v) all start
// with the sentence's letter; `The`/`likes` and `I`/`like` are the only
// function words. The spec's example template "{Name} the {animal} likes
// {food}" is 5 words — trimmed here to the 4-word "The {animal} likes
// {food}", because the widget shows one tile per word and there is no
// chunking mechanism; J and X have no animal+food pair in the bank, so they
// use "I like {food}". V was "The vampire likes violins" — changed per
// reviewer R212 (vampire is not child-friendly for 7-year-olds); vet is a
// bank word, vans is the plural of bank word van. Never a book sentence,
// chant or exercise line.

/** Letter (a–z) → its own alliterative sentence, as word tiles in order. */
export const CEC_LETTER_SENTENCES: Readonly<Record<string, readonly string[]>> = {
  a: ['The', 'ant', 'likes', 'apples'],
  b: ['The', 'bear', 'likes', 'bananas'],
  c: ['The', 'cat', 'likes', 'cake'],
  d: ['The', 'dog', 'likes', 'drums'],
  e: ['The', 'elephant', 'likes', 'eggs'],
  f: ['The', 'fairy', 'likes', 'flowers'],
  g: ['The', 'gorilla', 'likes', 'grapes'],
  h: ['The', 'horse', 'likes', 'hay'],
  i: ['The', 'iguana', 'likes', 'insects'],
  j: ['I', 'like', 'jam'],
  k: ['The', 'king', 'likes', 'kites'],
  // R278: a lion does not eat lemons, and a tiger does not eat trees — both
  // were false food claims. Lambs eat leaves ('leaves' is a bank word, and
  // 'lamb' joins the bank with it). For 't' there is no bank food a tiger
  // really eats ('tomatoes' does NOT resolve to 'tomato' — the singular
  // rule only strips one 's'), so the sentence uses a person instead: a
  // teacher really does like tennis (both bank words, as with king/kites
  // and vet/vans).
  l: ['The', 'lamb', 'likes', 'leaves'],
  m: ['The', 'monkey', 'likes', 'milk'],
  n: ['The', 'ninja', 'likes', 'nuts'],
  // R273: an octopus eats oysters/crabs, not onions — and neither is a bank
  // word. The ostrich keeps the 'o' alliteration with food it really eats:
  // ostriches eat fruit, and 'orange' is in the bank ('oranges' resolves
  // to it by the singular rule).
  o: ['The', 'ostrich', 'likes', 'oranges'],
  p: ['The', 'panda', 'likes', 'pears'],
  q: ['The', 'queen', 'likes', 'quilts'],
  r: ['The', 'rabbit', 'likes', 'rice'],
  s: ['The', 'snake', 'likes', 'sun'],
  t: ['The', 'teacher', 'likes', 'tennis'],
  u: ['The', 'unicorn', 'likes', 'umbrellas'],
  v: ['The', 'vet', 'likes', 'vans'],
  w: ['The', 'whale', 'likes', 'water'],
  x: ['I', 'like', 'xylophones'],
  y: ['The', 'yeti', 'likes', 'yogurt'],
  z: ['The', 'zebra', 'likes', 'zigzags'],
};
