// What the voice is given to say. It murmurs for a tenth of a second before the first sound it
// makes: nobody hears that before a sentence, but it turned "eat" into "meet" and "fox" into
// "vox". And a few sentences ended in a hiss, so "mirror" sounded like "mirrors".
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  type ClipItem,
  clipIdFor,
  type Manifest,
  planClips,
  textHash,
  ttsTextFor,
} from './generate-clips.mjs';
import { LEAD_IN, SENTENCES_BEHIND_LEAD_IN, saidAs } from './said-aloud.mjs';

function read<T>(file: string): T {
  return JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as T;
}

const listed = ['items.json', 'items-look.json'].flatMap((file) => read<ClipItem[]>(file));

describe('what the voice is given to say', () => {
  it('is a lead-in and the word, for a word, a phrase and the name of a letter', () => {
    expect(saidAs('eat.')).toBe(`${LEAD_IN}eat.`);
    expect(saidAs('ride a bike.')).toBe(`${LEAD_IN}ride a bike.`);
    expect(saidAs(ttsTextFor({ text: 't', kind: 'letter' }))).toBe(`${LEAD_IN}tee.`);
    expect(saidAs('TV.')).toBe(`${LEAD_IN}TV.`);
  });

  it('is the sentence alone, for a sentence', () => {
    expect(saidAs('This is a cat.')).toBe('This is a cat.');
    expect(saidAs('What is this? It is a cat.')).toBe('What is this? It is a cat.');
  });

  it('is the lead-in too, for a sentence that sounded wrong alone', () => {
    expect(saidAs('I look in the mirror.')).toBe(`${LEAD_IN}I look in the mirror.`);
  });

  it('has the names of A and H, which the voice reads as "eye" and "ich"', () => {
    expect(saidAs(ttsTextFor({ text: 'a', kind: 'letter' }))).toBe(`${LEAD_IN}[ay](/ˈA/).`);
    expect(saidAs(ttsTextFor({ text: 'h', kind: 'letter' }))).toBe(`${LEAD_IN}[aych](/ˈAʧ/).`);
    expect(saidAs('A is for apple.')).toBe('[A](/ˈA/) is for apple.');
    expect(saidAs('H is for hat.')).toBe('H is for hat.');
  });

  it('has an "igloo" that does not end like "glow"', () => {
    expect(saidAs('igloo.')).toBe(`${LEAD_IN}[igloo](/ˈɪɡlˌu/).`);
  });

  it('has "read" as it is said today, not as it was said yesterday', () => {
    expect(saidAs('Then I read a book in bed.')).toBe('Then I [read](/ɹˈid/) a book in bed.');
    expect(saidAs('We read our books.')).toBe('We [read](/ɹˈid/) our books.');
    expect(saidAs("Let's read a book.")).toBe("Let's read a book.");
    const read = listed.filter((item) => /\b(I|We) read\b/.test(item.text));
    expect(read.every((item) => saidAs(ttsTextFor(item)).includes('/ɹˈid/'))).toBe(true);
    expect(read.length).toBeGreaterThan(5);
  });

  it('holds the t of "can\'t", which the voice swallows before "a"', () => {
    expect(saidAs("What can't a pig do? A pig can't fly.")).toBe(
      "What [can't](/kˈæntt/) a pig do? A pig can't fly.",
    );
  });

  it('tells words from sentences for everything that is recorded', () => {
    const wrong = listed.filter((item) => {
      const text = ttsTextFor(item);
      const behind = item.kind !== 'sentence' || SENTENCES_BEHIND_LEAD_IN.has(text);
      return saidAs(text).startsWith(LEAD_IN) !== behind;
    });
    expect(wrong.map((item) => item.text)).toEqual([]);
    expect(listed.length).toBeGreaterThan(3000);
  });

  it('names no sentence that is not recorded', () => {
    const texts = new Set(listed.map(ttsTextFor));
    expect([...SENTENCES_BEHIND_LEAD_IN].filter((text) => !texts.has(text))).toEqual([]);
  });
});

describe('a recording made before', () => {
  it.each([
    ['eat', 'word', '3525511eaf29'],
    ['cat', 'word', '1fd6647cab41'],
  ] as const)('of "%s" is made again', (text, kind, hash) => {
    const plan = planClips([{ text, kind }], { clips: { [text]: { text, hash } } }, '/nowhere');
    expect(plan[0]?.hash).not.toBe(hash);
  });

  it('of a sentence that was fine keeps its name', () => {
    // sha256 of "af_heart|0.9|This is a cat.", the name the sentence has had from the start.
    expect(textHash('This is a cat.')).toBe('f4d5e9a49c79');
  });

  it.each([
    ['items.json', 'clips.json'],
    ['items-look.json', 'clips-look.json'],
  ])('of %s was made of the words the voice is given now', (items, clips) => {
    const recorded = read<Manifest>(clips).clips;
    const stale = read<ClipItem[]>(items).filter(
      (item) => recorded[clipIdFor(item)]?.hash !== textHash(ttsTextFor(item)),
    );
    expect(stale.map((item) => item.text)).toEqual([]);
  });
});
