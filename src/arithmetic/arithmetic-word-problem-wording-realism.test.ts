// The words of the arithmetic word problems: crayons are "cây bút sáp"; a rows story asks
// how many things were lined up, with the story's own verb; and a class, being its own
// pupils, gives its things to children in the highlands instead of handing them out "to
// its pupils"; and in English a plate story puts the things on the plates. Every
// expectation is written by hand. Seeds 0–1999 × tiers 1–3, Vietnamese and English.
import { describe, expect, it } from 'vitest';
import {
  inLanguage,
  nameOf,
  nounOf,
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
});
