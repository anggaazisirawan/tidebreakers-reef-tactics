// Raider AI: pick the best reachable shot, prefer wounded and egg-carriers,
// take coral cover when it costs nothing, never walk into a worse spot for free.

import { heroesAlive, addLog } from "./state.js";
import { reachableTiles, canAttack, manhattan, terrainAt } from "./pathfinding.js";
import { previewAttack, resolveAttack } from "./combat.js";
import { unitLabel } from "./config.js";

function scoreShot(state, enemy, from, hero) {
  const ghost = { ...enemy, x: from.x, y: from.y };
  if (!canAttack(state, ghost, hero)) return -Infinity;
  const preview = previewAttack(state, ghost, hero);
  let score = (preview.hit / 100) * enemy.damage;
  if (preview.lethal) score += 30;
  score += (1 - hero.hp / hero.maxHp) * 6;          // finish the wounded
  if (hero.kind === "turtle") score += 2.5;          // medics first
  if (hero.kind === "heron") score += 1.5;
  score += terrainAt(state, from.x, from.y).cover / 25; // shoot from cover
  return score;
}

export function planEnemyTurn(state, enemy) {
  const heroes = heroesAlive(state);
  if (!heroes.length) return null;
  const tiles = [...reachableTiles(state, enemy).values()];
  let best = null;
  for (const tile of tiles) {
    for (const hero of heroes) {
      const score = scoreShot(state, enemy, tile, hero) - tile.cost * 0.15;
      if (!best || score > best.score) best = { score, tile, hero };
    }
  }
  if (best && best.score > 0) return { moveTo: best.tile, target: best.hero };
  // No shot: close on the nearest hero, ending in cover if possible.
  let bestTile = null;
  for (const tile of tiles) {
    const nearest = Math.min(...heroes.map((h) => manhattan(tile, h)));
    const score = -nearest * 2 + terrainAt(state, tile.x, tile.y).cover / 20 - tile.cost * 0.1;
    if (!bestTile || score > bestTile.score) bestTile = { score, tile };
  }
  return bestTile ? { moveTo: bestTile.tile, target: null } : null;
}

export function runEnemy(state, enemy, animateMove) {
  const plan = planEnemyTurn(state, enemy);
  if (!plan) return Promise.resolve();
  const finish = () => {
    if (plan.target && plan.target.alive && canAttack(state, enemy, plan.target)) {
      resolveAttack(state, enemy, plan.target);
    } else if (plan.moveTo && (plan.moveTo.x !== enemy.x || plan.moveTo.y !== enemy.y)) {
      addLog(state, `${unitLabel(enemy)} circles closer through the reef.`);
    }
    enemy.acted = true;
    enemy.moved = true;
  };
  if (plan.moveTo && (plan.moveTo.x !== enemy.x || plan.moveTo.y !== enemy.y)) {
    return animateMove(enemy, plan.moveTo.path).then(finish);
  }
  finish();
  return Promise.resolve();
}
