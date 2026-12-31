// Eight pictures drawn for the Vietnamese word table, for things no emoji
// names plainly: a glass cup with a handle, a rice bowl, a standing fan with
// its cage, a two-burner gas stove with blue flames, a two-leaf gate between
// two posts, a two-door fridge with handles, and a four-blade pinwheel on a
// stick. Same encoding as the English drawn pictures: 64×64 viewBox, `<`/`>`
// as %3C/%3E, `#` as %23, single quotes inside.
import { SVG_FRIEND } from '../english/content/look/look-friend-picture';

const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E${inner}%3C/svg%3E`;

/** A glass cup with a handle, water inside. */
const CUP = svg(
  `%3Cpath d='M16 12 L44 12 L41 54 L19 54 Z' fill='%23e0f2fe' stroke='%23334155' stroke-width='3' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M18 24 L42 24 L40 50 L20 50 Z' fill='%2338bdf8'/%3E` +
    `%3Cpath d='M44 20 C54 20 54 38 43 40' fill='none' stroke='%23334155' stroke-width='4'/%3E` +
    `%3Cline x1='23' y1='18' x2='25' y2='44' stroke='%23ffffff' stroke-width='3' stroke-linecap='round'/%3E`,
);

/** A rice bowl: blue rim band, white rice heaped, a foot. */
const BOWL = svg(
  `%3Cpath d='M8 26 L56 26 C54 44 44 54 32 54 C20 54 10 44 8 26 Z' fill='%233b82f6' stroke='%23334155' stroke-width='3' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M12 34 C20 38 44 38 52 34 C50 42 42 50 32 50 C22 50 14 42 12 34 Z' fill='%23ffffff'/%3E` +
    `%3Cpath d='M13 26 C16 13 26 8 32 8 C38 8 48 13 51 26 Z' fill='%23ffffff' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Ccircle cx='25' cy='17' r='3' fill='%23fde68a'/%3E%3Ccircle cx='37' cy='15' r='3' fill='%23fde68a'/%3E%3Ccircle cx='32' cy='20' r='3' fill='%23fde68a'/%3E` +
    `%3Crect x='24' y='54' width='16' height='5' rx='2' fill='%23334155'/%3E`,
);

/** A standing fan: round cage with spokes, three blades, stem and base. */
const FAN = svg(
  `%3Ccircle cx='32' cy='26' r='21' fill='%23e0f2fe' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Cpath d='M32 26 L32 8 A18 18 0 0 1 46 18 Z' fill='%2338bdf8'/%3E` +
    `%3Cpath d='M32 26 L47 35 A18 18 0 0 1 32 44 Z' fill='%2338bdf8'/%3E` +
    `%3Cpath d='M32 26 L17 35 A18 18 0 0 1 18 17 Z' fill='%2338bdf8'/%3E` +
    `%3Ccircle cx='32' cy='26' r='12' fill='none' stroke='%2394a3b8' stroke-width='2'/%3E` +
    `%3Cline x1='32' y1='5' x2='32' y2='47' stroke='%2394a3b8' stroke-width='2'/%3E` +
    `%3Cline x1='11' y1='26' x2='53' y2='26' stroke='%2394a3b8' stroke-width='2'/%3E` +
    `%3Ccircle cx='32' cy='26' r='4' fill='%23f59e0b' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Crect x='29' y='47' width='6' height='9' fill='%23334155'/%3E` +
    `%3Cellipse cx='32' cy='58' rx='15' ry='4' fill='%23334155'/%3E`,
);

/** A two-burner gas stove, blue flames under both rings, knobs in front. */
const STOVE = svg(
  `%3Crect x='6' y='30' width='52' height='24' rx='4' fill='%23cbd5e1' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Crect x='6' y='30' width='52' height='7' fill='%2394a3b8'/%3E` +
    `%3Cellipse cx='20' cy='33' rx='10' ry='3' fill='%23334155'/%3E` +
    `%3Cellipse cx='44' cy='33' rx='10' ry='3' fill='%23334155'/%3E` +
    `%3Cpath d='M13 29 C15 22 18 26 20 19 C22 26 25 22 27 29 Z' fill='%2338bdf8' stroke='%230284c7' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M37 29 C39 22 42 26 44 19 C46 26 49 22 51 29 Z' fill='%2338bdf8' stroke='%230284c7' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Ccircle cx='20' cy='46' r='4' fill='%23f59e0b' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Ccircle cx='44' cy='46' r='4' fill='%23f59e0b' stroke='%23334155' stroke-width='2'/%3E`,
);

