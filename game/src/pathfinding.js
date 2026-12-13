// Movement ranges (Dijkstra over terrain costs) and line of sight.

import { COLS, ROWS, TERRAIN } from "./config.js";
import { unitAt } from "./state.js";

export const key = (x, y) => `${x},${y}`;
export const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function terrainAt(state, x, y) {
  return TERRAIN[state.grid[y][x]];
}

// Every tile `unit` can reach this turn, with the path that gets there.
export function reachableTiles(state, unit) {
  const best = new Map();
  const start = key(unit.x, unit.y);
  best.set(start, { x: unit.x, y: unit.y, cost: 0, path: [{ x: unit.x, y: unit.y }] });
  const queue = [best.get(start)];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inside(x, y)) continue;
      const terrain = terrainAt(state, x, y);
      if (terrain.blocks) continue;
      const occupant = unitAt(state, x, y);
      if (occupant && occupant.side !== unit.side) continue; // cannot pass enemies
      const cost = cur.cost + terrain.cost;
      if (cost > unit.move) continue;
      const k = key(x, y);
      if (best.has(k) && best.get(k).cost <= cost) continue;
      const node = { x, y, cost, path: [...cur.path, { x, y }] };
      best.set(k, node);
      queue.push(node);
    }
  }
  // Allies can be passed through but not stopped on.
  for (const [k, node] of best) {
    const occupant = unitAt(state, node.x, node.y);
    if (occupant && occupant.id !== unit.id) best.delete(k);
  }
  return best;
}

// Tiles an attack from (x,y) can reach: a diamond of `range`, rock blocks sight.
export function attackTiles(state, x, y, range) {
  const tiles = [];
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const d = Math.abs(tx - x) + Math.abs(ty - y);
      if (d === 0 || d > range) continue;
      if (hasLineOfSight(state, x, y, tx, ty)) tiles.push({ x: tx, y: ty });
    }
  }
  return tiles;
}

export function hasLineOfSight(state, x0, y0, x1, y1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
  for (let i = 1; i < steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    if (x === x1 && y === y1) continue;
    if (inside(x, y) && terrainAt(state, x, y).blocks) return false;
  }
  return true;
}

export function canAttack(state, attacker, target, rangeBonus = 0) {
  if (!target.alive || target.side === attacker.side) return false;
  const d = manhattan(attacker, target);
  return d >= 1 && d <= attacker.range + rangeBonus &&
    hasLineOfSight(state, attacker.x, attacker.y, target.x, target.y);
}
