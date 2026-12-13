// Combat maths and resolution: previews the player sees are the odds rolled.

import { RULES, unitLabel } from "./config.js";
import { roll, addLog, addFloater, burst, unitAt } from "./state.js";
import { terrainAt, manhattan } from "./pathfinding.js";

export function isFlanked(state, attacker, target) {
  const dx = Math.sign(target.x - attacker.x);
  const dy = Math.sign(target.y - attacker.y);
  if (dx === 0 && dy === 0) return false;
  const behind = unitAt(state, target.x + dx, target.y + dy);
  return Boolean(behind && behind.side === attacker.side && behind.id !== attacker.id);
}

// The full preview: hit chance, damage band, and every reason behind them.
export function previewAttack(state, attacker, target, opts = {}) {
  const reasons = [];
  let hit = attacker.hit;
  const cover = opts.ignoreCover ? 0 : terrainAt(state, target.x, target.y).cover;
  if (cover) { hit -= cover; reasons.push(`${terrainAt(state, target.x, target.y).name} cover −${cover}%`); }
  if (opts.ignoreCover) reasons.push("Dive Strike ignores cover");
  if (isFlanked(state, attacker, target)) {
    hit += RULES.flankBonus;
    reasons.push(`Flanked +${RULES.flankBonus}%`);
  }
  const fromSand = state.grid[attacker.y][attacker.x] === "sand";
  const intoWater = state.grid[target.y][target.x] === "water";
  if (fromSand && intoWater && attacker.range > 1) {
    hit += RULES.highSandBonus;
    reasons.push(`High sand +${RULES.highSandBonus}%`);
  }
  if (attacker.blind > 0) { hit -= 45; reasons.push("Ink-blind −45%"); }
  if (target.marked) { hit += 20; reasons.push("Marked +20%"); }
  hit = Math.max(5, Math.min(100, hit));
  const low = Math.max(1, attacker.damage - 2);
  const high = attacker.damage + 2;
  const lethal = low >= target.hp + target.shield;
  return { hit, low, high, reasons, lethal, distance: manhattan(attacker, target) };
}

export function applyDamage(state, target, amount, sourceLabel) {
  let left = amount;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed;
    left -= absorbed;
    if (absorbed) addFloater(state, target.x, target.y, `SHELL −${absorbed}`, "#ffd166");
  }
  target.hp -= left;
  target.flash = performance.now();
  if (target.hp <= 0 && target.alive) {
    target.hp = 0;
    target.alive = false;
    burst(state, target.x, target.y, target.color, 26);
    addFloater(state, target.x, target.y, "DOWN!", "#ffd166");
    addLog(state, `${unitLabel(target)} is down${sourceLabel ? ` — ${sourceLabel}` : ""}.`);
    if (target.side === "enemy") state.kills++;
  }
  return left;
}

export function resolveAttack(state, attacker, target, opts = {}) {
  const preview = previewAttack(state, attacker, target, opts);
  state.shotsFired++;
  const rollValue = Math.floor(roll(state) * 100) + 1;
  const hit = rollValue <= preview.hit;
  burst(state, target.x, target.y, hit ? "#ffd166" : "#bfeaff", hit ? 18 : 8);
  if (!hit) {
    addFloater(state, target.x, target.y, "MISS", "#bfeaff");
    const why = preview.reasons[0] ? ` (${preview.reasons[0].toLowerCase()})` : "";
    addLog(state, `${unitLabel(attacker)} missed ${unitLabel(target)} — rolled ${rollValue} vs ${preview.hit}%${why}.`);
    return { hit: false, preview };
  }
  state.shotsHit++;
  const damage = preview.low + Math.floor(roll(state) * (preview.high - preview.low + 1));
  const dealt = applyDamage(state, target, damage, unitLabel(attacker));
  addFloater(state, target.x, target.y, `−${damage}`, "#ffffff");
  addLog(state, `${unitLabel(attacker)} hit ${unitLabel(target)} for ${damage}${dealt < damage ? " (shell soaked some)" : ""}.`);
  if (target.alive && target.kind === "urchin" && manhattan(attacker, target) === 1) {
    applyDamage(state, attacker, 2, "urchin spines");
    addFloater(state, attacker.x, attacker.y, "SPINES −2", "#ff9e7d");
    addLog(state, `${unitLabel(attacker)} pricked on urchin spines (−2).`);
  }
  return { hit: true, damage, preview };
}

// Hero abilities, one per class, each spends the unit's action.
export function useAbility(state, unit, targetTile) {
  if (unit.kind === "crab") {
    let shielded = 0;
    for (const ally of state.units) {
      if (!ally.alive || ally.side !== "hero") continue;
      if (manhattan(unit, ally) <= 1) {
        ally.shield = Math.max(ally.shield, RULES.shieldAmount);
        addFloater(state, ally.x, ally.y, `SHELL +${RULES.shieldAmount}`, "#ffd166");
        burst(state, ally.x, ally.y, "#ffd166", 10);
        shielded++;
      }
    }
    addLog(state, `Pincer's Shell Wall shields ${shielded} tidebreaker${shielded === 1 ? "" : "s"}.`);
    return true;
  }
  if (unit.kind === "turtle") {
    const ally = targetTile && unitAt(state, targetTile.x, targetTile.y);
    if (!ally || ally.side !== "hero" || manhattan(unit, ally) > 3) return false;
    const healed = Math.min(RULES.healAmount, ally.maxHp - ally.hp);
    ally.hp += healed;
    ally.blind = 0;
    addFloater(state, ally.x, ally.y, `+${healed} HP`, "#8bf5c9");
    burst(state, ally.x, ally.y, "#06d6a0", 18);
    addLog(state, `Mossback's Mending Current heals ${unitLabel(ally)} for ${healed}.`);
    return true;
  }
  if (unit.kind === "octopus") {
    if (!targetTile || manhattan(unit, targetTile) > 3) return false;
    let blinded = 0;
    for (const enemy of state.units) {
      if (!enemy.alive || enemy.side !== "enemy") continue;
      if (Math.abs(enemy.x - targetTile.x) <= 1 && Math.abs(enemy.y - targetTile.y) <= 1) {
        enemy.blind = 2;
        enemy.marked = true;
        addFloater(state, enemy.x, enemy.y, "INKED!", "#d8b4fe");
        burst(state, enemy.x, enemy.y, "#3d348b", 14);
        blinded++;
      }
    }
    addLog(state, `Inkwell's Ink Bloom blinds ${blinded} raider${blinded === 1 ? "" : "s"} and marks them.`);
    return blinded > 0;
  }
  if (unit.kind === "heron") {
    const target = targetTile && unitAt(state, targetTile.x, targetTile.y);
    if (!target || target.side !== "enemy" || manhattan(unit, target) > 6) return false;
    addLog(state, `Skimmer dives — Dive Strike on ${unitLabel(target)}!`);
    resolveAttack(state, unit, target, { ignoreCover: true });
    return true;
  }
  return false;
}

export function abilityNeedsTarget(unit) {
  return unit.kind !== "crab";
}

export function abilityRange(unit) {
  return unit.kind === "heron" ? 6 : 3;
}
