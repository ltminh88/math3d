// SVG pictures (Phase 2A, self-drawn): for bank words with no good emoji.
// Same data-URI encoding as the synthetic pack fixture: `<`/`>` as %3C/%3E,
// `#` as %23, single quotes inside. Each picture is drawn on a 64×64
// viewBox (R148: no fixed width/height, so it scales up sharp).
const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E${inner}%3C/svg%3E`;

/** A patchwork quilt: four coloured squares (word `quilt`). */
export const SVG_QUILT = svg(
  `%3Crect x='4' y='4' width='28' height='28' fill='%23ef4444'/%3E` +
    `%3Crect x='32' y='4' width='28' height='28' fill='%23f59e0b'/%3E` +
    `%3Crect x='4' y='32' width='28' height='28' fill='%233b82f6'/%3E` +
    `%3Crect x='32' y='32' width='28' height='28' fill='%2322c55e'/%3E` +
    `%3Crect x='4' y='4' width='56' height='56' fill='none' stroke='%23ffffff' stroke-width='2'/%3E`,
);

/** A xylophone: five rainbow bars with two mallets (word `xylophone`). */
export const SVG_XYLOPHONE = svg(
  `%3Crect x='6' y='8' width='52' height='8' rx='2' fill='%23ef4444'/%3E` +
    `%3Crect x='9' y='18' width='46' height='8' rx='2' fill='%23f59e0b'/%3E` +
    `%3Crect x='12' y='28' width='40' height='8' rx='2' fill='%2322c55e'/%3E` +
    `%3Crect x='15' y='38' width='34' height='8' rx='2' fill='%233b82f6'/%3E` +
    `%3Crect x='18' y='48' width='28' height='8' rx='2' fill='%23a855f7'/%3E` +
    `%3Cline x1='20' y1='14' x2='14' y2='4' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Ccircle cx='13' cy='4' r='3' fill='%23ef4444'/%3E` +
    `%3Cline x1='44' y1='14' x2='50' y2='4' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Ccircle cx='51' cy='4' r='3' fill='%233b82f6'/%3E`,
);

/** A zigzag line (word `zigzag`). */
export const SVG_ZIGZAG = svg(
  `%3Cpolyline points='8,50 20,14 32,50 44,14 56,50' fill='none' stroke='%23f59e0b' stroke-width='6' stroke-linejoin='round' stroke-linecap='round'/%3E`,
);

/** A yogurt cup with a spoon (word `yogurt`). */
export const SVG_YOGURT = svg(
  `%3Cpath d='M18 18 L46 18 L42 54 L22 54 Z' fill='%23ffffff' stroke='%23ef4444' stroke-width='2'/%3E` +
    `%3Crect x='19' y='26' width='26' height='6' fill='%23f472b6'/%3E` +
    `%3Cline x1='44' y1='6' x2='38' y2='20' stroke='%239ca3af' stroke-width='3'/%3E` +
    `%3Cellipse cx='45' cy='6' rx='5' ry='3' fill='%239ca3af'/%3E`,
);

/** A zoo gate: two posts, a green sign reading ZOO, a fence (word `zoo`). */
export const SVG_ZOO = svg(
  `%3Crect x='8' y='20' width='6' height='40' fill='%2378350f'/%3E` +
    `%3Crect x='50' y='20' width='6' height='40' fill='%2378350f'/%3E` +
    `%3Crect x='8' y='12' width='48' height='13' rx='3' fill='%2322c55e'/%3E` +
    `%3Ctext x='32' y='22' font-size='10' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-weight='bold'%3EZOO%3C/text%3E` +
    `%3Cline x1='14' y1='34' x2='50' y2='34' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Cline x1='14' y1='46' x2='50' y2='46' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='4' y='58' width='56' height='4' fill='%2322c55e'/%3E`,
);

/** An igloo: a dome of ice blocks with a dark doorway (word `igloo`). */
export const SVG_IGLOO = svg(
  `%3Cpath d='M8 52 A24 24 0 0 1 56 52 Z' fill='%23e0f2fe' stroke='%2394a3b8' stroke-width='2'/%3E` +
    `%3Cline x1='20' y1='34' x2='20' y2='52' stroke='%2394a3b8' stroke-width='1'/%3E` +
    `%3Cline x1='32' y1='28' x2='32' y2='52' stroke='%2394a3b8' stroke-width='1'/%3E` +
    `%3Cline x1='44' y1='34' x2='44' y2='52' stroke='%2394a3b8' stroke-width='1'/%3E` +
    `%3Cpath d='M26 52 L26 42 A6 6 0 0 1 38 42 L38 52 Z' fill='%23334155'/%3E` +
    `%3Cline x1='4' y1='52' x2='60' y2='52' stroke='%2394a3b8' stroke-width='2'/%3E`,
);

/** A jar of red jam with a lid and a white label (word `jam`). */
export const SVG_JAM = svg(
  `%3Crect x='20' y='8' width='24' height='8' rx='2' fill='%23f59e0b'/%3E` +
    `%3Cpath d='M18 16 L46 16 L46 50 Q46 56 40 56 L24 56 Q18 56 18 50 Z' fill='%23ef4444' stroke='%237f1d1d' stroke-width='2'/%3E` +
    `%3Crect x='24' y='28' width='16' height='14' rx='2' fill='%23ffffff'/%3E`,
);

/** An ostrich: a brown body, a long neck and two thin legs (word `ostrich`). */
export const SVG_OSTRICH = svg(
  `%3Cellipse cx='28' cy='40' rx='16' ry='12' fill='%23a16207'/%3E` +
    `%3Cellipse cx='26' cy='40' rx='9' ry='6' fill='%237c2d12'/%3E` +
    `%3Cpath d='M40 34 Q48 20 44 10' fill='none' stroke='%23a16207' stroke-width='5' stroke-linecap='round'/%3E` +
    `%3Ccircle cx='44' cy='9' r='5' fill='%23a16207'/%3E` +
    `%3Cpath d='M48 8 L56 10 L48 12 Z' fill='%23f59e0b'/%3E` +
    `%3Ccircle cx='45' cy='7' r='1.5' fill='%23111111'/%3E` +
    `%3Cline x1='24' y1='50' x2='24' y2='60' stroke='%23f59e0b' stroke-width='2'/%3E` +
    `%3Cline x1='32' y1='50' x2='32' y2='60' stroke='%23f59e0b' stroke-width='2'/%3E`,
);

/** A princess: a pink dress, a face and a gold crown (word `princess`). */
export const SVG_PRINCESS = svg(
  `%3Cpath d='M32 26 L18 56 L46 56 Z' fill='%23f472b6'/%3E` +
    `%3Crect x='28' y='24' width='8' height='6' fill='%23ec4899'/%3E` +
    `%3Ccircle cx='32' cy='18' r='8' fill='%23fde68a'/%3E` +
    `%3Cpath d='M26 10 L28 4 L32 8 L36 4 L38 10 Z' fill='%23facc15' stroke='%23a16207' stroke-width='1'/%3E`,
);

/** A speech bubble shouting QUACK, with a duck head below (word `quack`). */
export const SVG_QUACK = svg(
  `%3Crect x='6' y='8' width='52' height='26' rx='8' fill='%23ffffff' stroke='%233b82f6' stroke-width='2'/%3E` +
    `%3Cpath d='M18 34 L14 46 L26 34 Z' fill='%23ffffff' stroke='%233b82f6' stroke-width='2'/%3E` +
    `%3Ctext x='32' y='26' font-size='11' text-anchor='middle' fill='%231e40af' font-family='sans-serif' font-weight='bold'%3EQUACK%3C/text%3E` +
    `%3Ccircle cx='32' cy='54' r='5' fill='%23facc15'/%3E` +
    `%3Cpath d='M36 53 L42 55 L36 57 Z' fill='%23f97316'/%3E`,
);

/** A folded pink cloth with white stripes (word `rag`). */
export const SVG_RAG = svg(
  `%3Crect x='10' y='18' width='44' height='28' rx='4' fill='%23f472b6' stroke='%23be185d' stroke-width='2'/%3E` +
    `%3Cline x1='10' y1='28' x2='54' y2='28' stroke='%23ffffff' stroke-width='3'/%3E` +
    `%3Cline x1='10' y1='38' x2='54' y2='38' stroke='%23ffffff' stroke-width='3'/%3E`,
);

/** A zipper: a grey track with teeth and a slider (word `zip`). */
export const SVG_ZIP = svg(
  `%3Cline x1='32' y1='8' x2='32' y2='56' stroke='%239ca3af' stroke-width='4'/%3E` +
    `%3Cline x1='28' y1='14' x2='36' y2='14' stroke='%236b7280' stroke-width='2'/%3E` +
    `%3Cline x1='28' y1='22' x2='36' y2='22' stroke='%236b7280' stroke-width='2'/%3E` +
    `%3Cline x1='28' y1='46' x2='36' y2='46' stroke='%236b7280' stroke-width='2'/%3E` +
    `%3Cline x1='28' y1='54' x2='36' y2='54' stroke='%236b7280' stroke-width='2'/%3E` +
    `%3Crect x='28' y='28' width='8' height='10' rx='2' fill='%23374151'/%3E` +
    `%3Crect x='30' y='38' width='4' height='8' rx='2' fill='%236b7280'/%3E`,
);

/** An orange: a round fruit with a green leaf and a stem (word `orange`). */
export const SVG_ORANGE = svg(
  `%3Ccircle cx='32' cy='38' r='20' fill='%23f97316'/%3E` +
    `%3Ccircle cx='25' cy='31' r='4' fill='%23fb923c'/%3E` +
    `%3Cline x1='32' y1='18' x2='32' y2='10' stroke='%2378350f' stroke-width='3' stroke-linecap='round'/%3E` +
    `%3Cpath d='M34 16 Q46 4 54 12 Q46 22 34 16 Z' fill='%2322c55e'/%3E`,
);

/** A bear face: brown ears, a round face and a pale snout (word `bear`). */
export const SVG_BEAR = svg(
  `%3Ccircle cx='18' cy='18' r='7' fill='%2378350f'/%3E` +
    `%3Ccircle cx='46' cy='18' r='7' fill='%2378350f'/%3E` +
    `%3Ccircle cx='18' cy='18' r='3.5' fill='%23d97706'/%3E` +
    `%3Ccircle cx='46' cy='18' r='3.5' fill='%23d97706'/%3E` +
    `%3Ccircle cx='32' cy='34' r='18' fill='%23b45309'/%3E` +
    `%3Cellipse cx='32' cy='40' rx='9' ry='6' fill='%23fde68a'/%3E` +
    `%3Ccircle cx='25' cy='30' r='2' fill='%23111111'/%3E` +
    `%3Ccircle cx='39' cy='30' r='2' fill='%23111111'/%3E` +
    `%3Cellipse cx='32' cy='37' rx='3.5' ry='2.5' fill='%231f2937'/%3E`,
);

/** A pear: a green teardrop body with a stem and a leaf (word `pear`). */
export const SVG_PEAR = svg(
  `%3Cpath d='M32 14 C40 22 48 30 48 42 A16 14 0 0 1 16 42 C16 30 24 22 32 14 Z' fill='%2384cc16'/%3E` +
    `%3Cline x1='32' y1='14' x2='32' y2='8' stroke='%2378350f' stroke-width='3' stroke-linecap='round'/%3E` +
    `%3Cpath d='M34 12 Q46 2 54 10 Q46 20 34 12 Z' fill='%2322c55e'/%3E`,
);

/** A slate circle (word `circle`, shapes topic; R241: all five shape pictures
 * share one neutral colour, so the blue circle no longer reads as `blue`). */
export const SVG_CIRCLE = svg(`%3Ccircle cx='32' cy='32' r='24' fill='%2364748b'/%3E`);

/** A slate rounded square (word `square`, shapes topic). */
export const SVG_SQUARE = svg(
  `%3Crect x='10' y='10' width='44' height='44' rx='6' fill='%2364748b'/%3E`,
);

/** A slate triangle (word `triangle`, shapes topic). */
export const SVG_TRIANGLE = svg(`%3Cpath d='M32 10 L56 54 L8 54 Z' fill='%2364748b'/%3E`);

/** A slate rectangle, wider than tall (word `rectangle`, shapes topic). */
export const SVG_RECTANGLE = svg(
  `%3Crect x='8' y='18' width='48' height='28' rx='4' fill='%2364748b'/%3E`,
);

/** A slate heart (word `heart`, shapes topic). */
export const SVG_HEART = svg(
  `%3Cpath d='M32 54 C12 38 8 26 14 18 C19 11 29 13 32 20 C35 13 45 11 50 18 C56 26 52 38 32 54 Z' fill='%2364748b'/%3E`,
);

/** A child with a backpack (phrase `go to school`, routines topic; R241: the
 * school emoji collided with `school`, and the backpack emoji belongs to
 * `bag`, so the phrase gets its own drawing). */
export const SVG_CHILD_BACKPACK = svg(
  `%3Crect x='18' y='28' width='13' height='20' rx='5' fill='%23f59e0b'/%3E` +
    `%3Crect x='21' y='36' width='7' height='8' rx='2' fill='%23d97706'/%3E` +
    `%3Ccircle cx='40' cy='15' r='9' fill='%23f6c89f'/%3E` +
    `%3Crect x='33' y='26' width='15' height='24' rx='6' fill='%233b82f6'/%3E` +
    `%3Crect x='34' y='50' width='5' height='10' rx='1' fill='%23334155'/%3E` +
    `%3Crect x='43' y='50' width='5' height='10' rx='1' fill='%23334155'/%3E`,
);

/** Word → self-drawn SVG picture, for words with no good emoji. */
export const SVG_PICTURES: Readonly<Record<string, string>> = {
  quilt: SVG_QUILT,
  xylophone: SVG_XYLOPHONE,
  zigzag: SVG_ZIGZAG,
  yogurt: SVG_YOGURT,
  zoo: SVG_ZOO,
  igloo: SVG_IGLOO,
  jam: SVG_JAM,
  ostrich: SVG_OSTRICH,
  princess: SVG_PRINCESS,
  quack: SVG_QUACK,
  rag: SVG_RAG,
  zip: SVG_ZIP,
  orange: SVG_ORANGE,
  bear: SVG_BEAR,
  pear: SVG_PEAR,
  circle: SVG_CIRCLE,
  square: SVG_SQUARE,
  triangle: SVG_TRIANGLE,
  rectangle: SVG_RECTANGLE,
  heart: SVG_HEART,
  'go to school': SVG_CHILD_BACKPACK,
};