/** A two-leaf gate between two brick posts with caps. */
const GATE = svg(
  `%3Crect x='4' y='14' width='10' height='44' fill='%23b45309' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Crect x='50' y='14' width='10' height='44' fill='%23b45309' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Crect x='2' y='8' width='14' height='7' rx='2' fill='%23dc2626' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Crect x='48' y='8' width='14' height='7' rx='2' fill='%23dc2626' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Cpath d='M14 58 L14 24 L32 18 L32 58 Z' fill='%2322c55e' stroke='%23334155' stroke-width='3' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M50 58 L50 24 L32 18 L32 58 Z' fill='%2316a34a' stroke='%23334155' stroke-width='3' stroke-linejoin='round'/%3E` +
    `%3Cline x1='20' y1='26' x2='20' y2='54' stroke='%23bbf7d0' stroke-width='3'/%3E` +
    `%3Cline x1='44' y1='26' x2='44' y2='54' stroke='%23bbf7d0' stroke-width='3'/%3E` +
    `%3Ccircle cx='29' cy='40' r='3' fill='%23f59e0b' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Ccircle cx='35' cy='40' r='3' fill='%23f59e0b' stroke='%23334155' stroke-width='2'/%3E`,
);

/** A two-door fridge: freezer line across, two handles, feet. */
const FRIDGE = svg(
  `%3Crect x='16' y='5' width='32' height='53' rx='5' fill='%23e2e8f0' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Crect x='16' y='5' width='32' height='17' rx='5' fill='%23bae6fd'/%3E` +
    `%3Cline x1='16' y1='22' x2='48' y2='22' stroke='%23334155' stroke-width='3'/%3E` +
    `%3Crect x='41' y='10' width='4' height='9' rx='2' fill='%23334155'/%3E` +
    `%3Crect x='41' y='26' width='4' height='14' rx='2' fill='%23334155'/%3E` +
    `%3Crect x='20' y='30' width='9' height='7' rx='2' fill='%23f472b6'/%3E` +
    `%3Ccircle cx='25' cy='44' r='4' fill='%23facc15' stroke='%23334155' stroke-width='2'/%3E` +
    `%3Crect x='20' y='58' width='6' height='4' fill='%23334155'/%3E` +
    `%3Crect x='38' y='58' width='6' height='4' fill='%23334155'/%3E`,
);

/** A four-blade pinwheel on a stick, one colour a blade. */
const PINWHEEL = svg(
  `%3Cline x1='32' y1='30' x2='32' y2='61' stroke='%2378350f' stroke-width='4' stroke-linecap='round'/%3E` +
    `%3Cpath d='M32 28 L32 5 L47 14 Z' fill='%23ef4444' stroke='%23334155' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M32 28 L55 28 L46 43 Z' fill='%23f59e0b' stroke='%23334155' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M32 28 L32 51 L17 42 Z' fill='%2322c55e' stroke='%23334155' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Cpath d='M32 28 L9 28 L18 13 Z' fill='%233b82f6' stroke='%23334155' stroke-width='2' stroke-linejoin='round'/%3E` +
    `%3Ccircle cx='32' cy='28' r='4' fill='%23ffffff' stroke='%23334155' stroke-width='2'/%3E`,
);

export const VIET_DRAWN_PICTURES: Readonly<Record<string, string>> = {
  cup: CUP,
  bowl: BOWL,
  fan: FAN,
  stove: STOVE,
  gate: GATE,
  fridge: FRIDGE,
  pinwheel: PINWHEEL,
  friend: SVG_FRIEND,
};
