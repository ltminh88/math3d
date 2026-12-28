// The shapes stages after a hard look at them: a counting picture holds seven to ten pieces and
// never asks for one lone piece, colour and mirroring are no part of a question, a square is
// never named with a rectangle beside it, and no thing's name gives its shape away.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { renderGrade1Prompt } from '../grade1-words';
import { countShapes } from './count-shapes';
import { SHAPE_OBJECTS } from './flat-shape-forms';
import { pickTheShape } from './pick-the-shape';
import { PICTURE_WIDTH, SHAPE_PICTURES } from './shape-pictures';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const counted = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: countShapes(mulberry32(seed), tier) })),
);
const picked = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: pickTheShape(mulberry32(seed), tier) })),
);

interface CountScene {
  readonly picture: string;
  readonly asked: string;
  readonly pieces?: readonly number[];
  readonly seed?: number;
  readonly palette?: number;
  readonly flipped?: boolean;
}
const sceneOf = (item: (typeof counted)[number]['item']): CountScene =>
  item.scene as unknown as CountScene;
const presentOf = (scene: CountScene) => {
  const picture = SHAPE_PICTURES.find((one) => one.id === scene.picture);
  if (!picture) throw new Error(`no picture ${scene.picture}`);
  return (scene.pieces ?? []).map((i) => picture.pieces[i] as (typeof picture.pieces)[number]);
};
const countAsked = (scene: CountScene): number =>
  presentOf(scene).filter((piece) => piece.shape === scene.asked).length;

afterEach(() => setLanguage('vi'));

describe('a picture built of shapes, counted', () => {
  it('holds seven to twelve pieces, three to six of them coming and going', () => {
    expect(SHAPE_PICTURES.length).toBeGreaterThanOrEqual(8);
    for (const picture of SHAPE_PICTURES) {
      expect(picture.pieces.length, picture.id).toBeGreaterThanOrEqual(7);
      expect(picture.pieces.length, picture.id).toBeLessThanOrEqual(12);
      const optional = picture.pieces.filter((piece) => (piece as { optional?: boolean }).optional);
      expect(optional.length, picture.id).toBeGreaterThanOrEqual(3);
      expect(optional.length, picture.id).toBeLessThanOrEqual(6);
    }
    // Narrower than the counting pictures, so a piece stays over 56 px on a low iPad window.
    expect(PICTURE_WIDTH).toBeLessThanOrEqual(560);
  });

  it('shows seven to ten pieces and asks for two to four, then three to six', () => {
    for (const { item, tier, seed } of counted) {
      const scene = sceneOf(item);
      expect(scene.pieces, `${tier} ${seed}`).toBeDefined();
      expect(presentOf(scene).length, `${tier} ${seed}`).toBeGreaterThanOrEqual(7);
      expect(presentOf(scene).length, `${tier} ${seed}`).toBeLessThanOrEqual(10);
      const count = countAsked(scene);
      expect(count, `${tier} ${seed}`).toBeGreaterThanOrEqual(tier === 1 ? 2 : 3);
      expect(count, `${tier} ${seed}`).toBeLessThanOrEqual(tier === 1 ? 4 : 6);
      const [step] = item.steps;
      if (step?.kind === 'number') expect(step.answer, `${tier} ${seed}`).toBe(count);
      else if (step?.kind === 'choice')
        expect(step.options.find((o) => o.correct)?.label.params?.n, `${tier} ${seed}`).toBe(count);
    }
  });

  it('keeps colour and mirroring in the seed, out of the fingerprint', () => {
    for (const { item } of counted) {
      const scene = sceneOf(item);
      expect(scene.palette).toBeUndefined();
      expect(scene.flipped).toBeUndefined();
      expect(typeof scene.seed).toBe('number');
    }
    const [first] = counted;
    if (!first) throw new Error('no items');
    const recoloured = {
      ...first.item,
      scene: { ...(first.item.scene as object), seed: 987654 },
    };
    expect(itemFingerprint(recoloured as never)).toBe(itemFingerprint(first.item));
    const met = (tiers: readonly number[]): number =>
      new Set(
        counted
          .filter(({ tier }) => tiers.includes(tier))
          .slice(0, 200 * tiers.length)
          .map(({ item }) => itemFingerprint(item)),
      ).size;
    expect(met([1])).toBeGreaterThanOrEqual(48);
    expect(met([2, 3])).toBeGreaterThanOrEqual(48);
  });

  it('does not always put the answer in the middle, and sometimes counts rectangles in', () => {
    let middle = 0;
    let choices = 0;
    let countedIn = 0;
    for (const { item } of counted) {
      const [step] = item.steps;
      if (step?.kind !== 'choice') continue;
      choices++;
      const offered = step.options.map((o) => Number(o.label.params?.n)).sort((a, b) => a - b);
      const right = Number(step.options.find((o) => o.correct)?.label.params?.n);
      if (right === offered[1]) middle++;
      const scene = sceneOf(item);
      const rectangles = presentOf(scene).filter((p) => p.shape === 'rectangle').length;
      if (scene.asked === 'square' && rectangles > 0 && offered.includes(right + rectangles))
        countedIn++;
    }
    expect(choices).toBeGreaterThan(0);
    expect(middle / choices).toBeLessThanOrEqual(0.5);
    expect(countedIn).toBeGreaterThan(0);
  });

  it('tells the child to find the asked shape, in both languages', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item, tier } of counted.slice(0, 120)) {
        const [look, plan] = item.hints[0] ?? [];
        const lookWords = renderGrade1Prompt(look ?? { key: '' });
        const planWords = renderGrade1Prompt(plan ?? { key: '' });
        if (tier === 3) {
          expect(planWords).toMatch(language === 'vi' ? /^Chỉ đếm/ : /^Count only/);
        } else {
          expect(lookWords).toMatch(language === 'vi' ? /^Tìm từng/ : /^Find each/);
        }
      }
      expect(renderGrade1Prompt({ key: 'guide23' })).toBe(
        language === 'vi'
          ? 'Chạm vào đúng hình cần đếm, rồi chọn số nhé.'
          : 'Tap the shapes to count, then pick the number.',
      );
    }
  });
});

