// Blocking realism sweep for the measurement / money / fraction / number /
// geometry stories: amounts and wordings must match the real world a child
// knows (a thread is at least 10 cm, a packet at least 30 g, a class has
// 24–40 children, a price says "each", nobody is asked as "bạn" when a named
// friend receives…). 3 tiers × 600 seeds per skill, checked on the story
// params and on the rendered Vietnamese text.
import { describe, expect, it } from 'vitest';
import { renderFractionPrompt } from '../fractions/fraction-strings';
import { renderGeometryPrompt } from '../geometry/geometry-strings';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { renderMeasurementPrompt } from '../measurement/measurement-strings';
import { renderMoneyPrompt } from '../money/money-strings';
import { renderNumbersPrompt } from '../numbers/numbers-strings';
import type { PromptRef } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';

const SEEDS = 600;
const TIERS: SkillTier[] = [1, 2, 3];
const MM: Record<string, number> = { mm: 1, cm: 10, dm: 100, m: 1000 };
const BIG_FRUIT = new Set(['i:apple', 'i:orange', 'i:banana', 'i:mango']);

type Render = (prompt: PromptRef) => string;

function sweep(
  skill: string,
  render: Render,
  check: (
    add: (bad: string) => void,
    seen: (key: string) => void,
    story: PromptRef,
    asks: PromptRef[],
    text: string,
    askTexts: string[],
    item: ReturnType<typeof itemForSkill>,
  ) => void,
) {
  const wrong = new Set<string>();
  const seenCount = new Map<string, number>();
  for (const tier of TIERS)
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = itemForSkill(skill, mulberry32(seed), tier);
      const asks = item.steps.map((s) => s.prompt);
      check(
        (bad) => wrong.add(`tier ${tier}: ${bad}`),
        (key) => seenCount.set(key, (seenCount.get(key) ?? 0) + 1),
        item.story,
        asks,
        render(item.story),
        asks.map(render),
        item,
      );
    }
  expect([...wrong].sort()).toEqual([]);
  return seenCount;
}

const num = (story: PromptRef, key: string) => Number(story.params?.[key]);
const str = (story: PromptRef, key: string) => String(story.params?.[key]);

