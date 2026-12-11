// Self-drawn SVG scenes for value-check: stick figures acting out a value (sharing, helping,
// tidying…) or a plain other action. Each option names a scene code; the drawing is built here
// so the content file stays a list. 96×72 viewBox, no text in the picture.
const svg = (inner: string): string =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 72'%3E` +
  `${inner.replaceAll('<', '%3C').replaceAll('>', '%3E').replaceAll('#', '%23')}%3C/svg%3E`;

type Pose =
  | 'stand'
  | 'wave'
  | 'give'
  | 'hold'
  | 'sweep'
  | 'carry'
  | 'sit'
  | 'bend'
  | 'clap'
  | 'run';

/** One figure at x (feet on y=64), shirt color, facing right unless flipped. */
function figure(x: number, shirt: string, pose: Pose, flip = false): string {
  const d = flip ? -1 : 1;
  const arm = (x2: number, y2: number) =>
    `<line x1='${x}' y1='34' x2='${x + d * x2}' y2='${y2}' stroke='#334155' stroke-width='3' stroke-linecap='round'/>`;
  const arms: Record<Pose, string> = {
    stand: arm(7, 44) + arm(-7, 44),
    wave: arm(9, 22) + arm(-7, 44),
    give: arm(14, 36) + arm(-7, 44),
    hold: arm(11, 42) + arm(5, 46),
    sweep: arm(12, 40) + arm(8, 48),
    carry: arm(12, 42) + arm(12, 48),
    sit: arm(10, 42) + arm(-6, 44),
    bend: arm(12, 48) + arm(-4, 46),
    clap: arm(10, 26) + arm(-10, 26),
    run: arm(10, 30) + arm(-10, 42),
  };
  const headY = pose === 'bend' ? 22 : 18;
  const hipY = pose === 'sit' ? 48 : 46;
  const legs =
    pose === 'sit'
      ? `<line x1='${x}' y1='48' x2='${x + d * 11}' y2='48' stroke='#334155' stroke-width='3' stroke-linecap='round'/>` +
        `<line x1='${x + d * 11}' y1='48' x2='${x + d * 11}' y2='62' stroke='#334155' stroke-width='3' stroke-linecap='round'/>`
      : pose === 'run'
        ? `<line x1='${x}' y1='46' x2='${x + d * 11}' y2='58' stroke='#334155' stroke-width='3' stroke-linecap='round'/>` +
          `<line x1='${x}' y1='46' x2='${x - d * 10}' y2='54' stroke='#334155' stroke-width='3' stroke-linecap='round'/>`
        : `<line x1='${x}' y1='46' x2='${x - 6}' y2='64' stroke='#334155' stroke-width='3' stroke-linecap='round'/>` +
          `<line x1='${x}' y1='46' x2='${x + 6}' y2='64' stroke='#334155' stroke-width='3' stroke-linecap='round'/>`;
  return (
    `<circle cx='${x}' cy='${headY}' r='7' fill='#fcd9b8' stroke='#334155' stroke-width='2'/>` +
    `<line x1='${x}' y1='${headY + 7}' x2='${x}' y2='${hipY}' stroke='${shirt}' stroke-width='7' stroke-linecap='round'/>` +
    arms[pose] +
    legs
  );
}

const ground = `<line x1='4' y1='64' x2='92' y2='64' stroke='#94a3b8' stroke-width='2'/>`;
const ball = (x: number, y: number) =>
  `<circle cx='${x}' cy='${y}' r='6' fill='#ef4444' stroke='#991b1b' stroke-width='2'/>`;
