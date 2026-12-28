// SVG pictures (two-modes Phase 4, self-drawn): for Look bank words with no
// good emoji — eraser, desk, table, pencil case, sharpener, board, nurse
// cap, face, thumb. Same data-URI encoding as the CEC file: `<`/`>` as
// %3C/%3E, `#` as %23, single quotes inside. Each picture is a 64×64 SVG.
const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E${inner}%3C/svg%3E`;

/** A pink eraser with a blue sleeve (word `eraser`). */
export const SVG_ERASER = svg(
  `%3Crect x='8' y='22' width='48' height='20' rx='4' fill='%23f472b6' stroke='%23be185d' stroke-width='2'/%3E` +
    `%3Crect x='8' y='22' width='16' height='20' rx='4' fill='%233b82f6'/%3E` +
    `%3Crect x='8' y='22' width='48' height='20' rx='4' fill='none' stroke='%23be185d' stroke-width='2'/%3E`,
);

/** A school desk: a slanted brown top, a drawer and two legs (word `desk`). */
export const SVG_DESK = svg(
  `%3Cpolygon points='10,26 54,20 54,28 10,34' fill='%23b45309' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='14' y='34' width='36' height='10' fill='%23d97706' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='14' y='44' width='5' height='14' fill='%2378350f'/%3E` +
    `%3Crect x='45' y='44' width='5' height='14' fill='%2378350f'/%3E`,
);

/** A dining table: a flat top and four legs (word `table`). */
export const SVG_TABLE = svg(
  `%3Crect x='6' y='20' width='52' height='6' rx='2' fill='%239ca3af' stroke='%236b7280' stroke-width='2'/%3E` +
    `%3Crect x='10' y='26' width='5' height='30' fill='%236b7280'/%3E` +
    `%3Crect x='49' y='26' width='5' height='30' fill='%236b7280'/%3E` +
    `%3Crect x='10' y='40' width='44' height='4' fill='%23d1d5db'/%3E`,
);

/** A pencil case: a zipped pouch with a pull (word `pencil case`). */
export const SVG_PENCIL_CASE = svg(
  `%3Crect x='6' y='22' width='52' height='22' rx='10' fill='%2338bdf8' stroke='%230369a1' stroke-width='2'/%3E` +
    `%3Crect x='10' y='26' width='44' height='3' fill='%23075985'/%3E` +
    `%3Crect x='42' y='29' width='5' height='9' rx='2' fill='%23f59e0b' stroke='%2392400e' stroke-width='1'/%3E` +
    `%3Ccircle cx='44' cy='40' r='2' fill='%23f59e0b' stroke='%2392400e' stroke-width='1'/%3E`,
);

/** A pencil sharpener: a small trapezoid with a round hole (word `sharpener`). */
export const SVG_SHARPENER = svg(
  `%3Cpolygon points='18,20 46,20 52,44 12,44' fill='%2394a3b8' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Ccircle cx='32' cy='32' r='6' fill='%230f172a' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Ccircle cx='32' cy='46' r='2' fill='%23475569'/%3E`,
);

/** A classroom board: a green board with a chalk line, tray and legs (word `board`). */
export const SVG_BOARD = svg(
  `%3Crect x='8' y='12' width='48' height='26' rx='2' fill='%23166534' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Cpath d='M16 24 h18' stroke='%23ffffff' stroke-width='2'/%3E` +
    `%3Crect x='8' y='38' width='48' height='4' fill='%23b45309' stroke='%2378350f' stroke-width='1'/%3E` +
    `%3Crect x='14' y='42' width='4' height='14' fill='%2378350f'/%3E` +
    `%3Crect x='46' y='42' width='4' height='14' fill='%2378350f'/%3E`,
);

/** A nurse cap: a white cap with a red cross (word `nurse`). A nurse cap
 * reads at a glance, unlike the 👩‍⚕️ person emoji next to the doctor's 🧑‍⚕️. */
export const SVG_NURSE_CAP = svg(
  `%3Cpath d='M14 36 Q14 18 32 18 Q50 18 50 36 L46 42 L18 42 Z' fill='%23ffffff' stroke='%239ca3af' stroke-width='2'/%3E` +
    `%3Crect x='28' y='24' width='8' height='4' fill='%23dc2626'/%3E` +
    `%3Crect x='30' y='22' width='4' height='8' fill='%23dc2626'/%3E`,
);

/** A smiling face: a yellow circle with eyes and a smile (word `face`). */
export const SVG_FACE = svg(
  `%3Ccircle cx='32' cy='32' r='22' fill='%23fde047' stroke='%23a16207' stroke-width='2'/%3E` +
    `%3Ccircle cx='25' cy='27' r='3' fill='%231f2937'/%3E` +
    `%3Ccircle cx='39' cy='27' r='3' fill='%231f2937'/%3E` +
    `%3Cpath d='M22 38 Q32 47 42 38' fill='none' stroke='%231f2937' stroke-width='2'/%3E`,
);

/** A thumb up: a fist with the thumb raised (word `thumb`). */
export const SVG_THUMB = svg(
  `%3Crect x='15' y='12' width='11' height='22' rx='5' fill='%23f2c89b' stroke='%23b45309' stroke-width='2'/%3E` +
    `%3Crect x='24' y='26' width='28' height='26' rx='10' fill='%23f2c89b' stroke='%23b45309' stroke-width='2'/%3E` +
    `%3Crect x='24' y='52' width='28' height='6' rx='3' fill='%233b82f6'/%3E`,
);

/** A baseball bat, upright: barrel, handle and knob (word `bat`, U2 toys).
 * The phonics `bat` is the animal (🦇); the U2 word is the toy bat. */
export const SVG_BAT = svg(
  `%3Crect x='26' y='6' width='12' height='24' rx='6' fill='%23d9a066' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='29' y='30' width='6' height='20' fill='%23b45309' stroke='%2378350f' stroke-width='1'/%3E` +
    `%3Crect x='27' y='50' width='10' height='4' rx='2' fill='%2378350f'/%3E`,
);

/** A bed, side view: headboard, mattress, pillow and blue blanket (word
 * `bed`). Drawn, not 🛏️: the same pool's `bedroom` already uses 🛏️. */
export const SVG_BED = svg(
  `%3Crect x='8' y='14' width='5' height='30' fill='%2378350f'/%3E` +
    `%3Crect x='8' y='40' width='48' height='6' fill='%23b45309' stroke='%2378350f' stroke-width='1'/%3E` +
    `%3Crect x='13' y='32' width='43' height='8' rx='2' fill='%23f8fafc' stroke='%2394a3b8' stroke-width='1'/%3E` +
    `%3Crect x='14' y='26' width='12' height='7' rx='3' fill='%23ffffff' stroke='%2394a3b8' stroke-width='1'/%3E` +
    `%3Crect x='30' y='32' width='26' height='8' fill='%233b82f6'/%3E` +
    `%3Crect x='10' y='46' width='4' height='10' fill='%2378350f'/%3E` +
    `%3Crect x='50' y='46' width='4' height='10' fill='%2378350f'/%3E`,
);

/** A shower stall: a glass door, a shower head and drops (word `shower`).
 * Drawn, not 🚿: the same pool's `bathroom` already uses 🚿. */
export const SVG_SHOWER = svg(
  `%3Crect x='14' y='10' width='36' height='44' rx='6' fill='%23bae6fd' stroke='%230369a1' stroke-width='2'/%3E` +
    `%3Cpath d='M32 10 L32 54' stroke='%230369a1' stroke-width='2'/%3E` +
    `%3Crect x='20' y='14' width='10' height='4' rx='2' fill='%23475569'/%3E` +
    `%3Ccircle cx='22' cy='24' r='2' fill='%230284c7'/%3E` +
    `%3Ccircle cx='28' cy='29' r='2' fill='%230284c7'/%3E` +
    `%3Ccircle cx='34' cy='24' r='2' fill='%230284c7'/%3E` +
    `%3Crect x='14' y='54' width='36' height='4' fill='%2394a3b8'/%3E`,
);

/** Blue denim jeans with stitching and pockets (word `jeans`). Drawn, not
 * 👖: the same pool's `pants` already uses 👖. */
export const SVG_JEANS = svg(
  `%3Cpolygon points='18,8 46,8 46,54 34,54 32,24 30,54 18,54' fill='%232563eb' stroke='%231e3a8a' stroke-width='2'/%3E` +
    `%3Crect x='18' y='8' width='28' height='5' fill='%231d4ed8'/%3E` +
    `%3Cpath d='M22 16 L26 16 M38 16 L42 16' stroke='%23facc15' stroke-width='2'/%3E`,
);

/** An A-line skirt with a waistband (word `skirt`). Drawn, not 👗: the
 * same pool's `dress` already uses 👗. */
export const SVG_SKIRT = svg(
  `%3Crect x='22' y='12' width='20' height='6' fill='%23be185d'/%3E` +
    `%3Cpolygon points='22,18 42,18 50,52 14,52' fill='%23f472b6' stroke='%23be185d' stroke-width='2'/%3E` +
    `%3Cpath d='M17 46 L47 46' stroke='%23be185d' stroke-width='2'/%3E`,
);

/** A striped beach ball (word `beach ball`). */
export const SVG_BEACH_BALL = svg(
  `%3Cpath d='M32 32 L32 10 A22 22 0 0 1 54 32 Z' fill='%23ef4444'/%3E` +
    `%3Cpath d='M32 32 L54 32 A22 22 0 0 1 32 54 Z' fill='%23facc15'/%3E` +
    `%3Cpath d='M32 32 L32 54 A22 22 0 1 0 32 10 Z' fill='%233b82f6'/%3E` +
    `%3Ccircle cx='32' cy='32' r='22' fill='none' stroke='%2392400e' stroke-width='2'/%3E`,
);

/** A big curling ocean wave with a foam crest (word `ocean`). Drawn, not
 * 🌊: the same pool's `sea` already uses 🌊. */
export const SVG_OCEAN = svg(
  `%3Cpath d='M8 46 C12 26 24 14 36 20 C46 25 44 36 52 32 C58 30 58 44 50 48 L12 50 Z' fill='%231d4ed8' stroke='%231e3a8a' stroke-width='2'/%3E` +
    `%3Cpath d='M14 34 Q24 22 34 28' fill='none' stroke='%23ffffff' stroke-width='3'/%3E` +
    `%3Ccircle cx='44' cy='38' r='2' fill='%23ffffff'/%3E`,
);

/** A poster on the wall: a sheet with a star and lines, taped at the
 * corners (word `poster`). Drawn: 🖼️ is the listen placeholder picture. */
export const SVG_POSTER = svg(
  `%3Crect x='16' y='10' width='32' height='44' rx='2' fill='%23ffffff' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Cpolygon points='32,18 34,24 40,24 35,28 37,34 32,30 27,34 29,28 24,24 30,24' fill='%23ef4444'/%3E` +
    `%3Crect x='22' y='38' width='20' height='3' fill='%233b82f6'/%3E` +
    `%3Crect x='22' y='44' width='14' height='3' fill='%2394a3b8'/%3E` +
    `%3Crect x='14' y='8' width='8' height='5' fill='%23facc15'/%3E` +
    `%3Crect x='42' y='8' width='8' height='5' fill='%23facc15'/%3E`,
);

/** A glass marble: a blue ball with a white swirl (word `marble`). */
export const SVG_MARBLE = svg(
  `%3Ccircle cx='32' cy='32' r='20' fill='%237dd3fc' stroke='%230369a1' stroke-width='2'/%3E` +
    `%3Cpath d='M20 34 Q32 22 44 34' fill='none' stroke='%23ffffff' stroke-width='3'/%3E` +
    `%3Ccircle cx='24' cy='24' r='4' fill='%23ffffff'/%3E`,
);

/** A stick skeleton: skull, spine, ribs, arms and legs (word `skeleton`). */
export const SVG_SKELETON = svg(
  `%3Ccircle cx='32' cy='16' r='9' fill='%23f8fafc' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Ccircle cx='29' cy='14' r='1' fill='%231f2937'/%3E` +
    `%3Ccircle cx='35' cy='14' r='1' fill='%231f2937'/%3E` +
    `%3Cpath d='M32 25 L32 44' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Cpath d='M24 29 L40 29 M24 34 L40 34 M24 39 L40 39' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Cpath d='M32 28 L20 36 M32 28 L44 36 M32 44 L24 56 M32 44 L40 56' stroke='%23475569' stroke-width='2'/%3E`,
);

/** A scarecrow: straw hat, head, red plaid body on a pole (word `scarecrow`). */
export const SVG_SCARECROW = svg(
  `%3Crect x='30' y='30' width='4' height='26' fill='%2378350f'/%3E` +
    `%3Crect x='16' y='34' width='32' height='4' fill='%2378350f'/%3E` +
    `%3Ccircle cx='32' cy='22' r='8' fill='%23fde68a' stroke='%2392400e' stroke-width='2'/%3E` +
    `%3Cpolygon points='20,16 44,16 32,6' fill='%23f59e0b' stroke='%2392400e' stroke-width='2'/%3E` +
    `%3Crect x='18' y='16' width='28' height='3' fill='%23f59e0b'/%3E` +
    `%3Crect x='22' y='32' width='20' height='16' fill='%23ef4444' stroke='%237f1d1d' stroke-width='1'/%3E` +
    `%3Cpath d='M32 32 L32 48 M22 40 L42 40' stroke='%237f1d1d' stroke-width='1'/%3E`,
);

/** A serving tray with a plate and a cup (word `tray`). */
export const SVG_TRAY = svg(
  `%3Crect x='8' y='38' width='48' height='8' rx='3' fill='%2394a3b8' stroke='%23475569' stroke-width='2'/%3E` +
    `%3Crect x='4' y='40' width='6' height='4' fill='%23475569'/%3E` +
    `%3Crect x='54' y='40' width='6' height='4' fill='%23475569'/%3E` +
    `%3Cellipse cx='22' cy='36' rx='9' ry='3' fill='%23ffffff' stroke='%23475569' stroke-width='1'/%3E` +
    `%3Crect x='38' y='26' width='10' height='10' rx='2' fill='%233b82f6' stroke='%231e3a8a' stroke-width='1'/%3E`,
);

/** A diving mask with a snorkel tube (word `snorkel`). */
export const SVG_SNORKEL = svg(
  `%3Crect x='12' y='26' width='30' height='16' rx='8' fill='%230ea5e9' stroke='%230369a1' stroke-width='2'/%3E` +
    `%3Ccircle cx='21' cy='34' r='5' fill='%23e0f2fe' stroke='%230369a1' stroke-width='1'/%3E` +
    `%3Ccircle cx='33' cy='34' r='5' fill='%23e0f2fe' stroke='%230369a1' stroke-width='1'/%3E` +
    `%3Cpath d='M42 30 L52 30 L52 12' fill='none' stroke='%230369a1' stroke-width='4'/%3E` +
    `%3Crect x='50' y='8' width='6' height='4' fill='%230369a1'/%3E`,
);

/** Two blue swim flippers (word `flippers`). */
export const SVG_FLIPPERS = svg(
  `%3Cpolygon points='14,14 26,20 22,52 12,52' fill='%232563eb' stroke='%231e3a8a' stroke-width='2'/%3E` +
    `%3Cpolygon points='38,14 50,20 52,52 42,52' fill='%232563eb' stroke='%231e3a8a' stroke-width='2'/%3E` +
    `%3Crect x='14' y='14' width='10' height='8' fill='%231e3a8a'/%3E` +
    `%3Crect x='40' y='14' width='10' height='8' fill='%231e3a8a'/%3E`,
);


/** Two children holding hands (word `friend`): one face alone read as
 * `child`/`boy`/`girl`, never as a friend. DRAFT: reviewer to measure. */
export const SVG_FRIEND = svg(
  `%3Ccircle cx='22' cy='18' r='8' fill='%23f2c89b' stroke='%2392400e' stroke-width='2'/%3E` +
    `%3Ccircle cx='42' cy='18' r='8' fill='%23c68642' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='14' y='26' width='16' height='18' rx='4' fill='%233b82f6'/%3E` +
    `%3Crect x='34' y='26' width='16' height='18' rx='4' fill='%23ef4444'/%3E` +
    `%3Cpath d='M30 32 L34 32' stroke='%2392400e' stroke-width='4'/%3E` +
    `%3Crect x='16' y='44' width='5' height='12' fill='%231e3a8a'/%3E` +
    `%3Crect x='23' y='44' width='5' height='12' fill='%231e3a8a'/%3E` +
    `%3Crect x='36' y='44' width='5' height='12' fill='%237f1d1d'/%3E` +
    `%3Crect x='43' y='44' width='5' height='12' fill='%237f1d1d'/%3E`,
);

/** A museum: columns, steps and a dinosaur over the door (word `museum`),
 * told apart from the bank's coin. DRAFT: reviewer to measure. */
export const SVG_MUSEUM = svg(
  `%3Cpolygon points='8,16 56,16 32,6' fill='%23b45309' stroke='%2378350f' stroke-width='2'/%3E` +
    `%3Crect x='10' y='18' width='44' height='4' fill='%23d97706'/%3E` +
    `%3Crect x='13' y='22' width='5' height='24' fill='%23e7e5e4' stroke='%2378716c'/%3E` +
    `%3Crect x='46' y='22' width='5' height='24' fill='%23e7e5e4' stroke='%2378716c'/%3E` +
    `%3Cpath d='M24 40 Q28 30 34 32 L40 28 L42 32 L36 36 L38 42 L34 42 L32 38 L28 42 L25 42 Z' fill='%234d7c0f'/%3E` +
    `%3Crect x='8' y='46' width='48' height='4' fill='%23a8a29e'/%3E` +
    `%3Crect x='5' y='50' width='54' height='4' fill='%2378716c'/%3E`,
);

/** A bank: a plain building with a big gold coin (word `bank`), told
 * apart from the museum's columns and dinosaur. DRAFT. */
export const SVG_BANK = svg(
  `%3Crect x='12' y='24' width='40' height='30' fill='%23fde68a' stroke='%2392400e' stroke-width='2'/%3E` +
    `%3Cpolygon points='8,24 56,24 32,12' fill='%2392400e'/%3E` +
    `%3Ccircle cx='32' cy='38' r='10' fill='%23facc15' stroke='%23a16207' stroke-width='2'/%3E` +
    `%3Cpath d='M32 31 L32 45 M28 35 Q32 32 36 35 Q36 39 32 39 Q28 39 28 43 Q32 46 36 43' fill='none' stroke='%23a16207' stroke-width='2'/%3E` +
    `%3Crect x='8' y='54' width='48' height='4' fill='%2378716c'/%3E`,
);

/** A blue-and-white striped ball (word `ball`): the football read as a
 * red spinning top's pair on toy boards. DRAFT. */
export const SVG_BALL = svg(
  `%3Ccircle cx='32' cy='32' r='22' fill='%23ffffff' stroke='%231e3a8a' stroke-width='2'/%3E` +
    `%3Cpath d='M14 20 Q32 30 50 20 L50 30 Q32 40 14 30 Z' fill='%232563eb'/%3E` +
    `%3Cpath d='M14 44 Q32 34 50 44 L46 52 Q32 44 18 52 Z' fill='%232563eb'/%3E`,
);

/** A green apple with a leaf (word `apple`), told apart from the red
 * tomato beside it. DRAFT. */
export const SVG_APPLE = svg(
  `%3Cpath d='M32 22 Q26 14 18 18 Q10 24 14 38 Q18 52 26 52 Q30 52 32 50 Q34 52 38 52 Q46 52 50 38 Q54 24 46 18 Q38 14 32 22 Z' fill='%2384cc16' stroke='%233f6212' stroke-width='2'/%3E` +
    `%3Cpath d='M32 20 Q32 12 38 8' fill='none' stroke='%2378350f' stroke-width='3'/%3E` +
    `%3Cpath d='M38 8 Q48 6 48 14 Q40 16 38 8 Z' fill='%2316a34a'/%3E`,
);

/** Word → self-drawn SVG picture, for Look words with no good emoji. */
export const LOOK_SVG_PICTURES: Readonly<Record<string, string>> = {
  eraser: SVG_ERASER,
  desk: SVG_DESK,
  table: SVG_TABLE,
  'pencil case': SVG_PENCIL_CASE,
  sharpener: SVG_SHARPENER,
  board: SVG_BOARD,
  nurse: SVG_NURSE_CAP,
  face: SVG_FACE,
  thumb: SVG_THUMB,
  bat: SVG_BAT,
  bed: SVG_BED,
  shower: SVG_SHOWER,
  jeans: SVG_JEANS,
  skirt: SVG_SKIRT,
  'beach ball': SVG_BEACH_BALL,
  ocean: SVG_OCEAN,
  poster: SVG_POSTER,
  marble: SVG_MARBLE,
  skeleton: SVG_SKELETON,
  scarecrow: SVG_SCARECROW,
  tray: SVG_TRAY,
  snorkel: SVG_SNORKEL,
  flippers: SVG_FLIPPERS,
  friend: SVG_FRIEND,
  museum: SVG_MUSEUM,
  bank: SVG_BANK,
  ball: SVG_BALL,
  apple: SVG_APPLE,
};
