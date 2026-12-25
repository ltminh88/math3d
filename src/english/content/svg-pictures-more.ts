// More self-drawn SVG pictures, for bank words whose nearest emoji shows a
// different thing (a kettle is not a teapot, a quail is not a chick). Same
// data-URI encoding and 64×64 viewBox as svg-pictures.ts; bold shapes only,
// so each drawing still reads at the smallest picture size.
const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E${inner}%3C/svg%3E`;

/** A clothes iron: pointed soleplate, body and handle (word `iron`). */
export const SVG_IRON = svg(
  `%3Cpath d='M6 48 L40 48 L56 40 L58 48 L58 52 L6 52 Z' fill='%2394a3b8'/%3E` +
    `%3Cpath d='M10 48 L14 34 L44 34 L56 40 L40 48 Z' fill='%233b82f6'/%3E` +
    `%3Cpath d='M18 34 L22 22 L42 22 L46 34' fill='none' stroke='%23334155' stroke-width='5' stroke-linecap='round'/%3E`,
);

/** A water jug: wide belly, narrow neck, handle and spout (word `jug`). */
export const SVG_JUG = svg(
  `%3Cpath d='M24 10 L40 10 L40 18 C48 24 50 32 48 42 C46 52 40 56 32 56 C24 56 18 52 16 42 C14 32 16 24 24 18 Z' fill='%2338bdf8'/%3E` +
    `%3Cpath d='M46 24 C56 26 56 40 47 42' fill='none' stroke='%2338bdf8' stroke-width='5'/%3E` +
    `%3Cpath d='M24 14 L12 8 L20 20 Z' fill='%2338bdf8'/%3E` +
    `%3Crect x='22' y='6' width='20' height='6' rx='3' fill='%230284c7'/%3E`,
);

/** An electric kettle: tapered body, spout, handle, lid knob (word `kettle`). */
export const SVG_KETTLE = svg(
  `%3Cpath d='M20 56 L24 20 L44 20 L48 56 Z' fill='%23f97316'/%3E` +
    `%3Cpath d='M24 26 L8 16 L12 32 L22 36 Z' fill='%23ea580c'/%3E` +
    `%3Cpath d='M45 24 C58 28 58 44 47 48' fill='none' stroke='%23334155' stroke-width='5'/%3E` +
    `%3Crect x='26' y='14' width='16' height='7' rx='3' fill='%23334155'/%3E` +
    `%3Crect x='18' y='54' width='32' height='5' rx='2' fill='%23334155'/%3E`,
);

/** An oven: box, door window, knobs on top (word `oven`). */
export const SVG_OVEN = svg(
  `%3Crect x='10' y='8' width='44' height='48' rx='4' fill='%2364748b'/%3E` +
    `%3Crect x='14' y='12' width='36' height='10' fill='%23334155'/%3E` +
    `%3Ccircle cx='21' cy='17' r='3' fill='%23f8fafc'/%3E` +
    `%3Ccircle cx='32' cy='17' r='3' fill='%23f8fafc'/%3E` +
    `%3Ccircle cx='43' cy='17' r='3' fill='%23f8fafc'/%3E` +
    `%3Crect x='15' y='27' width='34' height='24' rx='3' fill='%231e293b'/%3E` +
    `%3Crect x='19' y='31' width='26' height='16' rx='2' fill='%23f59e0b'/%3E`,
);

/** A quail: plump speckled body, head plume, short beak (word `quail`). */
export const SVG_QUAIL = svg(
  `%3Cellipse cx='30' cy='42' rx='20' ry='14' fill='%23b45309'/%3E` +
    `%3Ccircle cx='46' cy='28' r='10' fill='%23d97706'/%3E` +
    `%3Cpath d='M44 19 C42 10 48 6 52 8 C49 11 49 15 50 18' fill='none' stroke='%23334155' stroke-width='3' stroke-linecap='round'/%3E` +
    `%3Cpath d='M55 27 L62 30 L55 33 Z' fill='%23334155'/%3E` +
    `%3Ccircle cx='48' cy='26' r='2' fill='%231e293b'/%3E` +
    `%3Ccircle cx='24' cy='40' r='2.5' fill='%23fde68a'/%3E` +
    `%3Ccircle cx='33' cy='46' r='2.5' fill='%23fde68a'/%3E` +
    `%3Ccircle cx='18' cy='47' r='2.5' fill='%23fde68a'/%3E` +
    `%3Cpath d='M12 36 L4 28 L8 44 Z' fill='%2392400e'/%3E` +
    `%3Cline x1='28' y1='55' x2='28' y2='60' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Cline x1='38' y1='55' x2='38' y2='60' stroke='%23334155' stroke-width='3'/%3E`,
);

/** A school uniform with no person in it: shirt and shorts (word `uniform`). */
export const SVG_UNIFORM = svg(
  `%3Cpath d='M22 8 L10 16 L16 26 L20 22 L20 36 L44 36 L44 22 L48 26 L54 16 L42 8 C38 13 26 13 22 8 Z' fill='%23f8fafc' stroke='%2394a3b8' stroke-width='2'/%3E` +
    `%3Cpath d='M29 11 L32 20 L35 11 L32 8 Z' fill='%23dc2626'/%3E` +
    `%3Cpath d='M20 38 L44 38 L46 56 L34 56 L32 46 L30 56 L18 56 Z' fill='%231e3a8a'/%3E`,
);

/** A unicycle: one big wheel, seat and pedals (word `unicycle`). */
export const SVG_UNICYCLE = svg(
  `%3Ccircle cx='32' cy='42' r='17' fill='none' stroke='%23334155' stroke-width='5'/%3E` +
    `%3Ccircle cx='32' cy='42' r='3.5' fill='%23334155'/%3E` +
    `%3Cline x1='32' y1='42' x2='32' y2='25' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Cline x1='32' y1='42' x2='19' y2='52' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Cline x1='32' y1='42' x2='45' y2='32' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Cpath d='M32 25 L32 14' stroke='%23dc2626' stroke-width='4'/%3E` +
    `%3Cellipse cx='32' cy='11' rx='11' ry='4' fill='%23dc2626'/%3E` +
    `%3Crect x='12' y='52' width='12' height='4' rx='2' fill='%23f59e0b'/%3E` +
    `%3Crect x='40' y='28' width='12' height='4' rx='2' fill='%23f59e0b'/%3E`,
);

/** Stairs with a small child standing at the top (word `upstairs`). */
export const SVG_UPSTAIRS = svg(
  `%3Cpath d='M6 58 L6 48 L20 48 L20 38 L34 38 L34 28 L48 28 L48 58 Z' fill='%23d6a35c'/%3E` +
    `%3Ccircle cx='53' cy='7' r='6' fill='%23f6c89f'/%3E` +
    `%3Crect x='48' y='13' width='10' height='9' rx='3' fill='%2322c55e'/%3E` +
    `%3Crect x='48' y='22' width='4' height='6' fill='%23334155'/%3E` +
    `%3Crect x='54' y='22' width='4' height='6' fill='%23334155'/%3E`,
);

/** A halved boiled egg, the yolk big and round (word `yolk`). */
export const SVG_YOLK = svg(
  `%3Cellipse cx='32' cy='34' rx='22' ry='26' fill='%23ffffff' stroke='%23cbd5e1' stroke-width='2'/%3E` +
    `%3Ccircle cx='32' cy='38' r='13' fill='%23f59e0b'/%3E` +
    `%3Ccircle cx='27' cy='33' r='4' fill='%23fbbf24'/%3E`,
);

/** A zucchini: long dark-green body, stem and a cut slice (word `zucchini`). */
export const SVG_ZUCCHINI = svg(
  `%3Cpath d='M14 50 C10 34 26 16 44 10 L50 16 C44 34 30 50 20 54 Z' fill='%23166534'/%3E` +
    `%3Cpath d='M44 10 L52 4 L56 10 L50 16 Z' fill='%2322c55e'/%3E` +
    `%3Cpath d='M20 46 C28 34 38 22 46 16' fill='none' stroke='%234ade80' stroke-width='3' stroke-linecap='round'/%3E` +
    `%3Ccircle cx='48' cy='48' r='11' fill='%23dcfce7' stroke='%23166534' stroke-width='4'/%3E` +
    `%3Ccircle cx='48' cy='48' r='4' fill='%23bbf7d0'/%3E`,
);

/** A number of two digits on one blue key, as the emoji for ten: two keys do not fit a small picture. */
const numberKey = (digits: string): string =>
  svg(
    `%3Crect x='4' y='4' width='56' height='56' rx='12' fill='%233b82f6'/%3E` +
      `%3Ctext x='32' y='45' font-size='36' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-weight='bold'%3E${digits}%3C/text%3E`,
  );

/** The number 11 (word `eleven`). */
export const SVG_ELEVEN = numberKey('11');

/** The number 12 (word `twelve`). */
export const SVG_TWELVE = numberKey('12');
