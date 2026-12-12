// Seeded randomness for Brinebound Ledger: one mulberry32 stream per run,
// so a seed string always rebuilds the same map, drafts and enemy intents.

export function seedFromText(text) {
  let h = 2166136261;
  const s = String(text || 'brinebound');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedText) {
  return { s: seedFromText(seedText) || 1 };
}

export function nextFloat(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function nextInt(rng, lo, hi) {
  return lo + Math.floor(nextFloat(rng) * (hi - lo + 1));
}

export function pickOne(rng, list) {
  return list[Math.floor(nextFloat(rng) * list.length)];
}

export function chance(rng, p) {
  return nextFloat(rng) < p;
}

export function shuffleInPlace(rng, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(nextFloat(rng) * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

export function weightedPick(rng, entries) {
  let total = 0;
  for (const e of entries) total += e.weight;
  let roll = nextFloat(rng) * total;
  for (const e of entries) {
    roll -= e.weight;
    if (roll <= 0) return e.value;
  }
  return entries[entries.length - 1].value;
}

export function randomSeedText(rng) {
  const words = ['salt', 'tide', 'ledger', 'harbour', 'kelp', 'brass', 'lowwater', 'gull', 'anchor', 'ink'];
  return pickOne(rng, words) + '-' + nextInt(rng, 100, 999);
}
