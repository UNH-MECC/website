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

const CAROUSEL_MESHES = ['ocean', 'sunset', 'orchid', 'lagoon'] as const;

export function getYearCarouselMesh(
  year: string,
): (typeof CAROUSEL_MESHES)[number] {
  return CAROUSEL_MESHES[hashName(year) % CAROUSEL_MESHES.length];
}
