// World-caption copy (R417 bug 1): the welcome caption stayed Vietnamese in English mode.
// The title translated (legacy table) but the region-count line is one dynamic text node
// ("8 vùng đất · Bảng ×2 – ×10"), so no whole-node legacy entry ever matches it. The
// caption must render from the vi/en string table instead.
import { afterEach, describe, expect, it } from 'vitest';
import { REGIONS } from '../config/regions';
import { setLanguage } from '../i18n/i18n';
import { gameShellHtml } from './dom-template';

afterEach(() => setLanguage('vi'));

function captionHtml(lang: 'vi' | 'en'): string {
  setLanguage(lang);
  const html = gameShellHtml();
  const match = html.match(/<div id="world-caption"[^>]*>([\s\S]*?)<\/div><\/div>/);
  expect(match, 'world-caption block present').not.toBeNull();
  return match?.[1] ?? '';
}

describe('world caption language', () => {
  it('shows the Vietnamese caption in vi mode', () => {
    const caption = captionHtml('vi');
    expect(caption).toContain('Vương Quốc Cửu Chương');
    expect(caption).toContain(`${REGIONS.length} vùng đất · Bảng ×2 – ×10`);
  });

  it('shows the English caption in en mode, with no Vietnamese left in the caption', () => {
    const caption = captionHtml('en');
    expect(caption).toContain('The Multiplication Kingdom');
    expect(caption).toContain(`${REGIONS.length} lands · Tables ×2 – ×10`);
    expect(caption).not.toContain('vùng đất');
    expect(caption).not.toContain('Bảng');
    expect(caption).not.toContain('Vương Quốc');
  });
});
