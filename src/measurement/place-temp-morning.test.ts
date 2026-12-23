import { describe, expect, it } from 'vitest';
import { PLACE_TEMP } from './measurement-ranges';

describe('place temperatures', () => {
  it('a Ha Noi morning stays within 10 to 32 degrees', () => {
    expect(PLACE_TEMP['Hà Nội']).toEqual([10, 32]);
  });
});
