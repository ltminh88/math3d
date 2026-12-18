// Book-pack request handler for `POST /api/english-pack`. Self-contained on
// purpose: emit-pack-function.mjs strips the types and inlines this file into
// the Vercel function, so it may import only `node:crypto` and must use only
// erasable TypeScript syntax. It never logs and never echoes the request body.
import { createHash, timingSafeEqual } from 'node:crypto';

export type PackBookId = 'cec' | 'look' | 'look-wb' | 'look-ex';

/** One stage of a local pack file: its items and its (optional) image part. */
export interface PackStageSource {
  readonly items: readonly unknown[];
  readonly images?: Readonly<Record<string, string>>;
}

/** A local pack file (`.english-pack/pack-<book>.json`), keyed by stage "1".."N". */
export interface LocalPackFile {
  readonly version: 1;
  readonly book: PackBookId;
  readonly stages: Readonly<Record<string, PackStageSource>>;
}

export type PackSet = Partial<Record<PackBookId, LocalPackFile>>;

export interface PackHandlerOptions {
  readonly packs: PackSet;
  readonly bookStages: Readonly<Partial<Record<PackBookId, number>>>;
  /** Reads the passphrase env var at request time. */
  readonly getPassphrase: () => string | undefined;
  readonly delay?: (ms: number) => Promise<void>;
  readonly failureDelayMs?: number;
}

export interface PackHttpResult {
  readonly status: number;
  readonly headers: Record<string, string>;
  readonly body: string;
}

const BOOKS: readonly string[] = ['cec', 'look', 'look-wb', 'look-ex'];
const PARTS: readonly string[] = ['items', 'images'];
const MAX_PASSPHRASE_LENGTH = 512;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function respond(status: number, payload: unknown, extra: Record<string, string> = {}) {
  return {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extra,
    },
    body: JSON.stringify(payload),
  };
}

const fail = (status: number, error: string, extra?: Record<string, string>) =>
  respond(status, { ok: false, error }, extra);

function parseBody(raw: unknown): Record<string, unknown> | null {
  let value = raw;
  if (raw instanceof Uint8Array) value = new TextDecoder().decode(raw);
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

/** Constant-time compare that is safe for different lengths (compares digests). */
function passphraseMatches(given: string, expected: string): boolean {
  const a = createHash('sha256').update(given, 'utf8').digest();
  const b = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(a, b);
}

function isValidStage(stage: unknown, max: number): boolean {
  return typeof stage === 'number' && Number.isInteger(stage) && stage >= 1 && stage <= max;
}

function stageNumbers(pack: LocalPackFile): number[] {
  return Object.keys(pack.stages)
    .map(Number)
    .sort((a, b) => a - b);
}

export function createPackHandler(options: PackHandlerOptions) {
  const delay = options.delay ?? sleep;
  const failureDelayMs = options.failureDelayMs ?? 400;

  return async function handlePackRequest(
    method: string | undefined,
    rawBody: unknown,
  ): Promise<PackHttpResult> {
    if (method !== 'POST') return fail(405, 'method-not-allowed', { allow: 'POST' });
    const body = parseBody(rawBody);
    if (!body) return fail(400, 'bad-request');
    const book = body.book === undefined ? 'cec' : body.book;
    const { part, stage, passphrase } = body;
    if (typeof book !== 'string' || !BOOKS.includes(book)) return fail(400, 'bad-request');
    if (typeof part !== 'string' || !PARTS.includes(part)) return fail(400, 'bad-request');
    if (typeof passphrase !== 'string' || passphrase.length > MAX_PASSPHRASE_LENGTH)
      return fail(400, 'bad-request');
    const bookId = book as PackBookId;
    const maxStage = options.bookStages[bookId] ?? 0;
    if (part === 'images' && !isValidStage(stage, maxStage)) return fail(400, 'bad-request');
    if (stage !== undefined && !isValidStage(stage, maxStage)) return fail(400, 'bad-request');

    const expected = options.getPassphrase();
    if (!expected) return fail(503, 'pack-unavailable');
    if (!passphraseMatches(passphrase, expected)) {
      await delay(failureDelayMs);
      return fail(401, 'bad-passphrase');
    }
    const pack = options.packs[bookId];
    if (!pack) return fail(503, 'pack-unavailable');

    if (part === 'images') {
      const images = pack.stages[String(stage)]?.images ?? {};
      return respond(200, {
        ok: true,
        pack: { version: 1, book: bookId, stage, items: [], images },
      });
    }
    const items: unknown[] = [];
    const itemStages: number[] = [];
    for (const s of stageNumbers(pack)) {
      for (const item of pack.stages[String(s)]?.items ?? []) {
        items.push(item);
        itemStages.push(s);
      }
    }
    return respond(200, { ok: true, pack: { version: 1, book: bookId, items, itemStages } });
  };
}
