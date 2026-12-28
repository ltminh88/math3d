// Two children holding hands, one arm round the other's shoulder (word
// `friend`): one face alone read as `child`/`boy`/`girl`, never as a
// friend. Eyes, smiles and hair on both heads, so it reads at 56 px.
// Its own file: look-svg-pictures.ts is already past 200 lines on main.
const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E${inner}%3C/svg%3E`;

export const SVG_FRIEND = svg(
  // Legs and shoes.
  `%3Crect x='13' y='48' width='6' height='10' fill='%231e3a8a'/%3E` +
    `%3Crect x='22' y='48' width='6' height='10' fill='%231e3a8a'/%3E` +
    `%3Crect x='37' y='48' width='6' height='10' fill='%237f1d1d'/%3E` +
    `%3Crect x='46' y='48' width='6' height='10' fill='%237f1d1d'/%3E` +
    // Bodies.
    `%3Crect x='9' y='31' width='23' height='19' rx='6' fill='%233b82f6'/%3E` +
    `%3Crect x='33' y='31' width='23' height='19' rx='6' fill='%23ef4444'/%3E` +
    // The left child's arm round the right child's shoulder, and hands held.
    `%3Cpath d='M28 35 Q38 30 47 34' fill='none' stroke='%23f2c89b' stroke-width='5' stroke-linecap='round'/%3E` +
    `%3Cpath d='M30 44 L35 44' stroke='%23c68642' stroke-width='5' stroke-linecap='round'/%3E` +
    // Heads.
    `%3Ccircle cx='20' cy='20' r='10' fill='%23f2c89b' stroke='%2392400e' stroke-width='1.5'/%3E` +
    `%3Ccircle cx='45' cy='20' r='10' fill='%23c68642' stroke='%2378350f' stroke-width='1.5'/%3E` +
    // Hair: a dark cap on the left, a black bob on the right.
    `%3Cpath d='M10 19 Q11 9 20 9 Q29 9 30 19 Q25 14 20 14 Q15 14 10 19 Z' fill='%233f2d20'/%3E` +
    `%3Cpath d='M35 22 Q34 9 45 9 Q56 9 55 22 L51 22 Q52 14 45 14 Q38 14 39 22 Z' fill='%23111111'/%3E` +
    // Eyes and smiles.
    `%3Ccircle cx='16.5' cy='20' r='1.7' fill='%231f2937'/%3E` +
    `%3Ccircle cx='23.5' cy='20' r='1.7' fill='%231f2937'/%3E` +
    `%3Ccircle cx='41.5' cy='20' r='1.7' fill='%231f2937'/%3E` +
    `%3Ccircle cx='48.5' cy='20' r='1.7' fill='%231f2937'/%3E` +
    `%3Cpath d='M16 24 Q20 28 24 24' fill='none' stroke='%231f2937' stroke-width='1.8' stroke-linecap='round'/%3E` +
    `%3Cpath d='M41 24 Q45 28 49 24' fill='none' stroke='%231f2937' stroke-width='1.8' stroke-linecap='round'/%3E`,
);
