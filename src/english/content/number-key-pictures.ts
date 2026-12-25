// Numbers of two digits, one picture each: two number emojis side by side broke into two rows in a
// small cell, one above the other, and made the row of answers twice as high. Same data-URI
// encoding and 64×64 viewBox as svg-pictures.ts.

/** A number of two digits on one blue key, as the emoji for ten. */
const numberKey = (digits: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E` +
  `%3Crect x='4' y='4' width='56' height='56' rx='12' fill='%233b82f6'/%3E` +
  `%3Ctext x='32' y='45' font-size='36' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-weight='bold'%3E${digits}%3C/text%3E%3C/svg%3E`;

/** The number 11 (word `eleven`). */
export const SVG_ELEVEN = numberKey('11');

/** The number 12 (word `twelve`). */
export const SVG_TWELVE = numberKey('12');
