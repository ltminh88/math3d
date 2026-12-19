// Overlap check: no own string in src/english/content/** may equal a pack
// sentence, nor contain a pack sentence of 3+ words (on word boundaries).
// Both sides are normalized (case, punctuation incl. curly quotes, hyphen as a
// space, whitespace; non-ASCII letters kept). A sentence needs a space AND at
// least one word longer than one character: a run of single letters or
// digits ("c-a-t" → "c a t", "a b c", "1 2 3") is not a sentence on either
// side, so it never overlaps. A real sentence that merely contains a
// one-letter word ("I am a boy", "this is the letter b") still is one, and
// the 3+-word containment rule still catches it. Own sentences are read from
// the source text — quoted string literals plus string arrays joined with spaces
// (word-order sentences) — so no content module has to be imported. Results
// name file:line only. A picture card's vocabulary label of 1–2 words (`choices[].word`,
// `pairs[].word`, `words[].word`, `answers`) is a word, not a sentence: it is not checked, so a
// compound noun the word bank also has does not fail the gate.
// Known gaps: strings built at runtime (concatenation, `${}` templates,
// helpers that assemble words) are not seen; a literal spanning a line break
// or split across several literals is read piecewise; a 2-word pack sentence
// is only caught on exact equality; paraphrase is never detected.

import { normalizeSentence, withoutCardLabels } from './pack-card-labels';
import type { LocalPackFile } from './pack-handler';
import { collectLeaves } from './pack-leak-scan';

export { normalizeSentence };

/** A normalized string is a sentence when it has a space and at least one word
 *  longer than one character — a run of single letters or digits is a
 *  letter-pick, not a sentence. */
const isSentence = (normalized: string): boolean =>
  normalized.includes(' ') && normalized.split(' ').some((w) => w.length > 1);

/** Normalized multi-word sentences of a pack (content fields and joined arrays). */
export function packSentences(pack: LocalPackFile): string[] {
  const leaves = new Set<string>();
  for (const stage of Object.values(pack.stages))
    for (const item of stage.items)
      collectLeaves(withoutCardLabels(item), leaves, undefined, undefined, true);
  return [...new Set([...leaves].map(normalizeSentence))].filter(isSentence);
}

const LITERAL = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\`[^\`$]*\``;
const LITERAL_RE = new RegExp(LITERAL, 'g');
const ARRAY_RE = new RegExp(
  String.raw`\[\s*(?:${LITERAL})(?:\s*,\s*(?:${LITERAL}))+\s*,?\s*\]`,
  'g',
);

const unquote = (literal: string): string => literal.slice(1, -1).replace(/\\(.)/g, '$1');

const lineAt = (text: string, index: number): number => text.slice(0, index).split('\n').length;

export interface SourceSentence {
  readonly sentence: string;
  readonly line: number;
}

/** Own sentences of one source file, normalized, each with its 1-based line. */
export function extractSourceSentences(source: string): SourceSentence[] {
  // Blank comment-only lines (keeping line numbers): apostrophes in prose
  // comments would otherwise pair up as bogus literals.
  const code = source.replace(/^[ \t]*(\/\/|\/\*|\*).*$/gm, '');
  const out: SourceSentence[] = [];
  const push = (raw: string, index: number) => {
    const sentence = normalizeSentence(raw);
    if (isSentence(sentence)) out.push({ sentence, line: lineAt(code, index) });
  };
  for (const m of code.matchAll(LITERAL_RE)) push(unquote(m[0]), m.index);
  for (const m of code.matchAll(ARRAY_RE)) {
    const words = [...m[0].matchAll(LITERAL_RE)].map((w) => unquote(w[0]));
    push(words.join(' '), m.index);
  }
  return out;
}

export interface OverlapHit {
  readonly file: string;
  readonly line: number;
}

/** Content locations (file → source text) whose string equals or contains a pack sentence. */
export function findSentenceOverlaps(
  packNormalized: readonly string[],
  files: Readonly<Record<string, string>>,
): OverlapHit[] {
  const pack = new Set(packNormalized);
  const long = packNormalized.filter((p) => p.split(' ').length >= 3).map((p) => ` ${p} `);
  const matches = (own: string): boolean =>
    pack.has(own) || long.some((p) => ` ${own} `.includes(p));
  const hits: OverlapHit[] = [];
  for (const [file, source] of Object.entries(files)) {
    const lines = new Set<number>();
    for (const { sentence, line } of extractSourceSentences(source)) {
      if (matches(sentence)) lines.add(line);
    }
    for (const line of [...lines].sort((a, b) => a - b)) hits.push({ file, line });
  }
  return hits;
}
