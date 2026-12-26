// "She is a singer." is a reading line and "She is a singer" an answer: one recording serves
// both. Listed twice it was evened out twice into one file, and the tool stopped there.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  type ClipItem,
  clipIdFor,
  clipsToRecord,
  planClips,
  textHash,
  ttsTextFor,
} from './generate-clips.mjs';

describe('the clips to record', () => {
  const nothingYet = { clips: {} };

  it('holds a sentence once when it is listed with and without its full stop', () => {
    const plan = planClips(
      [
        { text: 'She is a singer.', kind: 'sentence' },
        { text: 'She is a singer', kind: 'sentence' },
        { text: 'He is a farmer.', kind: 'sentence' },
      ],
      nothingYet,
      '/nowhere',
    );
    expect(plan).toHaveLength(3);
    expect(clipsToRecord(plan).map((clip) => clip.id)).toEqual([
      'she-is-a-singer',
      'he-is-a-farmer',
    ]);
  });

  it.each(['items.json', 'items-look.json'])(
    'no two texts of %s that sound different share a clip',
    (file) => {
      const items = JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')) as ClipItem[];
      const heard = new Map<string, string>();
      for (const item of items) {
        const id = clipIdFor(item);
        const hash = textHash(ttsTextFor(item));
        expect(heard.get(id) ?? hash, `${id}: "${item.text}"`).toBe(hash);
        heard.set(id, hash);
      }
      expect(heard.size).toBeGreaterThan(300);
    },
  );
});
