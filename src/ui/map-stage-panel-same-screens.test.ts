import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { STAGE_PANEL } from './map-stage-list';

// The sheet lays the places out as one row and the script scrolls the chosen one into it: a screen
// that only one of them knows shows a row that starts at the first place, or scrolls a grid.
it('the stage panel of the map is asked for on the same screens by its sheet and its script', () => {
  const sheet = readFileSync(new URL('./map-stages-phone.css', import.meta.url), 'utf8');
  const [first = ''] = [...sheet.matchAll(/@media ([^{]+)\{/g)].map(([, screens = '']) => screens);
  expect(first.replace(/\s+/g, ' ').trim()).toBe(STAGE_PANEL);
});
