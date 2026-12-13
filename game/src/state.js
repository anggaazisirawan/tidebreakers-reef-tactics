// Game state: one plain object the renderers read and the rules mutate.

import { HEROES, ENEMIES } from "./config.js";
import { MAPS, terrainGrid, eggTiles } from "./maps.js";

let nextId = 1;

function makeUnit(template, side, x, y, tag = "") {
  return {
    id: nextId++, kind: template.kind, name: template.name, role: template.role,
    side, x, y, tag, hp: template.hp, maxHp: template.hp,
    move: template.move, range: template.range, damage: template.damage,
    hit: template.hit, speed: template.speed, color: template.color,
    ability: template.ability || null, abilityText: template.abilityText || "",
    shield: 0, blind: 0, marked: false,
    moved: false, acted: false, alive: true,
    drawX: x, drawY: y, flash: 0, bobSeed: Math.random() * 9,
  };
}

export function newGame(mapIndex = 0, seed = 1) {
  nextId = 1;
  const map = MAPS[mapIndex % MAPS.length];
  const units = [];
  map.heroes.forEach(([x, y], i) => units.push(makeUnit(HEROES[i], "hero", x, y)));
  const counts = {};
  for (const [kind, x, y] of map.enemies) {
    counts[kind] = (counts[kind] || 0) + 1;
    units.push(makeUnit(ENEMIES[kind], "enemy", x, y, String(counts[kind])));
  }
  return {
    mapIndex, map, grid: terrainGrid(map), eggs: eggTiles(map), units,
    round: 1, phase: "hero", selectedId: units[0].id, cursor: { x: 1, y: 2 },
    hover: null, mode: "move", log: [], floaters: [], particles: [],
    rngState: seed * 2654435761 >>> 0, over: null, busy: false,
    undo: null, kills: 0, shotsFired: 0, shotsHit: 0, startedAt: Date.now(),
  };
}

// Small deterministic RNG so a seed replays the same battle.
export function roll(state) {
  state.rngState = (state.rngState * 1664525 + 1013904223) >>> 0;
  return state.rngState / 4294967296;
}

export function unitAt(state, x, y) {
  return state.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function selected(state) {
  return state.units.find((u) => u.id === state.selectedId) || null;
}

export function heroesAlive(state) {
  return state.units.filter((u) => u.side === "hero" && u.alive);
}

export function enemiesAlive(state) {
  return state.units.filter((u) => u.side === "enemy" && u.alive);
}

export function eggsRescued(state) {
  return state.eggs.filter((e) => e.rescued).length;
}

// Turn order ribbon: fastest first, heroes win ties.
export function turnOrder(state) {
  return [...state.units]
    .filter((u) => u.alive)
    .sort((a, b) => b.speed - a.speed || (a.side === b.side ? a.id - b.id : a.side === "hero" ? -1 : 1));
}

export function addLog(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}

export function addFloater(state, x, y, text, color = "#ffffff") {
  state.floaters.push({ x, y, text, color, born: performance.now() });
}

export function burst(state, x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 0.6 + Math.random() * 2.2;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      color, born: performance.now(), life: 550 + Math.random() * 450,
    });
  }
}
