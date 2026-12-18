// Shared drawing blocks for the value-check scenes: plain SVG shapes in a 200×150 box, the
// room / yard / street backdrops, and the child figures every scene is built from. No defs
// and no ids — three scenes sit on one board, so nothing here may collide with its neighbour.
// Shapes only, never words: a scene has to read at a glance for a child who cannot read it.

export const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;

export const circ = (cx: number, cy: number, r: number, fill: string): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;

export const ell = (cx: number, cy: number, rx: number, ry: number, fill: string): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;

export const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  w = 4,
): string =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;

export const poly = (points: string, fill: string): string =>
  `<polygon points="${points}" fill="${fill}"/>`;

export const path = (d: string, stroke: string, w = 3, fill = 'none'): string =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const at = (x: number, y: number, inner: string, more = ''): string =>
  `<g transform="translate(${x} ${y})${more}">${inner}</g>`;

export const spin = (deg: number, cx: number, cy: number, inner: string): string =>
  `<g transform="rotate(${deg} ${cx} ${cy})">${inner}</g>`;

export const sun = (cx: number, cy: number, r = 16): string =>
  [0, 45, 90, 135, 180, 225, 270, 315]
    .map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const [x, y] = [Math.cos(rad), Math.sin(rad)];
      return line(
        cx + x * (r + 3),
        cy + y * (r + 3),
        cx + x * (r + 10),
        cy + y * (r + 10),
        '#f2b705',
        4,
      );
    })
    .join('') +
  circ(cx, cy, r, '#ffd23f') +
  circ(cx, cy, r - 4, '#ffe066');

export const cloud = (cx: number, cy: number, s = 1): string =>
  at(
    cx,
    cy,
    ell(0, 0, 20, 9, '#fff') + circ(-9, -5, 9, '#fff') + circ(7, -7, 11, '#fff'),
    ` scale(${s})`,
  );

/** Indoors: a wall, a skirting line and a wooden floor. */
export const room = (wall = '#f6e7cd', floor = '#dcb98b'): string =>
  rect(0, 0, 200, 150, wall) +
  rect(0, 110, 200, 40, floor) +
  rect(0, 106, 200, 5, '#c9a271') +
  [30, 80, 130, 180].map((x) => line(x, 112, x - 12, 150, '#cda879', 3)).join('');

/** Outdoors: sky, clouds and grass, with the sun when a scene asks for it. */
export const yard = (withSun = true): string =>
  rect(0, 0, 200, 150, '#b9e2f2') +
  (withSun ? sun(172, 26, 15) : '') +
  cloud(42, 24) +
  cloud(118, 16, 0.7) +
  rect(0, 104, 200, 46, '#7fc46a') +
  ell(100, 106, 130, 10, '#8fd178') +
  [16, 58, 96, 142, 184]
    .map((x) => path(`M${x} 138 q2 -8 5 -10 M${x + 6} 138 q0 -8 -3 -11`, '#5da34c', 2.5))
    .join('');

/** A pavement in front of a road, for scenes that need houses behind them. */
export const street = (): string =>
  rect(0, 0, 200, 150, '#b9e2f2') +
  cloud(160, 18, 0.8) +
  rect(0, 96, 200, 26, '#cfc8bd') +
  rect(0, 122, 200, 28, '#6f6a66') +
  [8, 58, 108, 158].map((x) => rect(x, 134, 26, 4, '#f2e3a1', 2)).join('') +
  [40, 100, 160].map((x) => line(x, 97, x, 121, '#b5ada0', 3)).join('');

/** A plain backdrop for the scenes that are all about one big thing. */
export const plain = (back = '#fdf3d8', band = '#f0dcb2'): string =>
  rect(0, 0, 200, 150, back) + rect(0, 116, 200, 34, band) + ell(100, 118, 130, 8, band);
