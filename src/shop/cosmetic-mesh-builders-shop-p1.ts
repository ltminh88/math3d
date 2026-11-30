// Shop Phase 1 (20 items, 150–1 000 coins): the same low-poly vertex-colour parts
// as the earlier builders. Outfits sit outside the wearer (phase-22 visibility test):
// VLM head items clear his hat cone (r 0.58 at the brim) or sit above its tip;
// neck rings clear the robe (r 0.47 at y 1.2); back panels sit behind the robe
// (z -0.62 anchor). Avatar head items sit above the hair (top y 2.21); neck rings
// clear the shirt corners (0.42); back panels sit behind the backpack (z -0.64).
// Decor stays within ~2 units wide so neighbouring village spots (≥1.8 apart) do
// not overlap.
import { box, cylinder, type Part, ring, sphere } from './vertex-color-parts';

const GOLD = 0xffd064;
const WOOD = 0x8c6947;
const DARK_WOOD = 0x6b4a1c;
const RED = 0xe8562f;
const CREAM = 0xfff1cb;
const PINK = 0xf18e81;
const YELLOW = 0xffce58;
const LEAF = 0x5aab59;
const PURPLE = 0x6c5aa8;
const SKY = 0x6fc3d6;
const STONE = 0x8c8c8c;

const around = (
  count: number,
  radius: number,
  y: number,
  part: (x: number, z: number, i: number) => Part,
) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    return part(Math.cos(angle) * radius, Math.sin(angle) * radius, i);
  }).map((p) => ({ ...p, at: [p.at?.[0] ?? 0, y + (p.at?.[1] ?? 0), p.at?.[2] ?? 0] as const }));

// --- VLM (anchors: head = brim top, neck, back) -------------------------------------------
export const vlmGoldenCape = (): Part[] => [
  box(1.0, 1.15, 0.06, GOLD, [0, 0, 0], [-0.1, 0, 0]),
  box(1.08, 0.1, 0.1, 0x8c5a2b, [0, 0.55, 0.02]),
  sphere(0.09, YELLOW, [-0.25, 0.2, -0.05], [1, 1, 0.4]),
  sphere(0.07, CREAM, [0.2, -0.25, -0.05], [1, 1, 0.4]),
];

export const vlmCrystalCrown = (): Part[] => [
  // Ring wider than the hat cone at this height (r 0.44 at y 1.98), crystals point up.
  ring(0.62, 0.05, SKY, [0, 0.1, 0]),
  ...around(5, 0.6, 0.28, (x, z) => cylinder(0.02, 0.09, 0.3, SKY, [x, 0, z])),
  sphere(0.06, YELLOW, [0, 0.32, 0.55]),
];

export const vlmSunMedal = (): Part[] => [
  ring(0.52, 0.035, GOLD, [0, 0.02, 0]),
  // Sun disc facing forward, clear of the beard (r 0.22 at [0, 1.28, 0.33]).
  cylinder(0.16, 0.16, 0.04, YELLOW, [0, -0.15, 0.55], [Math.PI / 2, 0, 0], 10),
  sphere(0.05, YELLOW, [-0.2, -0.15, 0.55]),
  sphere(0.05, YELLOW, [0.2, -0.15, 0.55]),
  sphere(0.05, YELLOW, [0, 0.05, 0.55]),
  sphere(0.05, YELLOW, [0, -0.35, 0.55]),
];

export const vlmMagicScroll = (): Part[] => [
  // Horizontal roll on top, paper hanging below it, red seal in the middle.
  cylinder(0.09, 0.09, 0.7, CREAM, [0, 0.32, -0.05], [0, 0, Math.PI / 2]),
  box(0.3, 0.5, 0.04, CREAM, [0, -0.2, -0.05]),
  sphere(0.06, RED, [0, 0.05, -0.08]),
];

export const vlmPhoenixCape = (): Part[] => [
  box(1.1, 1.3, 0.06, RED, [0, 0, 0], [-0.12, 0, 0]),
  box(1.15, 0.12, 0.12, GOLD, [0, 0.6, 0.05]),
  sphere(0.1, YELLOW, [0, 0.3, -0.05], [1, 1, 0.4]),
  // Flame tips along the bottom edge, pushed back (z -0.12) so they clear the
  // robe cone (r 0.655 at y 0.25); a ring placement would swing one tip forward
  // into the robe.
  sphere(0.09, YELLOW, [-0.4, -0.55, -0.12], [1, 1, 0.4]),
  sphere(0.09, YELLOW, [0, -0.55, -0.12], [1, 1, 0.4]),
  sphere(0.09, YELLOW, [0.4, -0.55, -0.12], [1, 1, 0.4]),
];

