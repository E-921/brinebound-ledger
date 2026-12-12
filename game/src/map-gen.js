// Map generation: 12 branching floors of rooms, then the Auditor.
// Every path reaches the boss; the road ahead is always on screen.

import { nextInt, pickOne, weightedPick } from './rng.js';

export const NODE_LABELS = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop',
  event: 'Event', boss: 'BOSS', start: 'Start',
};

export const MAP_ROWS = 12;

function nodeTypeFor(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return pickOne(rng, ['rest', 'shop', 'rest']);
  if (row === 5) return pickOne(rng, ['elite', 'battle', 'event']);
  return weightedPick(rng, [
    { value: 'battle', weight: row < 3 ? 62 : 46 },
    { value: 'elite', weight: row < 3 ? 0 : 14 },
    { value: 'rest', weight: 12 },
    { value: 'shop', weight: 10 },
    { value: 'event', weight: 16 },
  ]);
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === 0 ? 3 : nextInt(rng, 2, 4);
    const nodes = [];
    const spreads = { 2: [0.3, 0.7], 3: [0.18, 0.5, 0.82], 4: [0.13, 0.38, 0.62, 0.87] };
    for (let col = 0; col < count; col++) {
      nodes.push({
        id: 'n' + row + '-' + col,
        row,
        col,
        x: spreads[count][col],
        type: nodeTypeFor(rng, row),
        next: [],
        visited: false,
      });
    }
    rows.push(nodes);
  }
  const boss = { id: 'boss', row: MAP_ROWS, col: 0, x: 0.5, type: 'boss', next: [], visited: false };
  rows.push([boss]);

  for (let row = 0; row < MAP_ROWS; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && Math.abs(sorted[1].x - node.x) < 0.34 && nextInt(rng, 0, 9) < 6) {
        node.next.push(sorted[1].id);
      }
    }
    // No orphan rooms: every node above needs at least one road in.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, bossId: 'boss' };
}

export function allNodes(map) {
  return map.rows.flat();
}

export function nodeById(map, id) {
  return allNodes(map).find((n) => n.id === id) || null;
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const node = nodeById(map, currentId);
  return node ? node.next : [];
}

export function mapReachesBoss(map) {
  const seen = new Set();
  const queue = map.rows[0].map((n) => n.id);
  while (queue.length) {
    const id = queue.shift();
    if (seen.has(id)) continue;
    seen.add(id);
    const node = nodeById(map, id);
    if (node) queue.push(...node.next);
  }
  return seen.has(map.bossId);
}
