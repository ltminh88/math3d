// Validates a local pack file (`.english-pack/pack-<book>.json`) before it is
// emitted: the shape the handler serves, every stage key within the book, each
// served part passing `isEnglishPack`, items marked `source: 'pack'`, and each
// response under Vercel Hobby's 4.5 MB body limit (measured as served).
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { isEnglishPack } from '../../src/english/english-pack-contract';
import type { PackBookId } from './pack-handler';

/** Vercel Hobby response body limit (4.5 MB, decimal — the stricter reading). */
export const MAX_RESPONSE_BYTES = 4_500_000;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const servedBytes = (pack: unknown): number =>
  Buffer.byteLength(JSON.stringify({ ok: true, pack }), 'utf8');

/** Returns every problem found (empty = valid). Never prints pack content. */
export function validateLocalPack(value: unknown, book: PackBookId): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ['pack is not an object'];
  if (value.version !== 1) errors.push('version must be 1');
  if (value.book !== book) errors.push(`book must be "${book}"`);
  if (!isRecord(value.stages)) return [...errors, 'stages must be an object keyed by stage'];

  const maxStage = ENGLISH_BOOKS[book].stages;
  const allItems: unknown[] = [];
  for (const [key, stageValue] of Object.entries(value.stages)) {
    const stage = Number(key);
    if (!/^[1-9]\d*$/.test(key) || stage > maxStage) {
      errors.push(`stage key "${key}" is not an integer in 1..${maxStage}`);
      continue;
    }
    if (!isRecord(stageValue) || !Array.isArray(stageValue.items)) {
      errors.push(`stage ${stage}: items must be an array`);
      continue;
    }
    const { items, images } = stageValue;
    if (!isEnglishPack({ version: 1, book, stage, items })) {
      errors.push(`stage ${stage}: items fail isEnglishPack`);
    }
    if (items.some((i) => !isRecord(i) || i.source !== 'pack')) {
      errors.push(`stage ${stage}: every item needs source "pack"`);
    }
    allItems.push(...items);
    if (images === undefined) continue;
    const imagePart = { version: 1, book, stage, items: [], images };
    if (!isEnglishPack(imagePart)) {
      errors.push(`stage ${stage} images: must map names to strings`);
    } else if (servedBytes(imagePart) >= MAX_RESPONSE_BYTES) {
      errors.push(`stage ${stage} images: response ${servedBytes(imagePart)} B ≥ 4.5 MB`);
    }
  }
  const itemsBytes = servedBytes({ version: 1, book, items: allItems });
  if (itemsBytes >= MAX_RESPONSE_BYTES) errors.push(`items: response ${itemsBytes} B ≥ 4.5 MB`);
  return errors;
}
