// Overlap check: no own sentence in src/english/content/** may equal a pack
// sentence. Both sides are normalized (case, punctuation, curly quotes,
// whitespace). Own sentences are read from the source text — quoted string
// literals plus string arrays joined with spaces (word-order sentences) — so
// no content module has to be imported. Results name file:line only.
import type { LocalPackFile } from './pack-handler';
import { collectLeaves } from './pack-leak-scan';

export function normalizeSentence(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const isSentence = (normalized: string): boolean => normalized.includes(' ');

/** Normalized multi-word sentences of a pack (content fields and joined arrays). */
export function packSentences(pack: LocalPackFile): string[] {
  const leaves = new Set<string>();
  for (const stage of Object.values(pack.stages)) collectLeaves(stage.items, leaves);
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

/** Content locations (file → source text) whose sentence equals a pack sentence. */
export function findSentenceOverlaps(
  packNormalized: readonly string[],
  files: Readonly<Record<string, string>>,
): OverlapHit[] {
  const pack = new Set(packNormalized);
  const hits: OverlapHit[] = [];
  for (const [file, source] of Object.entries(files)) {
    const lines = new Set<number>();
    for (const { sentence, line } of extractSourceSentences(source)) {
      if (pack.has(sentence)) lines.add(line);
    }
    for (const line of [...lines].sort((a, b) => a - b)) hits.push({ file, line });
  }
  return hits;
}
