// The words of the arithmetic word problems: crayons are "cây bút sáp"; a rows story asks
// how many things were lined up, with the story's own verb; and a class, being its own
// pupils, gives its things to children in the highlands instead of handing them out "to
// its pupils"; in English a plate story puts the things on the plates; and a warehouse
// takes its goods in ("nhập") while a school buys ("mua"). Every expectation is written
// by hand. Seeds 0–1999 × tiers 1–3, Vietnamese and English.
import { describe, expect, it } from 'vitest';
import {
  inLanguage,
  nameOf,
  nounOf,
  STORY_SKILLS,
  sweep,
  textsOf,
  whereOf,
  withKeys,
} from './arithmetic-realism-sweep-test-helpers';

const CHILD_NOUN_SKILLS = [
  'add-sub-1000-wp',
  'add-sub-bar-model-wp',
  'mul-2d-1d-wp',
  'div-2d-1d-wp',
] as const;

const GIVE_KEYS = ['wpSubGiveHandout', 'wpTwoStepLeftHandout', 'wpStartUnknownSubHandout'];

const WAREHOUSE = /(?<!\p{L})[Kk]ho(?!\p{L})/u;
const MUA = /(?<!\p{L})mua(?!\p{L})/u;
const BUY = /\b(?:buy|buys|bought|buying)\b/;

describe('arithmetic word problems: wording', () => {
  it('crayons are "cây bút sáp"', () => {
    const crayons = CHILD_NOUN_SKILLS.flatMap((id) =>
      sweep(id).filter((item) => nounOf(item) === 'i:crayon'),
    );
    for (const item of crayons)
      for (const text of textsOf(item)) {
        expect(text, whereOf(item)).not.toMatch(/(?<!cây )bút sáp/);
        if (/bút/.test(text)) expect(text, whereOf(item)).toContain('cây bút sáp');
      }
    expect(crayons.length, 'crayon stories').toBeGreaterThan(500);
  });

  it('a rows story asks how many things were lined up', () => {
    const rows = withKeys(['mul-2d-1d-wp'], ['wpMulRows']);
    for (const item of rows) {
      const [, ask] = textsOf(item);
      expect(ask, whereOf(item)).toMatch(/^Hỏi .+ xếp được tất cả bao nhiêu .+\?$/);
      const [, askEn] = inLanguage('en', () => textsOf(item));
      expect(askEn, `${whereOf(item)} | ${askEn}`).toMatch(
        /^How many .+ does .+ line up in all\?$/,
      );
    }
    expect(rows.length, 'rows stories').toBeGreaterThan(2000);
  });

  it('a class never hands things out to its own pupils; it gives them to children in the highlands', () => {
    const classes = sweep('add-sub-1000-wp').filter((item) => /^o:class_/.test(nameOf(item)));
    let gives = 0;
    for (const item of classes) {
      const vi = textsOf(item).join(' | ');
      const en = inLanguage('en', () => textsOf(item).join(' | '));
      expect(vi, whereOf(item)).not.toMatch(/phát cho học sinh/);
      expect(en, `${whereOf(item)} | ${en}`).not.toMatch(/students/);
      if (!GIVE_KEYS.includes(item.story.key)) continue;
      gives++;
      expect(vi, whereOf(item)).toMatch(/ tặng các bạn vùng cao [\d  ]+ /);
      expect(en, `${whereOf(item)} | ${en}`).toMatch(/ to children in the highlands\b/);
    }
    expect(gives, 'class give stories').toBeGreaterThan(50);
  });

  it('in English a plate story puts the things equally on the plates', () => {
    const plates = withKeys(['div-2d-1d-wp'], ['wpDivPlates']);
    for (const item of plates) {
      const [en] = inLanguage('en', () => textsOf(item));
      expect(en, `${whereOf(item)} | ${en}`).toMatch(/\. .+ puts them equally on \d+ plates\.$/);
    }
    expect(plates.length, 'plate stories').toBeGreaterThan(100);
  });

  it('a warehouse takes its goods in and never buys them', () => {
    const warehouses = STORY_SKILLS.flatMap((id) =>
      sweep(id).filter((item) => WAREHOUSE.test(textsOf(item).join(' | '))),
    );
    for (const item of warehouses) {
      const vi = textsOf(item).join(' | ');
      const en = inLanguage('en', () => textsOf(item).join(' | '));
      expect(vi, whereOf(item)).not.toMatch(MUA);
      expect(en, `${whereOf(item)} | ${en}`).not.toMatch(BUY);
    }
    expect(warehouses.length, 'warehouse stories').toBeGreaterThan(1000);
    const takesIn = withKeys(
      ['mul-3d-1d-wp', 'mul-div-large-wp'],
      ['wpMulThenSubRice', 'wpMulThenSubBooks'],
    );
    for (const item of takesIn) {
      const [story, first] = textsOf(item);
      expect(story, whereOf(item)).toMatch(
        /^Kho (?:sách )?nhập [\d\u202F ]+ (?:đợt gạo|lô sách), /,
      );
      expect(first, whereOf(item)).toMatch(/^Kho (?:sách )?nhập về tất cả bao nhiêu /);
      const [storyEn, firstEn] = inLanguage('en', () => textsOf(item));
      expect(storyEn, `${whereOf(item)} | ${storyEn}`).toMatch(
        /^The (?:book )?warehouse takes in [\d\u202F ]+ (?:batches of rice|lots of books), /,
      );
      expect(firstEn, `${whereOf(item)} | ${firstEn}`).toMatch(
        /^How many .+ did the (?:book )?warehouse take in\?$/,
      );
    }
    expect(takesIn.length, 'warehouse two-step stories').toBeGreaterThan(1000);
  });

  it('a school still buys its books', () => {
    const schools = withKeys(['mul-3d-1d-wp'], ['wpMulThenSubSchool']);
    for (const item of schools) {
      const [story, first] = textsOf(item);
      expect(story, whereOf(item)).toMatch(/^Trường mua [\d\u202F ]+ lô sách, /);
      expect(first, whereOf(item)).toMatch(/^Trường mua về tất cả bao nhiêu /);
      const [storyEn, firstEn] = inLanguage('en', () => textsOf(item));
      expect(storyEn, `${whereOf(item)} | ${storyEn}`).toMatch(
        /^The school buys [\d\u202F ]+ lots /,
      );
      expect(firstEn, `${whereOf(item)} | ${firstEn}`).toMatch(/ did the school buy in all\?$/);
    }
    expect(schools.length, 'school two-step stories').toBeGreaterThan(500);
  });
});