const box = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='16' height='13' fill='#d97706' stroke='#92400e' stroke-width='2'/>`;
const book = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='13' height='10' fill='#3b82f6' stroke='#1e40af' stroke-width='2'/>`;
const cake = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='16' height='9' fill='#f9a8d4' stroke='#be185d' stroke-width='2'/>` +
  `<rect x='${x + 2}' y='${y - 5}' width='12' height='5' fill='#ffffff' stroke='#be185d' stroke-width='1'/>`;
const flower = (x: number, y: number) =>
  `<line x1='${x}' y1='${y + 12}' x2='${x}' y2='${y}' stroke='#16a34a' stroke-width='2'/>` +
  `<circle cx='${x}' cy='${y - 3}' r='5' fill='#f472b6' stroke='#be185d' stroke-width='1'/>`;
const umbrella = (x: number, y: number) =>
  `<path d='M${x - 20} ${y} A20 14 0 0 1 ${x + 20} ${y} Z' fill='#38bdf8' stroke='#0369a1' stroke-width='2'/>` +
  `<line x1='${x}' y1='${y}' x2='${x}' y2='${y + 18}' stroke='#334155' stroke-width='2'/>`;
const rain = [14, 30, 46, 62, 78]
  .map((x) => `<line x1='${x}' y1='4' x2='${x - 3}' y2='12' stroke='#38bdf8' stroke-width='2'/>`)
  .join('');
const broom = (x: number, y: number) =>
  `<line x1='${x}' y1='${y}' x2='${x + 10}' y2='${y + 22}' stroke='#92400e' stroke-width='3'/>` +
  `<path d='M${x + 6} ${y + 22} L${x + 16} ${y + 22} L${x + 13} ${y + 30} L${x + 8} ${y + 30} Z' fill='#f59e0b'/>`;
const plant = (x: number, y: number) =>
  `<path d='M${x - 7} ${y} L${x + 7} ${y} L${x + 5} ${y + 12} L${x - 5} ${y + 12} Z' fill='#b45309'/>` +
  `<path d='M${x} ${y} Q${x - 9} ${y - 12} ${x - 3} ${y - 16} Q${x} ${y - 8} ${x + 3} ${y - 16} Q${x + 9} ${y - 12} ${x} ${y} Z' fill='#22c55e'/>`;
const dog = (x: number, y: number) =>
  `<ellipse cx='${x}' cy='${y}' rx='13' ry='8' fill='#a16207'/>` +
  `<circle cx='${x + 13}' cy='${y - 6}' r='6' fill='#a16207'/>` +
  `<path d='M${x + 18} ${y - 4} L${x + 24} ${y - 2} L${x + 18} ${y} Z' fill='#854d0e'/>` +
  `<line x1='${x - 8}' y1='${y + 6}' x2='${x - 8}' y2='${y + 14}' stroke='#854d0e' stroke-width='3'/>` +
  `<line x1='${x + 8}' y1='${y + 6}' x2='${x + 8}' y2='${y + 14}' stroke='#854d0e' stroke-width='3'/>` +
  `<path d='M${x - 13} ${y - 4} Q${x - 20} ${y - 12} ${x - 16} ${y - 16}' fill='none' stroke='#854d0e' stroke-width='3'/>`;
const cat = (x: number, y: number) =>
  `<ellipse cx='${x}' cy='${y}' rx='10' ry='6' fill='#f59e0b'/>` +
  `<circle cx='${x + 10}' cy='${y - 5}' r='5' fill='#f59e0b'/>` +
  `<path d='M${x + 6} ${y - 9} L${x + 7} ${y - 14} L${x + 10} ${y - 10} Z' fill='#f59e0b'/>` +
  `<path d='M${x + 11} ${y - 10} L${x + 14} ${y - 14} L${x + 15} ${y - 8} Z' fill='#f59e0b'/>` +
  `<path d='M${x - 10} ${y - 2} Q${x - 17} ${y - 10} ${x - 13} ${y - 15}' fill='none' stroke='#d97706' stroke-width='3'/>`;
const wallet = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='15' height='10' rx='2' fill='#7c2d12' stroke='#431407' stroke-width='2'/>`;
const bin = (x: number, y: number) =>
  `<path d='M${x} ${y} L${x + 14} ${y} L${x + 12} ${y + 18} L${x + 2} ${y + 18} Z' fill='#64748b' stroke='#334155' stroke-width='2'/>`;
