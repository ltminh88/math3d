// Welcome caption strings (R417 bug 1): the region-count line is one dynamic text node,
// so the legacy translator (whole-node match) could never translate it and the caption
// stayed Vietnamese in English mode. Rendered from this table at shell-build time.
import { defineStrings } from '../i18n/i18n';

export const twc = defineStrings('worldCaption', {
  vi: {
    kingdom: 'Vương Quốc Cửu Chương',
    regions: '{count} vùng đất · Bảng ×2 – ×10',
  },
  en: {
    kingdom: 'The Multiplication Kingdom',
    regions: '{count} lands · Tables ×2 – ×10',
  },
});
