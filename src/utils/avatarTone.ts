import type { CSSProperties } from 'react';

function hashName(name: string): number {
  const normalized = name.trim().toLowerCase();
  let hash = (2166136261 ^ 25987) >>> 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nearEdge(rand: () => number): string {
  return `${Math.round(12 + rand() * 16)}%`;
}

function farEdge(rand: () => number): string {
  return `${Math.round(72 + rand() * 16)}%`;
}

export function getMemberAvatarMeshProps(name: string): {
  'data-avatar-mesh': 'true';
  style: CSSProperties;
} {
  const rand = mulberry32(hashName(name));

  // Expand the flattering arc to mint-emerald → teal → blue → indigo → purple → pink → rose → red → orange → amber
  // (154°–426° mod 360°) while skipping muddy olive/ochre/dark-green (67°–153°).
  const ARC_MIN = 154;
  const ARC_MAX = 426;
  const ARC_LEN = ARC_MAX - ARC_MIN;
  const rawHue = ARC_MIN + Math.floor(rand() * ARC_LEN);
  const clampHue = (v: number) => Math.max(ARC_MIN, Math.min(ARC_MAX, v)) % 360;
  const dir = rand() < 0.5 ? 1 : -1;

  const h0 = rawHue % 360;
  const h1 = clampHue(rawHue + dir * Math.round(24 + rand() * 26));
  const h2 = clampHue(rawHue - dir * Math.round(24 + rand() * 30));
  const h3 = clampHue(rawHue + dir * Math.round(46 + rand() * 28));
  const h4 = clampHue(rawHue - dir * Math.round(12 + rand() * 18));

  const corners: Array<[string, string]> = [
    [nearEdge(rand), nearEdge(rand)],
    [farEdge(rand), nearEdge(rand)],
    [farEdge(rand), farEdge(rand)],
    [nearEdge(rand), farEdge(rand)],
  ];
  const rotation = Math.floor(rand() * 4);
  const c1 = corners[rotation % 4];
  const c2 = corners[(rotation + 1) % 4];
  const c3 = corners[(rotation + 2) % 4];
  const c4 = corners[(rotation + 3) % 4];

  const edgeLift = rawHue < 186 || rawHue >= 390 ? 0.06 : 0;
  const l0 = (0.54 + edgeLift + rand() * 0.04).toFixed(3);
  const l1 = (0.64 + edgeLift + rand() * 0.04).toFixed(3);
  const l2 = (0.58 + edgeLift + rand() * 0.04).toFixed(3);
  const l3 = (0.61 + edgeLift + rand() * 0.04).toFixed(3);
  const l4 = (0.48 + edgeLift + rand() * 0.04).toFixed(3);
  const c = (0.18 + rand() * 0.04).toFixed(3);

  const style = {
    '--mecc-h0': `${h0}deg`,
    '--mecc-h1': `${h1}deg`,
    '--mecc-h2': `${h2}deg`,
    '--mecc-h3': `${h3}deg`,
    '--mecc-h4': `${h4}deg`,
    '--mecc-l0': l0,
    '--mecc-l1': l1,
    '--mecc-l2': l2,
    '--mecc-l3': l3,
    '--mecc-l4': l4,
    '--mecc-c': c,
    '--mecc-x1': c1[0],
    '--mecc-y1': c1[1],
    '--mecc-x2': c2[0],
    '--mecc-y2': c2[1],
    '--mecc-x3': c3[0],
    '--mecc-y3': c3[1],
    '--mecc-x4': c4[0],
    '--mecc-y4': c4[1],
  } as CSSProperties;

  return {
    'data-avatar-mesh': 'true',
    style,
  };
}

const CAROUSEL_MESHES = ['ocean', 'sunset', 'orchid', 'lagoon'] as const;

export function getYearCarouselMesh(
  year: string,
): (typeof CAROUSEL_MESHES)[number] {
  return CAROUSEL_MESHES[hashName(year) % CAROUSEL_MESHES.length];
}