describe('everyday realism of measurement, money, fraction, number and geometry stories', () => {
  it('meas-len-add-sub: a thread is at least 10 cm, centimetre stories start at 10 cm', {
    timeout: 20000,
  }, () => {
    const seen = sweep('meas-len-add-sub', renderMeasurementPrompt, (add, mark, story) => {
      mark(story.key);
      if (story.key === 'lenAddStory' || story.key === 'lenSubStory') {
        const aMm = num(story, 'a') * (MM[str(story, 'ua')] ?? 0);
        if (str(story, 'item') === 'i:thread' && aMm < 100) add(`thread ${aMm} mm`);
        if (str(story, 'ua') === 'cm' && num(story, 'a') < 10) add(`cm start ${num(story, 'a')}`);
        const bMm = num(story, 'b') * (MM[str(story, 'ub')] ?? 0);
        if (story.key === 'lenAddStory' && bMm < 50) add(`joined piece ${bMm} mm`);
        if (story.key === 'lenSubStory' && bMm < 30) add(`cut piece ${bMm} mm`);
      }
      if (story.key === 'lenUnitExprMm') {
        if (num(story, 'a') < 100) add(`thread expr a=${num(story, 'a')}`);
        if (num(story, 'b') < 50) add(`thread expr b=${num(story, 'b')}`);
        if (num(story, 'c') < 30) add(`thread expr c=${num(story, 'c')}`);
      }
    });
    expect(seen.get('lenUnitExprMm') ?? 0).toBeGreaterThan(50);
  });

  it('money-wp: two prices each say "mỗi", saving is per day over named days', {
    timeout: 20000,
  }, () => {
    const seen = sweep('money-wp', renderMoneyPrompt, (add, mark, story, _asks, text, askTexts) => {
      mark(story.key);
      if (story.key === 'wpTwoStory' || story.key === 'wpGiftStory') {
        const each = text.split('mỗi').length - 1;
        if (each < 2) add(`${story.key} says mỗi ${each} times: ${text}`);
      }
      if (story.key === 'wpSaveStory') {
        if (!text.startsWith('Mỗi ngày')) add(`save story: ${text}`);
        if (!text.includes('ống heo')) add(`save story names no piggy bank: ${text}`);
        const ask = askTexts[0] ?? '';
        if (!ask.includes(`sau ${num(story, 'count')} ngày`)) add(`save ask: ${ask}`);
      }
    });
    expect(seen.get('wpTwoStory') ?? 0).toBeGreaterThan(50);
    expect(seen.get('wpGiftStory') ?? 0).toBeGreaterThan(50);
    expect(seen.get('wpSaveStory') ?? 0).toBeGreaterThan(50);
  });

  it('money-change-back: a crayon is a cây bút sáp', { timeout: 20000 }, () => {
    let crayons = 0;
    sweep('money-change-back', renderMoneyPrompt, (add, _mark, story, _asks, text) => {
      if (str(story, 'item') === 'i:crayon') {
        crayons++;
        if (!text.includes('cây bút sáp')) add(`crayon wording: ${text}`);
      }
    });
    expect(crayons).toBeGreaterThan(10);
  });

  it('meas-gram-calc: packets are at least 30 g, the used grams are candy from two candy bags', {
    timeout: 20000,
  }, () => {
    const seen = sweep(
      'meas-gram-calc',
      renderMeasurementPrompt,
      (add, mark, story, _asks, text, askTexts) => {
        mark(story.key);
        if (story.key === 'gramTotal' || story.key === 'gramTotalLeft') {
          if (num(story, 'a') < 30) add(`packet a=${num(story, 'a')} g`);
          if (num(story, 'b') < 30) add(`packet b=${num(story, 'b')} g`);
        }
        if (story.key === 'gramTotalLeft') {
          if (str(story, 'x') !== 'i:candyBag' || str(story, 'y') !== 'i:candyBag')
            add(`left story packets ${str(story, 'x')} / ${str(story, 'y')}`);
          if (num(story, 'c') < 30) add(`plate sweets c=${num(story, 'c')} g`);
          if (!text.includes('g kẹo bày ra đĩa')) add(`left story: ${text}`);
          if (!(askTexts[0] ?? '').includes('Cả hai gói kẹo'))
            add(`left first ask: ${askTexts[0]}`);
          const ask = askTexts[askTexts.length - 1] ?? '';
          if (!ask.includes('gam kẹo')) add(`left ask: ${ask}`);
        }
      },
    );
    expect(seen.get('gramTotalLeft') ?? 0).toBeGreaterThan(50);
  });

  it('meas-ml: honey is taken out by the spoonful, 5/10/15 ml at a time', {
    timeout: 20000,
  }, () => {
    const seen = sweep('meas-ml', renderMeasurementPrompt, (add, mark, story, _asks, text) => {
      mark(story.key);
      if (story.key === 'jugPour') {
        if (![5, 10, 15].includes(num(story, 'per'))) add(`spoon ${num(story, 'per')} ml`);
        if (!text.includes('mật ong')) add(`pour story: ${text}`);
        if (!text.includes('Mẹ múc ra')) add(`honey story: ${text}`);
        if (text.includes('cốc')) add(`pour story still pours cups: ${text}`);
      }
    });
    expect(seen.get('jugPour') ?? 0).toBeGreaterThan(50);
  });

  it('meas-area-square: only a tile with short side at least 5 cm is called a tile', {
    timeout: 20000,
  }, () => {
    const seen = sweep('meas-area-square', renderMeasurementPrompt, (add, mark, story) => {
      mark(story.key);
      if (story.key === 'squareFromRectTile') add('rect tile framing still drawn');
      if (story.key === 'squareFromRectPaper') {
        if (num(story, 'a') === 1) mark('squareFromRectPaper1cm');
        const side = Math.sqrt(2 * num(story, 'a') * num(story, 'b'));
        if (!Number.isInteger(side))
          add(`paper pair ${num(story, 'a')}x${num(story, 'b')} not square`);
      }
      if (story.key === 'squareAreaTile' && num(story, 's') < 5)
        add(`square tile side ${num(story, 's')} cm`);
    });
    expect(seen.get('squareFromRectTile') ?? 0).toBe(0);
    expect(seen.get('squareFromRectPaper') ?? 0).toBeGreaterThan(0);
    expect(seen.get('squareFromRectPaper1cm') ?? 0).toBeGreaterThan(0);
    expect(seen.get('squareAreaTile') ?? 0).toBeGreaterThan(0);
  });

  it('meas-temperature-compare: three places ask hottest against coldest', {
    timeout: 20000,
  }, () => {
    const seen = sweep(
      'meas-temperature-compare',
      renderMeasurementPrompt,
      (add, mark, story, _asks, _text, askTexts) => {
        mark(story.key);
        if (story.key === 'tempHotDiff') {
          const ask = askTexts[askTexts.length - 1] ?? '';
          if (!ask.includes('nóng nhất') || !ask.includes('lạnh nhất'))
            add(`three-place ask: ${ask}`);
        }
      },
    );
    expect(seen.get('tempHotDiff') ?? 0).toBeGreaterThan(50);
  });

  it('meas-area-equal: the equal area is the area of each sheet / each shape', {
    timeout: 20000,
  }, () => {
    const seen = sweep(
      'meas-area-equal',
      renderMeasurementPrompt,
      (add, mark, story, _asks, _text, askTexts) => {
        mark(story.key);
        const ask = askTexts[askTexts.length - 1] ?? '';
        if (story.key === 'areaPaperEqual' && !ask.startsWith('Diện tích mỗi mảnh giấy'))
          add(`paper ask: ${ask}`);
        if (story.key === 'areaEqual' && !ask.startsWith('Diện tích mỗi hình'))
          add(`shape ask: ${ask}`);
      },
    );
    expect(seen.get('areaPaperEqual') ?? 0).toBeGreaterThan(20);
    expect(seen.get('areaEqual') ?? 0).toBeGreaterThan(20);
  });

  it('meas-ruler-read / meas-mm-convert: a cup is never measured on a ruler', {
    timeout: 20000,
  }, () => {
    for (const skill of ['meas-ruler-read', 'meas-mm-convert'])
      sweep(skill, renderMeasurementPrompt, (add, _mark, story) => {
        if (str(story, 'item') === 'i:cup') add(`${skill} measures a cup`);
      });
  });

  it('every length form: a button or coin is never "dài …", a crayon is a cây bút sáp', {
    timeout: 60000,
  }, () => {
    const skills = [
      'meas-ruler-read',
      'meas-mm-convert',
      'meas-len-choose-unit',
      'meas-len-compare',
      'meas-len-ladder',
      'meas-len-convert',
      'meas-len-mixed',
      'meas-len-order',
      'meas-len-add-sub',
    ];
    for (const skill of skills)
      sweep(skill, renderMeasurementPrompt, (add, _mark, story, _asks, text, askTexts) => {
        for (const key of ['item', 'x', 'y', 'z']) {
          const v = story.params?.[key];
          if (v === 'i:button' || v === 'i:coin') add(`${skill} ${story.key} names ${v}`);
        }
        for (const t of [text, ...askTexts])
          if (t.replaceAll('cây bút sáp', '').includes('bút sáp'))
            add(`${skill} crayon wording: ${t}`);
      });
  });

  it('meas-gram: the tier-1 packet on the balance weighs at least 30 g', {
    timeout: 20000,
  }, () => {
    let reads = 0;
    sweep(
      'meas-gram',
      renderMeasurementPrompt,
      (add, _mark, story, _asks, _text, _askTexts, item) => {
        if (story.key !== 'balanceRead') return;
        reads++;
        const scene = item.scene as { kind: string; weights?: readonly number[] } | undefined;
        const weights = scene?.kind === 'balance' ? (scene.weights ?? []) : [];
        const grams = weights.reduce((sum, w) => sum + w, 0);
        if (grams < 30) add(`tier-1 packet ${grams} g`);
      },
    );
    expect(reads).toBeGreaterThan(50);
  });

  it('meas-len-choose-unit: the sentence starts with "Chiều dài của"', { timeout: 20000 }, () => {
    const seen = sweep(
      'meas-len-choose-unit',
      renderMeasurementPrompt,
      (add, mark, story, _asks, text) => {
        mark(story.key);
        if (story.key === 'lenChooseObj' && !text.startsWith('Chiều dài của'))
          add(`choose-unit story: ${text}`);
      },
    );
    expect(seen.get('lenChooseObj') ?? 0).toBeGreaterThan(50);
  });

  it('fraction-wp: a class has 24–40 children, a story has pages, one child holds little', {
    timeout: 20000,
  }, () => {
    const seen = sweep(
      'fraction-wp',
      renderFractionPrompt,
      (add, mark, story, _asks, text, askTexts) => {
        mark(story.key);
        if (story.key === 'wpClass' && (num(story, 'count') < 24 || num(story, 'count') > 40))
          add(`class of ${num(story, 'count')}`);
        if (story.key === 'wpRead' && !text.startsWith('Câu chuyện có')) add(`read story: ${text}`);
        if (story.key === 'wpPack' && str(story, 'item') === 'i:cake' && num(story, 'count') > 10)
          add(`wpPack holds ${num(story, 'count')} cakes`);
        if (story.key === 'wpGive' || story.key === 'wpShare') {
          if (str(story, 'item') === 'i:cake') add(`${story.key} gives cakes`);
          if (BIG_FRUIT.has(str(story, 'item')) && num(story, 'count') > 20)
            add(`${story.key} holds ${num(story, 'count')} ${str(story, 'item')}`);
          if (!text.includes('Bình')) add(`${story.key} names no receiver: ${text}`);
          const ask = askTexts[0] ?? '';
          if (!ask.startsWith('Bình được')) add(`${story.key} ask: ${ask}`);
        }
      },
    );
    expect(seen.get('wpClass') ?? 0).toBeGreaterThan(50);
    expect(seen.get('wpRead') ?? 0).toBeGreaterThan(50);
    expect((seen.get('wpGive') ?? 0) + (seen.get('wpShare') ?? 0)).toBeGreaterThan(100);
  });

  it('fraction-of-set-number: nothing alive is split into equal parts', { timeout: 20000 }, () => {
    const seen = sweep('fraction-of-set-number', renderFractionPrompt, (add, mark, story) => {
      mark(story.key);
      if (story.key === 'setNumberStory' && ['i:fish', 'i:chicken'].includes(str(story, 'item')))
        add(`split into parts: ${str(story, 'item')}`);
    });
    expect(seen.get('setNumberStory') ?? 0).toBeGreaterThan(100);
  });

  it('num-expand-100000: An wrote it, so ask whether An wrote it right', { timeout: 20000 }, () => {
    let verdicts = 0;
    sweep('num-expand-100000', renderNumbersPrompt, (add, _mark, _story, asks, _text, askTexts) => {
      asks.forEach((ask, i) => {
        if (ask.key === 'isAnTrue') {
          verdicts++;
          if (askTexts[i] !== 'Bạn An viết đúng hay sai?') add(`verdict ask: ${askTexts[i]}`);
        }
      });
    });
    expect(verdicts).toBeGreaterThan(20);
  });

  it('geo-solid-parts: at most 3 flowers on each vertex', { timeout: 20000 }, () => {
    let vertices = 0;
    sweep('geo-solid-parts', renderGeometryPrompt, (add, _mark, story) => {
      if (story.key === 'decor' && str(story, 'part') === 'i:vertex') {
        vertices++;
        if (num(story, 'per') > 3) add(`${num(story, 'per')} flowers on each vertex`);
      }
    });
    expect(vertices).toBeGreaterThan(20);
  });
});
