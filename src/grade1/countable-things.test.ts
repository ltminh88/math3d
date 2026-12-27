import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { COUNTABLE_THING_IDS, COUNTABLE_THINGS, thingParam } from './countable-things';
import { renderGrade1Prompt } from './grade1-words';

afterEach(() => setLanguage('vi'));

const one = (id: (typeof COUNTABLE_THING_IDS)[number]): string =>
  renderGrade1Prompt({ key: 'oneThing', params: { thing: thingParam(id) } });

describe('the name of one thing to touch', () => {
  it('is the thing with its classifier, without a number', () => {
    for (const id of COUNTABLE_THING_IDS) expect(one(id)).toBe(COUNTABLE_THINGS[id].vi);
  });

  it('speaks of one in English', () => {
    setLanguage('en');
    const known = [
      '1 apple',
      '1 orange',
      '1 banana',
      '1 strawberry',
      '1 carrot',
      '1 fish',
      '1 cat',
      '1 dog',
      '1 rabbit',
      '1 butterfly',
      '1 bee',
      '1 ball',
      '1 balloon',
      '1 car',
      '1 flower',
      '1 star',
    ];
    expect(COUNTABLE_THING_IDS.map(one)).toEqual(expect.arrayContaining(known));
    // Whatever joins them later loses its s as well: "1 bird", not "1 birds".
    for (const id of COUNTABLE_THING_IDS)
      if (COUNTABLE_THINGS[id].en.endsWith('s')) expect(one(id)).not.toMatch(/s$/);
  });
});
