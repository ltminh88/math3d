import { describe, expect, it, vi } from 'vitest';
import { VALUE_CHECK_UNITS } from '../../english/content/look-wb/look-wb-kind-support';
import { valueCheckSceneSet } from '../../english/content/look-wb/look-wb-value-check';
import type { ValueCheckItem } from '../../english/english-types';
import { kindTraits, placedTilesForTier } from './english-kind-traits';
import { runHintStep } from './english-run-hint';
import { glossesFor, speakTextFor } from './english-widget-mount';
import { VALUE_CHECK_SCENE_ART, valueCheckSceneSvg } from './value-check-scene-art';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const item: ValueCheckItem = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: 'look-wb.value.1',
  unit: 1,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: 'look-wb-value-u1',
  clip: 'data:audio/mpeg;base64,AAAA',
  scenes: ['u1-b-2', 'u1-a-1', 'u1-b-5'],
  answer: 1,
};

describe('value-check widget text', () => {
  it('hands the run speaker nothing: the board plays the pack clip itself', () => {
    // No speak text and no run listen button, so the pack sentence never reaches the
    // clip maps, Web Speech or the speakable-texts coverage sweep.
    expect(speakTextFor(item)).toBe('');
    expect(kindTraits('value-check').speakPrompt).toBe(false);
    // The gloss travels with the item and stays hidden until answered, so no word-bank gloss.
    expect(glossesFor(item)).toEqual([]);
  });

  it('keeps its hint, reveals after two misses, and pays a corrected second try', () => {
    expect(kindTraits('value-check')).toEqual({
      speakPrompt: false,
      helpOnceOnRung1: true,
      anyMissPaysNothing: false,
      revealAfterMisses: 2,
    });
    expect(placedTilesForTier(item, 1)).toBe(1);
  });

  it('hint rung 1 narrows the scenes, rung 2 lights the right one', () => {
    const widget = { helpOnce: vi.fn(() => true) };
    expect(runHintStep(item, 1, widget)).toEqual({
      placed: true,
      message: 'hintNarrowed',
    });
    expect(runHintStep(item, 2, widget)).toEqual({
      placed: true,
      message: 'hintValueCheckShown',
    });
  });
});

describe('value-check scene art', () => {
  it('draws every scene of every set, and no scene besides', () => {
    const wanted = VALUE_CHECK_UNITS.flatMap((unit) => {
      const set = valueCheckSceneSet(unit);
      return [...set.a, ...set.b];
    });
    expect(Object.keys(VALUE_CHECK_SCENE_ART).sort()).toEqual([...wanted].sort());
  });

  it('draws shapes only: no words, no outside picture, no mark that gives the side away', () => {
    for (const [id, art] of Object.entries(VALUE_CHECK_SCENE_ART)) {
      const svg = art();
      expect(svg.length, id).toBeGreaterThan(200);
      expect(svg, id).not.toMatch(/<text|<image|href|url\(|✓|✗|✔|✘/);
    }
    // Every drawing is its own scene, not one shape recolored nine times.
    expect(new Set(Object.values(VALUE_CHECK_SCENE_ART).map((draw) => draw())).size).toBe(
      Object.keys(VALUE_CHECK_SCENE_ART).length,
    );
  });

  it('wraps a scene in one labelled-by-the-button svg, and refuses an unknown code', () => {
    const svg = valueCheckSceneSvg('u7-a-1');
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain('viewBox="0 0 200 150"');
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).not.toContain('u7-a-1');
    expect(() => valueCheckSceneSvg('u4-a-1')).toThrow();
  });
});
