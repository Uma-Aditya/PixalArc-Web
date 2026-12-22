/**
 * Exact 12x12 integer pixel-art matrices for the retro Pac-Man-inspired
 * PIXELARC character, matched directly against the reference video frames.
 *
 * '#' = solid bright yellow pixel (#FFE100)
 * 'E' = deep near-black square eye cutout
 * '.' = transparent
 *
 * Merging horizontal runs into a single SVG path eliminates anti-aliased
 * hairline seams across every screen size and DPR.
 */

export const GRID_SIZE = 12;

export const SPRITE_GRIDS = {
  // Final lockup pose (reference frames 00:06–00:09): chunky arcade silhouette,
  // flat vertical left back, 2-step rounded corners, crisp 1x1 forward eye above
  // a clean stepped right-facing mouth notch.
  lockup: [
    '...######...',
    '..########..',
    '.##########.',
    '.######E###.',
    '############',
    '######......',
    '#####.......',
    '######......',
    '############',
    '.##########.',
    '..########..',
    '...######...'
  ],

  // Wide open chomp (reference frames 00:01, 00:03, 00:04)
  open: [
    '...######...',
    '..########..',
    '.##########.',
    '.######E###.',
    '########....',
    '#######.....',
    '######......',
    '#######.....',
    '########....',
    '.##########.',
    '..########..',
    '...######...'
  ],

  // Mid-chomp transition
  mid: [
    '...######...',
    '..########..',
    '.##########.',
    '.######E###.',
    '##########..',
    '########....',
    '######......',
    '########....',
    '##########..',
    '.##########.',
    '..########..',
    '...######...'
  ],

  // Narrow slit chomp (reference frame 00:02)
  closed: [
    '...######...',
    '..########..',
    '.##########.',
    '.######E###.',
    '############',
    '#######.....',
    '############',
    '############',
    '############',
    '.##########.',
    '..########..',
    '...######...'
  ]
};

/**
 * Converts a row matrix into a single merged SVG path string (`M x y h w v 1 h -w Z`)
 * plus the exact eye rectangle coordinates.
 */
function compileSprite(rows) {
  const pathParts = [];
  let eye = null;

  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let runStart = -1;

    for (let x = 0; x <= row.length; x++) {
      const ch = x < row.length ? row[x] : '.';

      if (ch === 'E') {
        eye = { x, y, w: 1, h: 1 };
      }

      if (ch === '#') {
        if (runStart === -1) runStart = x;
      } else if (runStart !== -1) {
        const w = x - runStart;
        pathParts.push(`M${runStart} ${y}h${w}v1h-${w}Z`);
        runStart = -1;
      }
    }
  }

  return {
    path: pathParts.join(''),
    eye,
    rows
  };
}

export const COMPILED_SPRITES = {
  lockup: compileSprite(SPRITE_GRIDS.lockup),
  open: compileSprite(SPRITE_GRIDS.open),
  mid: compileSprite(SPRITE_GRIDS.mid),
  closed: compileSprite(SPRITE_GRIDS.closed)
};

/**
 * Deterministic PRNG (Mulberry32) so particle scatter, dust motes, and
 * sparkles reproduce the exact same cinematic choreography on every run.
 */
export function createSeededRandom(seed = 20261221) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Easing helpers */
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp01(t), 4);
export const easeOutExpo = (t) => {
  const c = clamp01(t);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
};
export const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
export const easeInOutCubic = (t) => {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
export const easeOutBack = (t, s = 1.15) => {
  const c = clamp01(t) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
};