const blocks = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='10' height='10' fill='#ef4444'/>` +
  `<rect x='${x + 11}' y='${y}' width='10' height='10' fill='#3b82f6'/>` +
  `<rect x='${x + 5}' y='${y - 11}' width='10' height='10' fill='#22c55e'/>`;
const chair = (x: number, y: number) =>
  `<line x1='${x}' y1='${y}' x2='${x}' y2='${y + 24}' stroke='#92400e' stroke-width='3'/>` +
  `<line x1='${x}' y1='${y + 12}' x2='${x + 14}' y2='${y + 12}' stroke='#92400e' stroke-width='3'/>` +
  `<line x1='${x + 13}' y1='${y + 12}' x2='${x + 13}' y2='${y + 24}' stroke='#92400e' stroke-width='3'/>`;
const shards = (x: number, y: number) =>
  `<path d='M${x} ${y} L${x + 8} ${y - 6} L${x + 10} ${y} Z' fill='#c084fc'/>` +
  `<path d='M${x + 13} ${y} L${x + 18} ${y - 5} L${x + 21} ${y} Z' fill='#a855f7'/>`;
const stage =
  `<rect x='10' y='58' width='76' height='6' fill='#b45309'/>` +
  `<line x1='8' y1='6' x2='8' y2='58' stroke='#be123c' stroke-width='5'/>` +
  `<line x1='88' y1='6' x2='88' y2='58' stroke='#be123c' stroke-width='5'/>`;
const sun = `<circle cx='82' cy='12' r='7' fill='#facc15' stroke='#eab308' stroke-width='2'/>`;
const tree = (x: number) =>
  `<rect x='${x - 3}' y='40' width='6' height='24' fill='#92400e'/>` +
  `<circle cx='${x}' cy='30' r='15' fill='#22c55e'/>`;
const cup = (x: number, y: number) =>
  `<path d='M${x} ${y} L${x + 11} ${y} L${x + 9} ${y + 10} L${x + 2} ${y + 10} Z' fill='#38bdf8' stroke='#0369a1' stroke-width='1'/>`;
const bag = (x: number, y: number) =>
  `<rect x='${x}' y='${y}' width='15' height='17' rx='4' fill='#f97316' stroke='#c2410c' stroke-width='2'/>` +
  `<path d='M${x + 3} ${y} Q${x + 7} ${y - 7} ${x + 12} ${y}' fill='none' stroke='#c2410c' stroke-width='2'/>`;
const kite = (x: number, y: number) =>
  `<path d='M${x} ${y - 12} L${x + 10} ${y} L${x} ${y + 14} L${x - 10} ${y} Z' fill='#ef4444' stroke='#991b1b' stroke-width='2'/>` +
  `<path d='M${x} ${y + 14} Q${x - 6} ${y + 24} ${x - 14} ${y + 30}' fill='none' stroke='#334155' stroke-width='1'/>`;

const A = '#2563eb';
const B = '#db2777';
const C = '#16a34a';

/** The drawing for one scene code (see the content list for what each code shows). */
export function valueCheckPicture(code: string): string {
  const scenes: Record<string, string> = {
    'share-ball': figure(30, A, 'give') + figure(66, B, 'give', true) + ball(48, 38),
    'alone-ball': figure(38, A, 'hold') + ball(52, 44) + figure(78, B, 'stand', true),
    'grab-ball': figure(34, A, 'hold') + ball(48, 44) + figure(66, B, 'give', true),
    'share-cake': figure(28, A, 'give') + figure(68, B, 'give', true) + cake(40, 40),
    'eat-cake': figure(40, A, 'hold') + cake(54, 40) + figure(80, B, 'stand', true),
    'give-flower': figure(30, A, 'give') + figure(66, B, 'give', true) + flower(48, 34),
    'hold-flower': figure(40, A, 'hold') + flower(54, 34) + figure(80, B, 'stand', true),
    'feed-cat': figure(34, A, 'bend') + cat(62, 56) + cup(50, 56),
    'chase-cat': figure(30, A, 'run') + cat(66, 56),
    'umbrella-two': rain + umbrella(48, 18) + figure(38, A, 'hold') + figure(60, B, 'stand', true),
    'umbrella-one': rain + umbrella(34, 18) + figure(34, A, 'hold') + figure(74, B, 'stand', true),
    wave: figure(32, A, 'wave') + figure(66, B, 'wave', true),
    'turn-away': figure(32, A, 'wave') + figure(66, B, 'stand'),
    clap: figure(30, A, 'clap') + figure(62, B, 'clap', true),
    'play-ball': figure(26, A, 'give') + ball(48, 30) + figure(72, B, 'give', true),
    'read-to': figure(30, A, 'hold') + book(42, 38) + figure(66, B, 'sit', true) + chair(62, 40),
    'read-alone': figure(42, A, 'hold') + book(54, 38) + figure(80, B, 'stand', true),
    'carry-box': figure(28, A, 'carry') + box(40, 40) + figure(68, B, 'carry', true),
    'watch-carry': figure(34, A, 'carry') + box(46, 40) + figure(78, B, 'stand', true),
    'help-up': figure(36, A, 'give') + figure(64, B, 'sit', true),
    'walk-past': figure(30, A, 'run') + figure(66, B, 'sit', true),
    sweep: figure(38, A, 'sweep') + broom(50, 36),
    'tidy-blocks': figure(34, A, 'bend') + box(52, 50) + blocks(54, 40),
    'mess-blocks': figure(34, A, 'stand') + blocks(56, 54) + ball(80, 58),
    'bin-trash': figure(36, A, 'give') + bin(58, 46) + cup(52, 34),
    'drop-trash': figure(36, A, 'give') + cup(54, 58) + bin(74, 46),
    'water-plant': figure(34, A, 'give') + cup(48, 32) + plant(66, 50),
    'dry-plant': figure(34, A, 'stand') + plant(64, 50) + sun,
    'return-wallet': figure(28, A, 'give') + wallet(42, 34) + figure(70, B, 'give', true),
    'hide-wallet': figure(40, A, 'hold') + wallet(28, 42) + figure(76, B, 'stand', true),
    'tell-vase': figure(30, A, 'wave') + shards(48, 62) + figure(74, B, 'stand', true),
    'hide-vase': figure(36, A, 'bend') + shards(54, 62),
    'face-dog': figure(32, A, 'stand') + dog(64, 50),
    'run-dog': figure(28, A, 'run', true) + dog(68, 50),
    'sing-stage': stage + figure(48, A, 'wave'),
    'hide-stage': stage + figure(84, A, 'stand'),
    'wait-turn':
      figure(24, A, 'stand') + figure(48, B, 'stand') + figure(72, C, 'give', true) + ball(60, 38),
    'push-queue': figure(30, A, 'give') + figure(52, B, 'bend') + figure(78, C, 'stand', true),
    'hold-bag': figure(30, A, 'give') + bag(44, 38) + figure(70, B, 'stand', true),
    'carry-bag': figure(42, A, 'carry') + bag(54, 40) + figure(80, B, 'stand', true),
    'plant-tree': figure(34, A, 'bend') + tree(68),
    'sit-tree': figure(38, A, 'sit') + tree(70),
    'give-kite': figure(28, A, 'give') + kite(52, 24) + figure(74, B, 'give', true),
    'fly-kite': figure(36, A, 'hold') + kite(64, 22) + figure(84, B, 'stand', true),
    'give-book': figure(28, A, 'give') + book(42, 36) + figure(68, B, 'give', true),
    'keep-book': figure(40, A, 'hold') + book(52, 38) + figure(80, B, 'stand', true),
    'tidy-chairs': figure(30, A, 'give') + chair(48, 40) + chair(68, 40),
    'mess-chairs':
      chair(30, 44) +
      `<g transform='rotate(70 62 54)'>${chair(56, 40)}</g>` +
      figure(84, A, 'stand', true),
  };
  const inner = scenes[code];
  if (!inner) throw new Error(`value-check: no drawing for scene "${code}"`);
  return svg(ground + inner);
}
