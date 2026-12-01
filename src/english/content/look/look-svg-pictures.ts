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
};
