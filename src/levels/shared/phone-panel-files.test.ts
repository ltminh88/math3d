// The phone panel sheets and the field stage stay under the file-size rule, so
// the next phone fix has somewhere to go.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FILES = [
  'src/levels/field/field-stage.ts',
  'src/levels/field/field-equation-label-room.ts',
  'src/levels/shared/reasoning-round-compact.css',
  'src/levels/shared/reasoning-round-answer-rows.css',
];

describe('phone panel files', () => {
  it('stay under 200 lines', () => {
    for (const file of FILES) {
      const lines = readFileSync(file, 'utf8').split('\n').length - 1;
      expect(lines, file).toBeLessThan(200);
    }
  });
});
