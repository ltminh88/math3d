import { describe, expect, it, vi } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { ENGLISH_PACK_CACHE_CONTROL, isEnglishPack } from '../../src/english/english-pack-contract';
import { createPackHandler, type PackSet } from './pack-handler';

const FAKE_SECRET = 'test-only-fake-phrase';
const BOOK_STAGES = {
  cec: ENGLISH_BOOKS.cec.stages,
  look: ENGLISH_BOOKS.look.stages,
  'look-wb': ENGLISH_BOOKS['look-wb'].stages,
};

const item = (word: string) => ({
  kind: 'order-words',
  skillId: 'en-alphabet-order',
  source: 'pack',
  words: ['placeholder', word],
});

const PACKS: PackSet = {
  cec: {
    version: 1,
    book: 'cec',
    stages: {
      '1': { items: [item('one')], images: { p1: 'data:image/webp;base64,AAAA' } },
      '2': { items: [item('two')] },
    },
  },
};

function setup(env: string | null = FAKE_SECRET, packs: PackSet = PACKS) {
  const delay = vi.fn(async (_ms: number) => {});
  const handle = createPackHandler({
    packs,
    bookStages: BOOK_STAGES,
    getPassphrase: () => env ?? undefined,
    delay,
  });
  return { handle, delay };
}

const post = (body: unknown) => ['POST', JSON.stringify(body)] as const;

describe('pack handler', () => {
  it('rejects every method but POST with 405 and an Allow header', async () => {
    const { handle } = setup();
    for (const method of ['GET', 'PUT', 'DELETE', undefined]) {
      const res = await handle(method, undefined);
      expect(res.status).toBe(405);
      expect(res.headers.allow).toBe('POST');
    }
  });

  it('sends no-store and a JSON content type on every response', async () => {
    const { handle } = setup();
    const responses = [
      await handle('GET', undefined),
      await handle(...post({ passphrase: 'wrong', part: 'items' })),
      await handle(...post({ passphrase: FAKE_SECRET, part: 'items' })),
      await handle(...post({ passphrase: FAKE_SECRET, part: 'nope' })),
      await setup(null).handle(...post({ passphrase: 'x', part: 'items' })),
    ];
    for (const res of responses) {
      expect(res.headers['cache-control']).toBe(ENGLISH_PACK_CACHE_CONTROL);
      expect(res.headers['content-type']).toMatch(/^application\/json/);
      expect(() => JSON.parse(res.body)).not.toThrow();
    }
  });

  it('returns 200 with every stage item of the book (book absent = cec)', async () => {
    const { handle, delay } = setup();
    const res = await handle(...post({ passphrase: FAKE_SECRET, part: 'items' }));
    expect(res.status).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.ok).toBe(true);
    expect(isEnglishPack(body.pack)).toBe(true);
    expect(body.pack.book).toBe('cec');
    expect(body.pack.items.map((i: { words: string[] }) => i.words[1])).toEqual(['one', 'two']);
    expect(body.pack.itemStages).toEqual([1, 2]);
    expect(delay).not.toHaveBeenCalled();
  });

  it('returns one stage of images for part images', async () => {
    const { handle } = setup();
    const res = await handle(...post({ passphrase: FAKE_SECRET, part: 'images', stage: 1 }));
    expect(res.status).toBe(200);
    const { pack } = JSON.parse(res.body);
    expect(isEnglishPack(pack)).toBe(true);
    expect(pack).toEqual({
      version: 1,
      book: 'cec',
      stage: 1,
      items: [],
      images: { p1: 'data:image/webp;base64,AAAA' },
    });
  });

  it('accepts an already-parsed object body', async () => {
    const { handle } = setup();
    const res = await handle('POST', { passphrase: FAKE_SECRET, part: 'items', book: 'cec' });
    expect(res.status).toBe(200);
  });

  it('delays, then answers 401 on a wrong, empty or different-length passphrase', async () => {
    const { handle, delay } = setup();
    for (const passphrase of ['wrong', '', `${FAKE_SECRET}x`, FAKE_SECRET.toUpperCase()]) {
      const res = await handle(...post({ passphrase, part: 'items' }));
      expect(res.status).toBe(401);
      expect(JSON.parse(res.body)).toEqual({ ok: false, error: 'bad-passphrase' });
    }
    expect(delay).toHaveBeenCalledTimes(4);
    expect(delay.mock.calls.every(([ms]) => ms >= 300)).toBe(true);
  });

  it('answers 400 for a bad body, book, part or stage', async () => {
    const { handle, delay } = setup();
    const bad = [
      ['POST', '{not json'],
      ['POST', JSON.stringify([1])],
      ...[
        { passphrase: 1, part: 'items' },
        { passphrase: FAKE_SECRET },
        { passphrase: FAKE_SECRET, part: 'audio' },
        { passphrase: FAKE_SECRET, part: 'items', book: 'other' },
        { passphrase: FAKE_SECRET, part: 'images' },
        { passphrase: FAKE_SECRET, part: 'images', stage: 0 },
        { passphrase: FAKE_SECRET, part: 'images', stage: 1.5 },
        { passphrase: FAKE_SECRET, part: 'images', stage: '1' },
        { passphrase: FAKE_SECRET, part: 'images', stage: BOOK_STAGES.cec + 1 },
        { passphrase: FAKE_SECRET, part: 'images', book: 'look', stage: BOOK_STAGES.look + 1 },
        { passphrase: FAKE_SECRET, part: 'items', stage: -1 },
      ].map((b) => post(b)),
    ] as const;
    for (const [method, body] of bad) {
      const res = await handle(method, body);
      expect(res.status, String(body)).toBe(400);
    }
    expect(delay).not.toHaveBeenCalled();
  });

  it('accepts the last Look stage (stage ≤ book.stages is per book)', async () => {
    const { handle } = setup(FAKE_SECRET, {
      look: { version: 1, book: 'look', stages: {} },
    });
    const body = { passphrase: FAKE_SECRET, part: 'images', book: 'look', stage: BOOK_STAGES.look };
    const res = await handle(...post(body));
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body).pack.images).toEqual({});
  });

  it('serves the LOOK workbook pack within its own 21 stages', async () => {
    const images = { p1: 'data:image/webp;base64,AAAA' };
    const { handle } = setup(FAKE_SECRET, {
      'look-wb': { version: 1, book: 'look-wb', stages: { '21': { items: [], images } } },
    });
    const ask = (stage: number) =>
      handle(...post({ passphrase: FAKE_SECRET, part: 'images', book: 'look-wb', stage }));
    const res = await ask(21);
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body).pack).toEqual({
      version: 1,
      book: 'look-wb',
      stage: 21,
      items: [],
      images,
    });
    expect(isEnglishPack(JSON.parse(res.body).pack)).toBe(true);
    expect((await ask(22)).status).toBe(400);
  });

  it('answers 503 when the env var is missing or empty', async () => {
    for (const env of [null, '']) {
      const res = await setup(env).handle(...post({ passphrase: '', part: 'items' }));
      expect(res.status).toBe(503);
      expect(JSON.parse(res.body)).toEqual({ ok: false, error: 'pack-unavailable' });
    }
  });

  it("answers 503 when the asked book's pack is absent", async () => {
    const { handle } = setup();
    const res = await handle(...post({ passphrase: FAKE_SECRET, part: 'items', book: 'look' }));
    expect(res.status).toBe(503);
  });

  it('never puts the passphrase in a response', async () => {
    const { handle } = setup();
    const res = await handle(...post({ passphrase: `${FAKE_SECRET}-typo`, part: 'items' }));
    expect(res.body).not.toContain(FAKE_SECRET);
  });
});
