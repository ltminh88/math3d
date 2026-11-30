import { describe, expect, it } from 'vitest';
import { PLACEMENT_BY_ID } from './cosmetic-anchors';
import {
  COSMETIC_CATALOG,
  COSMETIC_ID_PATTERN,
  COSMETIC_SLOTS,
  cosmeticById,
} from './cosmetic-catalog';
import { cosmeticName } from './shop-strings';
import { mergeParts } from './vertex-color-parts';

describe('cosmetic catalog', () => {
  it('has 18 VLM, 16 avatar and 18 decor items, with unique ids the server accepts', () => {
    expect(COSMETIC_SLOTS).toEqual(['vlm-outfit', 'avatar-outfit', 'village-decor']);
    expect(COSMETIC_CATALOG.filter((item) => item.slot === 'vlm-outfit')).toHaveLength(18);
    expect(COSMETIC_CATALOG.filter((item) => item.slot === 'avatar-outfit')).toHaveLength(16);
    expect(COSMETIC_CATALOG.filter((item) => item.slot === 'village-decor')).toHaveLength(18);
    const ids = COSMETIC_CATALOG.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(COSMETIC_ID_PATTERN);
      expect(cosmeticById(id)?.id).toBe(id);
    }
    expect(cosmeticById('unknown')).toBeUndefined();
  });

  it('agrees with the placement table the save code and migration read (phase 23)', () => {
    expect(Object.keys(PLACEMENT_BY_ID).sort()).toEqual(
      COSMETIC_CATALOG.map((item) => item.id).sort(),
    );
    for (const item of COSMETIC_CATALOG) {
      const placement = PLACEMENT_BY_ID[item.id];
      expect(placement?.anchor).toBe(item.anchor);
      expect(placement?.owner).toBe(
        item.slot === 'village-decor' ? 'decor' : item.slot === 'vlm-outfit' ? 'vlm' : 'avatar',
      );
    }
  });

  it('every decor item has its own village spot; outfits have none', () => {
    const spots = COSMETIC_CATALOG.filter((item) => item.slot === 'village-decor').map(
      (item) => item.spot,
    );
    expect(spots).toHaveLength(18);
    expect(spots.every(Boolean)).toBe(true);
    expect(new Set(spots.map((s) => s?.join(','))).size).toBe(18);
    for (const item of COSMETIC_CATALOG.filter((item) => item.slot !== 'village-decor'))
      expect(item.spot).toBeUndefined();
  });

  it('prices are whole coins between 20 and 1000 (shop Phase 1 raised the 120 cap)', () => {
    for (const { price } of COSMETIC_CATALOG) {
      expect(Number.isInteger(price)).toBe(true);
      expect(price).toBeGreaterThanOrEqual(20);
      expect(price).toBeLessThanOrEqual(1000);
    }
  });

  it('the 32 pre-Phase-1 prices are unchanged (raising old prices would upset the child)', () => {
    const oldPrices: Readonly<Record<string, number>> = {
      'vlm-red-scarf': 20,
      'vlm-star-band': 25,
      'vlm-flower-garland': 35,
      'vlm-starry-cape': 50,
      'vlm-wizard-hat': 60,
      'vlm-round-glasses': 30,
      'vlm-star-pendant': 25,
      'vlm-book-bag': 40,
      'vlm-star-staff': 70,
      'vlm-moon-pin': 35,
      'vlm-rainbow-ribbon': 30,
      'avatar-blue-cap': 20,
      'avatar-striped-scarf': 25,
      'avatar-gold-crown': 45,
      'avatar-butterfly-wings': 55,
      'avatar-straw-hat': 30,
      'avatar-flower-lei': 35,
      'avatar-raincoat': 45,
      'avatar-knit-beanie': 40,
      'avatar-red-bow': 25,
      'avatar-backpack': 50,
      'decor-flower-pots': 20,
      'decor-star-lantern': 30,
      'decor-paper-lanterns': 40,
      'decor-fountain': 60,
      'decor-peach-tree': 55,
      'decor-chicken-coop': 45,
      'decor-rainbow-arch': 50,
      'decor-windmill': 80,
      'decor-number-sign': 45,
      'decor-berry-bush': 30,
      'decor-stone-frog': 35,
    };
    expect(Object.keys(oldPrices)).toHaveLength(32);
    for (const [id, price] of Object.entries(oldPrices))
      expect(cosmeticById(id)?.price).toBe(price);
  });

  it('shop Phase 1 adds 10 rare (150–400) and 10 legendary (500–1 000) items', () => {
    const rare = [
      'vlm-golden-cape',
      'vlm-crystal-crown',
      'vlm-sun-medal',
      'vlm-magic-scroll',
      'avatar-fox-ears',
      'avatar-star-scarf',
      'avatar-magic-cape',
      'decor-sunflower-bed',
      'decor-snowman',
      'decor-mushroom-house',
    ];
    const legendary = [
      'vlm-phoenix-cape',
      'vlm-star-crown',
      'vlm-dragon-staff',
      'avatar-unicorn-horn',
      'avatar-dragon-wings',
      'avatar-golden-armor',
      'decor-crystal-tree',
      'decor-dragon-statue',
      'decor-rainbow-fountain',
      'decor-star-observatory',
    ];
    expect(rare).toHaveLength(10);
    expect(legendary).toHaveLength(10);
    for (const id of rare) {
      const price = cosmeticById(id)?.price;
      expect(price).toBeGreaterThanOrEqual(150);
      expect(price).toBeLessThanOrEqual(400);
    }
    for (const id of legendary) {
      const price = cosmeticById(id)?.price;
      expect(price).toBeGreaterThanOrEqual(500);
      expect(price).toBeLessThanOrEqual(1000);
    }
    const newIds = new Set([...rare, ...legendary]);
    expect(COSMETIC_CATALOG.filter((item) => newIds.has(item.id))).toHaveLength(20);
  });

  it('every item has a name and builds into one vertex-coloured geometry', () => {
    for (const item of COSMETIC_CATALOG) {
      expect(cosmeticName(item.id)).not.toContain('.');
      const geometry = mergeParts(item.buildParts());
      expect(geometry.getAttribute('position').count).toBeGreaterThan(0);
      expect(geometry.getAttribute('color').count).toBe(geometry.getAttribute('position').count);
      geometry.dispose();
    }
  });
});