describe('naming a shape and the shape of a thing', () => {
  it('never offers rectangle as the name of a square', () => {
    for (const { item } of picked) {
      if (item.story.key === 'whichShape') continue;
      const [step] = item.steps;
      if (step?.kind !== 'choice') continue;
      const right = step.options.find((o) => o.correct);
      if (right?.label.key === 'pickSquare')
        expect(step.options.map((o) => o.label.key)).not.toContain('pickRectangle');
    }
    // Picking a square among drawings still stands a rectangle beside it.
    const pickingSquare = picked.filter(
      ({ item }) =>
        item.story.key === 'whichShape' && String(item.story.params?.shape).includes('Square'),
    );
    expect(pickingSquare.length).toBeGreaterThan(0);
  });

  it("never lets a thing's name contain its shape, in either language", () => {
    const shapeWords = {
      vi: ['tam giác', 'vuông', 'chữ nhật', 'hình tròn'],
      en: ['triangle', 'square', 'rectangle', 'circle'],
    } as const;
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const thing of SHAPE_OBJECTS) {
        const key = `object${thing.id.replace(/(^|-)(.)/g, (_a, _d, c: string) => c.toUpperCase())}`;
        const name = renderGrade1Prompt({ key }).toLowerCase();
        for (const word of shapeWords[language])
          expect(name, `${language} ${thing.id}`).not.toContain(word);
      }
    }
    setLanguage('vi');
    expect(renderGrade1Prompt({ key: 'objectFlag' })).toBe('Lá cờ trong tranh');
    expect(renderGrade1Prompt({ key: 'objectRoadSign' })).toBe('Biển báo trong tranh');
  });

  it('asks after the outline of a thing, not the question again', () => {
    const things = picked.filter(({ item }) => item.story.key === 'objectShape');
    expect(things.length).toBeGreaterThan(50);
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of things.slice(0, 30)) {
        const plan = item.hints[0]?.[1];
        expect(renderGrade1Prompt(plan ?? { key: '' })).toBe(
          language === 'vi'
            ? 'Đường bao quanh có mấy cạnh thẳng, hay là một đường cong?'
            : 'How many straight sides go round it, or is it one curve?',
        );
      }
    }
  });
});
