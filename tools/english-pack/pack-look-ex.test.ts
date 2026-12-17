// The extra book as a pack book: the handler serves its 57 stages and refuses
// stage 58, the dummy pack validates, and the emitted function carries its
// stage count.
import { describe, expect, it, vi } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { buildDummyPack } from './dummy-pack';
import { isPackBook, PACK_BOOKS } from './local-pack-files';
import { validateLocalPack } from './local-pack-validation';
import { createPackHandler, type PackSet } from './pack-handler';
import { renderPackFunctionSource } from './render-pack-function';

const SECRET = 'placeholder-passphrase';

const PACKS: PackSet = {
  'look-ex': {
    version: 1,
    book: 'look-ex',
    stages: {
      '57': {
        items: [
          {
            kind: 'sentence-builder',
            skillId: 'en-lwb-sentence-builder',
            source: 'pack',
            cards: ['Zibbet', 'hugs', 'quokka57'],
            picture: 'img:look-ex-57-dummy1',
            showPicture: true,
          },
        ],
        images: { 'look-ex-57-dummy1': 'data:image/webp;base64,AAAA' },
      },
    },
  },
};

function setup() {
  return createPackHandler({
    packs: PACKS,
    bookStages: {
      cec: ENGLISH_BOOKS.cec.stages,
      look: ENGLISH_BOOKS.look.stages,
      'look-wb': ENGLISH_BOOKS['look-wb'].stages,
      'look-ex': ENGLISH_BOOKS['look-ex'].stages,
    },
    getPassphrase: () => SECRET,
    delay: vi.fn(async (_ms: number) => {}),
  });
}

const post = (body: unknown) => ['POST', JSON.stringify(body)] as const;

describe('extra-book pack', () => {
  it('is a pack book with 57 stages', () => {
    expect(PACK_BOOKS).toContain('look-ex');
    expect(isPackBook('look-ex')).toBe(true);
    expect(ENGLISH_BOOKS['look-ex'].stages).toBe(57);
  });

  it('handler refuses stage 58 and serves stage 57', async () => {
    const handle = setup();
    const refused = await handle(
      ...post({ book: 'look-ex', part: 'images', stage: 58, passphrase: SECRET }),
    );
    expect(refused.status).toBe(400);
    const served = await handle(
      ...post({ book: 'look-ex', part: 'images', stage: 57, passphrase: SECRET }),
    );
    expect(served.status).toBe(200);
    const items = await handle(...post({ book: 'look-ex', part: 'items', passphrase: SECRET }));
    expect(items.status).toBe(200);
    expect(JSON.parse(items.body).pack.itemStages).toEqual([57]);
  });

  it('dummy pack validates and ends at stage 57', () => {
    const dummy = buildDummyPack('look-ex');
    expect(Object.keys(dummy.stages)).toContain('57');
    expect(validateLocalPack(dummy, 'look-ex')).toEqual([]);
  });

  it('emitted function carries the extra book stage count', () => {
    expect(renderPackFunctionSource(PACKS)).toContain('"look-ex":57');
  });
});
