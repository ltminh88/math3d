// VLM's river hint: one line in both languages, never a raw fallback.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { riverHint } from './river-hint-strings';

afterEach(() => setLanguage('vi'));

describe('riverHint', () => {
  it('points at the bridge in Vietnamese', () => {
    expect(riverHint()).toContain('Cầu ở phía trước');
  });

  it('points at the bridge in English', () => {
    setLanguage('en');
    expect(riverHint()).toContain('The bridge is just ahead');
  });
});
