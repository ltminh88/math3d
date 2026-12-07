import { describe, expect, it } from 'vitest';
import { lookWordByName } from './look-units';
import { LOOK_VERB_SENSES, verbSenseGloss } from './look-verb-senses';

describe('LOOK_VERB_SENSES', () => {
  it('only covers bank words, with a verb gloss unlike the bank noun gloss', () => {
    for (const [word, vi] of Object.entries(LOOK_VERB_SENSES)) {
      const bank = lookWordByName(word);
      expect(bank, word).toBeDefined();
      expect(vi).not.toBe(bank?.gloss);
    }
  });

  it('picks the verb sense after a subject or a modal', () => {
    expect(verbSenseGloss('cook', 'Yes, I can. Can you cook')).toBe('nấu ăn');
    expect(verbSenseGloss('fish', 'Can you fish?')).toBe('câu cá');
    expect(verbSenseGloss('cook', 'She cooks rice.')).toBe('nấu ăn');
  });

  it('keeps the noun sense elsewhere', () => {
    for (const text of [
      "She's a cook.",
      'Who is a cook?',
      'artist, singer, cook',
      "I don't like fish.",
      "There aren't any fish.",
      'We eat the fish for lunch.',
    ]) {
      expect(verbSenseGloss('cook', text), text).toBeUndefined();
      expect(verbSenseGloss('fish', text), text).toBeUndefined();
    }
    expect(verbSenseGloss('swim', 'Can you swim?')).toBeUndefined();
  });
});
