import { describe, expect, it } from 'vitest';
import { skillsOfFamily } from '../learning/skill-catalog';
import { stickerName } from './sticker-book-strings';

describe('sticker names', () => {
  it('every geometry skill has a child-facing name, never its raw id', () => {
    for (const id of skillsOfFamily('geometry'))
      expect(stickerName(`sk:${id}`), id).not.toContain(id);
  });
});