export const vlmStarCrown = (): Part[] => [
  // Band wider than the hat cone at this height (r 0.47 at y 1.89); points rise
  // past the hat tip (y 2.625, local 0.745).
  cylinder(0.5, 0.58, 0.18, GOLD, [0, 0.1, 0], undefined, 10),
  ...around(5, 0.5, 0.35, (x, z) => sphere(0.08, YELLOW, [x, 0, z])),
  sphere(0.09, YELLOW, [0, 0.55, 0]),
];

export const vlmDragonStaff = (): Part[] => [
  cylinder(0.05, 0.06, 1.5, WOOD, [0.35, 0.1, -0.05]),
  sphere(0.16, SKY, [0.35, 0.95, -0.05]),
  sphere(0.08, YELLOW, [0.35, 0.95, 0.12], [1, 1, 0.5]),
  ring(0.12, 0.03, GOLD, [0.35, 0.7, -0.05]),
];

// --- Player avatar (anchors: head = above the hair, neck, back) ----------------------------
export const avatarFoxEars = (): Part[] => [
  // Ears above the hair (top y 2.21, local 0.11); inner ears face forward.
  cylinder(0.02, 0.16, 0.3, RED, [-0.2, 0.28, 0], [0, 0, 0.25]),
  cylinder(0.02, 0.16, 0.3, RED, [0.2, 0.28, 0], [0, 0, -0.25]),
  cylinder(0.01, 0.08, 0.18, CREAM, [-0.2, 0.26, 0.03], [0, 0, 0.25]),
  cylinder(0.01, 0.08, 0.18, CREAM, [0.2, 0.26, 0.03], [0, 0, -0.25]),
];

export const avatarStarScarf = (): Part[] => [
  ring(0.5, 0.06, 0x9774b8, [0, 0, 0]),
  ring(0.505, 0.06, CREAM, [0, 0.02, 0]),
  box(0.18, 0.42, 0.08, 0x9774b8, [0.2, -0.22, 0.38], [-0.2, 0, 0.15]),
  sphere(0.07, YELLOW, [0.22, -0.42, 0.4]),
];

export const avatarMagicCape = (): Part[] => [
  box(0.95, 1.05, 0.06, PURPLE, [0, -0.05, 0], [-0.1, 0, 0]),
  box(1.0, 0.1, 0.1, GOLD, [0, 0.45, 0.02]),
  sphere(0.08, YELLOW, [-0.2, 0.15, -0.05], [1, 1, 0.4]),
  sphere(0.08, YELLOW, [0.22, -0.2, -0.05], [1, 1, 0.4]),
];

export const avatarUnicornHorn = (): Part[] => [
  // Horn above the hair, tilted slightly forward; gold bands wrap it.
  cylinder(0.02, 0.12, 0.5, CREAM, [0, 0.35, 0.05], [0.25, 0, 0]),
  cylinder(0.13, 0.13, 0.04, GOLD, [0, 0.2, 0.03], [0.25, 0, 0]),
  cylinder(0.1, 0.1, 0.04, GOLD, [0, 0.38, 0.06], [0.25, 0, 0]),
  sphere(0.05, PINK, [0, 0.62, 0.1]),
];

export const avatarDragonWings = (): Part[] => [
  sphere(0.55, RED, [-0.5, 0.15, 0], [0.8, 1, 0.12]),
  sphere(0.55, RED, [0.5, 0.15, 0], [0.8, 1, 0.12]),
  sphere(0.3, YELLOW, [-0.42, -0.35, 0], [0.8, 1, 0.14]),
  sphere(0.3, YELLOW, [0.42, -0.35, 0], [0.8, 1, 0.14]),
  cylinder(0.06, 0.06, 0.7, 0x8c5a2b, [0, 0, 0]),
];

export const avatarGoldenArmor = (): Part[] => [
  // Back plate behind the backpack (back z -0.51) + gold emblem + side straps.
  box(0.6, 0.7, 0.1, GOLD, [0, 0, -0.02]),
  sphere(0.1, RED, [0, 0.1, -0.08], [1, 1, 0.5]),
  box(0.08, 0.6, 0.05, 0x8c5a2b, [-0.32, 0, -0.05]),
  box(0.08, 0.6, 0.05, 0x8c5a2b, [0.32, 0, -0.05]),
];

