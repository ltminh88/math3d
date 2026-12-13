// The band threshold lives twice: ISLAND_BAND_MIN_HEIGHT for every
// script reader and the same number in island-band.css's media query,
// which CSS cannot import. This pins the stylesheet copy to the
// constant, so editing one side alone goes red here. The stylesheet
// is read from disk because vitest stubs CSS imports to empty strings.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bandMediaQuery } from '../shared/english-level-framing';
import { ISLAND_BAND_MIN_HEIGHT } from './island-band';

const bandCss = readFileSync(new URL('./island-band.css', import.meta.url), 'utf8');

describe('the island band threshold in the stylesheet', () => {
  it('island-band.css carries exactly the script media query', () => {
    expect(bandCss).toContain(`@media ${bandMediaQuery(ISLAND_BAND_MIN_HEIGHT)}`);
  });
});
