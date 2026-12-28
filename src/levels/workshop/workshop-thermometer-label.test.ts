// Thermometer labels are drawn in the chosen language; the question data keeps
// the Vietnamese words (old tests pin them), so only the drawing translates.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { thermometerLabel } from './workshop-instruments-view';

afterEach(() => setLanguage('vi'));

describe('thermometerLabel', () => {
  it('keeps Vietnamese labels in Vietnamese', () => {
    setLanguage('vi');
    for (const label of ['Sáng', 'Tối', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Hà Nội', 'A'])
      expect(thermometerLabel(label)).toBe(label);
  });

  it('draws morning, evening and weekdays in English', () => {
    setLanguage('en');
    expect(thermometerLabel('Sáng')).toBe('Morning');
    expect(thermometerLabel('Tối')).toBe('Evening');
    expect(thermometerLabel('Thứ hai')).toBe('Monday');
    expect(thermometerLabel('Thứ ba')).toBe('Tuesday');
    expect(thermometerLabel('Thứ tư')).toBe('Wednesday');
    // Place names and tube letters are not translated.
    expect(thermometerLabel('Hà Nội')).toBe('Hà Nội');
    expect(thermometerLabel('A')).toBe('A');
  });
});
