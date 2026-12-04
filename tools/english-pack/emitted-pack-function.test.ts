// Local check of the emitted Vercel function without deploying: render it with
// the dummy packs into a temp folder, import the .mjs, call its default export
// with fake Node req/res objects and a fake env value set here.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { isEnglishPack } from '../../src/english/english-pack-contract';
import { buildDummyPack } from './dummy-pack';
import { renderPackFunctionSource } from './render-pack-function';

const ENV = 'ENGLISH_PACK_PASSPHRASE';
const FAKE = 'fake-test-value-only';
type NodeHandler = (req: unknown, res: unknown) => Promise<void>;

let dir = '';
let handler: NodeHandler;
const savedEnv = process.env[ENV];

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'emitted-fn-'));
  const file = join(dir, 'english-pack.mjs');
  const packs = {
    cec: buildDummyPack('cec'),
    look: buildDummyPack('look'),
    'look-wb': buildDummyPack('look-wb'),
  };
  writeFileSync(file, renderPackFunctionSource(packs));
  handler = (await import(pathToFileURL(file).href)).default;
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
  if (savedEnv === undefined) delete process.env[ENV];
  else process.env[ENV] = savedEnv;
});

async function call(method: string, body?: unknown, parsedBody = false) {
  const raw = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  const req = Object.assign(Readable.from(raw), { method }, parsedBody ? { body } : {});
  const headers: Record<string, string> = {};
  let text = '';
  const res = {
    statusCode: 0,
    setHeader: (k: string, v: string) => {
      headers[k.toLowerCase()] = v;
    },
    end: (chunk?: string) => {
      text = chunk ?? '';
    },
  };
  await handler(req, res);
  return { status: res.statusCode, headers, json: text ? JSON.parse(text) : null };
}

describe('emitted api/english-pack.mjs', () => {
  it('serves items with the right passphrase (body as stream or pre-parsed)', async () => {
    process.env[ENV] = FAKE;
    for (const parsed of [false, true]) {
      const res = await call('POST', { passphrase: FAKE, part: 'items', book: 'look' }, parsed);
      expect(res.status).toBe(200);
      expect(res.headers['cache-control']).toBe('no-store');
      expect(isEnglishPack(res.json.pack)).toBe(true);
      expect(res.json.pack.items.length).toBeGreaterThan(0);
    }
  });

  it('serves the last stage image part of each book', async () => {
    process.env[ENV] = FAKE;
    for (const book of ['cec', 'look', 'look-wb'] as const) {
      const stage = ENGLISH_BOOKS[book].stages;
      const res = await call('POST', { passphrase: FAKE, part: 'images', book, stage });
      expect(res.status).toBe(200);
      expect(Object.keys(res.json.pack.images).length).toBe(6);
    }
  });

  it('401 wrong, 400 bad book / stage 0 / stage past the book, 405 GET', async () => {
    process.env[ENV] = FAKE;
    expect((await call('POST', { passphrase: 'nope', part: 'items' })).status).toBe(401);
    expect((await call('POST', { passphrase: FAKE, part: 'items', book: 'x' })).status).toBe(400);
    for (const stage of [0, ENGLISH_BOOKS.cec.stages + 1]) {
      const res = await call('POST', { passphrase: FAKE, part: 'images', stage });
      expect(res.status).toBe(400);
    }
    const look = { passphrase: FAKE, part: 'images', book: 'look', stage: 53 };
    expect((await call('POST', look)).status).toBe(400);
    expect((await call('POST', { ...look, book: 'look-wb', stage: 22 })).status).toBe(400);
    const get = await call('GET');
    expect(get.status).toBe(405);
    expect(get.headers.allow).toBe('POST');
  });

  it('503 when the env var is missing', async () => {
    delete process.env[ENV];
    expect((await call('POST', { passphrase: FAKE, part: 'items' })).status).toBe(503);
  });

  it('500 server-error (JSON, no-store) when the body stream errors mid-read', async () => {
    process.env[ENV] = FAKE;
    async function* failing() {
      yield Buffer.from('{"pass');
      throw new Error('socket reset');
    }
    const req = Object.assign(Readable.from(failing()), { method: 'POST' });
    const headers: Record<string, string> = {};
    let text = '';
    const res = {
      statusCode: 0,
      setHeader: (k: string, v: string) => {
        headers[k.toLowerCase()] = v;
      },
      end: (chunk?: string) => {
        text = chunk ?? '';
      },
    };
    await handler(req, res);
    expect(res.statusCode).toBe(500);
    expect(JSON.parse(text)).toEqual({ ok: false, error: 'server-error' });
    expect(headers['cache-control']).toBe('no-store');
    expect(headers['content-type']).toMatch(/^application\/json/);
  });

  it('400 on a non-JSON body', async () => {
    process.env[ENV] = FAKE;
    const req = Object.assign(Readable.from([Buffer.from('{oops')]), { method: 'POST' });
    const res = { statusCode: 0, setHeader: () => {}, end: () => {} };
    await handler(req, res);
    expect(res.statusCode).toBe(400);
  });
});
