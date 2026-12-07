// Picture-card vocabulary labels: a card's `word` of 1–2 words is a word, not a sentence, and the
// game's own word bank may hold the same word (a compound noun). The overlap gate and the deploy
// leak scan both leave these labels out — only on the kinds whose cards name a picture (a
// sentence-match board's cards are sentences), and never a string with an end mark. Every
// sentence field and every longer label stays in.

export function normalizeSentence(text: string): string {
  return text
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const CARD_KEYS = ['choices', 'pairs', 'words'] as const;

const isLabel = (v: unknown): v is string =>
  typeof v === 'string' &&
  !/[.?!]["'”’)\]]*\s*$/.test(v) &&
  normalizeSentence(v).split(' ').length <= 2;

const VOCABULARY_KINDS = new Set(['listen-pick-picture', 'same-initial-sound', 'word-search']);

const hasVocabularyCards = (item: Record<string, unknown>): boolean =>
  VOCABULARY_KINDS.has(item.kind as string) ||
  (item.kind === 'match-pairs' && item.skillId !== 'en-lwb-sentence-match');

/** The item without its vocabulary labels: on a picture-card kind, a card's `word` (`choices[]`,
 * `pairs[]`, `words[]`), the `answers` and the top-level `word` naming one of those cards, each
 * only when 2 words or fewer with no end mark. */
export function withoutCardLabels(item: unknown): unknown {
  if (typeof item !== 'object' || item === null || Array.isArray(item)) return item;
  const out: Record<string, unknown> = { ...item };
  if (!hasVocabularyCards(out)) return item;
  const labels = new Set<string>();
  for (const key of CARD_KEYS) {
    const cards = out[key];
    if (!Array.isArray(cards)) continue;
    out[key] = cards.map((card: unknown) => {
      if (typeof card !== 'object' || card === null || !isLabel((card as { word?: unknown }).word))
        return card;
      const { word, ...rest } = card as { word: string };
      labels.add(word);
      return rest;
    });
  }
  if (Array.isArray(out.answers)) out.answers = out.answers.filter((a: unknown) => !isLabel(a));
  if (isLabel(out.word) && labels.has(out.word)) delete out.word;
  return out;
}