// --- Village decor (anchor: the decor slot on the ground) ----------------------------------
export const decorSunflowerBed = (): Part[] => [
  box(1.6, 0.25, 0.8, 0x6b4a1c, [0, 0.12, 0]),
  ...[-0.5, 0, 0.5].flatMap((x) => [
    cylinder(0.03, 0.03, 0.7, LEAF, [x, 0.6, 0]),
    sphere(0.18, YELLOW, [x, 1.0, 0]),
    sphere(0.08, 0x8c5a2b, [x, 1.0, 0.15]),
  ]),
];

export const decorSnowman = (): Part[] => [
  sphere(0.5, CREAM, [0, 0.5, 0]),
  sphere(0.38, CREAM, [0, 1.2, 0]),
  sphere(0.28, CREAM, [0, 1.75, 0]),
  cylinder(0.02, 0.06, 0.35, RED, [0, 1.72, 0.3], [Math.PI / 2, 0, 0]),
  cylinder(0.2, 0.24, 0.25, 0x3b3b3b, [0, 2.05, 0]),
  sphere(0.05, 0x3b3b3b, [-0.1, 1.78, 0.24]),
  sphere(0.05, 0x3b3b3b, [0.1, 1.78, 0.24]),
];

export const decorMushroomHouse = (): Part[] => [
  cylinder(0.35, 0.45, 1.0, CREAM, [0, 0.5, 0]),
  sphere(0.85, RED, [0, 1.35, 0], [1, 0.6, 1]),
  sphere(0.12, CREAM, [-0.4, 1.55, 0.6]),
  sphere(0.12, CREAM, [0.35, 1.6, 0.65]),
  box(0.35, 0.5, 0.06, DARK_WOOD, [0, 0.25, 0.44]),
];

export const decorCrystalTree = (): Part[] => [
  cylinder(0.14, 0.2, 1.2, WOOD, [0, 0.6, 0]),
  cylinder(0.02, 0.12, 0.7, SKY, [0, 1.6, 0]),
  cylinder(0.02, 0.1, 0.5, 0x9bd8e6, [0.35, 1.3, 0.2], [0, 0, -0.5]),
  cylinder(0.02, 0.1, 0.5, 0x9bd8e6, [-0.35, 1.3, -0.1], [0, 0, 0.5]),
  sphere(0.15, SKY, [0, 1.15, 0.3]),
];

export const decorDragonStatue = (): Part[] => [
  cylinder(0.5, 0.6, 0.5, STONE, [0, 0.25, 0], undefined, 10),
  sphere(0.35, STONE, [0, 0.8, 0], [1, 1.2, 1]),
  sphere(0.22, STONE, [0, 1.35, 0.15]),
  cylinder(0.02, 0.05, 0.3, GOLD, [0, 1.55, 0.15]),
  sphere(0.3, STONE, [-0.4, 1.0, -0.1], [0.7, 1, 0.15]),
  sphere(0.3, STONE, [0.4, 1.0, -0.1], [0.7, 1, 0.15]),
];

export const decorRainbowFountain = (): Part[] => [
  cylinder(0.9, 1.0, 0.4, 0xd6c4a1, [0, 0.2, 0], undefined, 12),
  cylinder(0.75, 0.75, 0.06, SKY, [0, 0.38, 0], undefined, 12),
  // Vertical tori (rotation [0,0,0] keeps them facing forward) above the basin.
  ring(0.9, 0.08, RED, [0, 0.9, 0], [0, 0, 0]),
  ring(0.7, 0.08, YELLOW, [0, 0.9, 0], [0, 0, 0]),
  ring(0.5, 0.08, LEAF, [0, 0.9, 0], [0, 0, 0]),
  sphere(0.15, 0x9bd8e6, [0, 1.1, 0], [1, 1.3, 1]),
];

export const decorStarObservatory = (): Part[] => [
  cylinder(0.55, 0.65, 1.2, 0xd6c4a1, [0, 0.6, 0], undefined, 10),
  sphere(0.6, 0x9774b8, [0, 1.5, 0], [1, 0.7, 1]),
  cylinder(0.08, 0.12, 0.9, GOLD, [0.2, 1.9, 0.1], [0, 0, -0.6]),
  sphere(0.1, YELLOW, [0.45, 2.05, 0.15]),
  box(0.3, 0.45, 0.06, DARK_WOOD, [0, 0.22, 0.6]),
];
