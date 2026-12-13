// Tidebreakers controller: input, turn flow, tide, win/lose, animation.

import { TILE, RULES } from "./config.js";
import {
  newGame, selected, unitAt, heroesAlive, enemiesAlive, eggsRescued,
  addLog, addFloater, burst,
} from "./state.js";
import { reachableTiles, attackTiles, canAttack, key, manhattan } from "./pathfinding.js";
import { previewAttack, resolveAttack, useAbility, abilityNeedsTarget, abilityRange } from "./combat.js";
import { runEnemy } from "./enemy-ai.js";
import { drawBoard } from "./render-board.js";
import {
  renderObjective, renderTurnRibbon, renderUnitCard, renderPreview,
  renderLog, renderButtons, showBanner, showToast,
} from "./hud.js";
import { sfx, toggleSound } from "./audio.js";
import { applyShotPose } from "./shots.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
let mapIndex = Number(params.get("map") || 0);
let state = newGame(mapIndex, seed);
let shotPreviewTarget = null;

function currentView() {
  const unit = selected(state);
  const view = { moveTiles: null, attackTiles: null, abilityTiles: null, path: null, danger: null };
  if (!unit || state.phase !== "hero" || state.over) return view;
  if (state.mode === "ability" && !unit.acted) {
    view.abilityTiles = attackTiles(state, unit.x, unit.y, abilityRange(unit));
    return view;
  }
  if (!unit.moved && !unit.acted) {
    view.moveTiles = reachableTiles(state, unit);
    if (state.hover) {
      const tile = view.moveTiles.get(key(state.hover.x, state.hover.y));
      if (tile) view.path = tile.path;
    }
  }
  if (!unit.acted) {
    view.attackTiles = attackTiles(state, unit.x, unit.y, unit.range);
  }
  return view;
}

function dangerTiles() {
  const danger = new Set();
  for (const enemy of enemiesAlive(state)) {
    for (const tile of attackTiles(state, enemy.x, enemy.y, enemy.range)) {
      danger.add(key(tile.x, tile.y));
    }
  }
  return danger;
}

function refresh(previewTarget = null) {
  renderObjective(state);
  renderTurnRibbon(state);
  const hoverUnit = state.hover ? unitAt(state, state.hover.x, state.hover.y) : null;
  renderUnitCard(state, hoverUnit && hoverUnit.side === "enemy" ? hoverUnit : null);
  const unit = selected(state);
  const target = previewTarget || shotPreviewTarget ||
    (hoverUnit && hoverUnit.side === "enemy" && unit && canAttack(state, unit, hoverUnit) ? hoverUnit : null);
  if (target && unit && canAttack(state, unit, target)) {
    renderPreview(state, previewAttack(state, unit, target), unit, target);
  } else {
    renderPreview(state, null, null, null);
  }
  renderLog(state);
  renderButtons(state);
}

function animateMove(unit, path) {
  return new Promise((resolve) => {
    if (!path || path.length < 2) {
      unit.drawX = unit.x; unit.drawY = unit.y;
      resolve();
      return;
    }
    const steps = path.slice(1);
    let i = 0;
    const stepMs = 130;
    const tick = () => {
      if (i >= steps.length) {
        unit.x = steps[steps.length - 1].x;
        unit.y = steps[steps.length - 1].y;
        unit.drawX = unit.x; unit.drawY = unit.y;
        resolve();
        return;
      }
      const from = i === 0 ? path[0] : steps[i - 1];
      const to = steps[i];
      const started = performance.now();
      const glide = (now) => {
        const t = Math.min(1, (now - started) / stepMs);
        unit.drawX = from.x + (to.x - from.x) * t;
        unit.drawY = from.y + (to.y - from.y) * t;
        if (t < 1) requestAnimationFrame(glide);
        else { i++; tick(); }
      };
      requestAnimationFrame(glide);
    };
    tick();
  });
}

function checkEggs(unit) {
  for (const egg of state.eggs) {
    if (!egg.rescued && egg.x === unit.x && egg.y === unit.y) {
      egg.rescued = true;
      addFloater(state, egg.x, egg.y, "EGG SAFE!", "#ffd166");
      burst(state, egg.x, egg.y, "#ffd166", 22);
      addLog(state, `${unit.name} rescued an egg nest — ${eggsRescued(state)} of ${state.eggs.length} safe!`);
      sfx.egg();
      showToast(`Egg rescued ${eggsRescued(state)}/${state.eggs.length}`);
    }
  }
}

function checkEnd() {
  if (state.over) return true;
  if (!enemiesAlive(state).length || eggsRescued(state) === state.eggs.length) {
    state.over = "win";
    const stars = state.round <= 6 ? "★★★" : state.round <= 9 ? "★★☆" : "★☆☆";
    showBanner(`<div class="stars">${stars}</div><h2>REEF SAVED!</h2>
      <p>The raiders scatter and every egg is safe in the warm sand.</p>
      <p><b>${state.round} rounds</b> · ${state.kills} raiders down · ` +
      `${state.shotsFired ? Math.round((state.shotsHit / state.shotsFired) * 100) : 100}% shots hit</p>
      <p>Press <b>Next reef</b> below for a harder atoll.</p>`);
    sfx.win();
    refresh();
    return true;
  }
  if (!heroesAlive(state).length) {
    state.over = "lose";
    showBanner(`<h2>THE TIDE TAKES THE REEF</h2>
      <p>Every tidebreaker is down. The raiders keep the atoll — this time.</p>
      <p>Tip: coral cover cuts enemy hit chance by 40%. Fight from the pink tiles.</p>
      <p>Press <b>Restart reef</b> below to try again.</p>`);
    sfx.lose();
    refresh();
    return true;
  }
  return false;
}

function afterHeroAction(unit) {
  unit.acted = true;
  unit.moved = true;
  state.mode = "move";
  state.undo = null;
  if (checkEnd()) return;
  const next = heroesAlive(state).find((u) => !u.acted);
  if (next) {
    state.selectedId = next.id;
    state.cursor = { x: next.x, y: next.y };
  }
  refresh();
}

async function heroMove(unit, tile) {
  state.undo = { unitId: unit.id, x: unit.x, y: unit.y, eggs: state.eggs.map((e) => e.rescued) };
  state.busy = true;
  sfx.move();
  await animateMove(unit, tile.path);
  unit.moved = true;
  state.busy = false;
  checkEggs(unit);
  addLog(state, `${unit.name} moves to ${state.grid[unit.y][unit.x]} ground.`);
  if (checkEnd()) return;
  refresh();
}

function heroAttack(unit, target) {
  const result = resolveAttack(state, unit, target);
  if (result.hit) sfx.hit(); else sfx.miss();
  afterHeroAction(unit);
}

async function handleTile(x, y) {
  if (state.phase !== "hero" || state.over || state.busy) return;
  state.cursor = { x, y };
  const unit = selected(state);
  const clicked = unitAt(state, x, y);

  if (state.mode === "ability" && unit && !unit.acted) {
    if (useAbility(state, unit, { x, y })) {
      if (unit.kind === "turtle") sfx.heal(); else sfx.hit();
      afterHeroAction(unit);
    } else {
      showToast("That ability needs a valid target in range");
      state.mode = "move";
      refresh();
    }
    return;
  }

  if (clicked && clicked.side === "hero" && !clicked.acted) {
    state.selectedId = clicked.id;
    sfx.select();
    refresh();
    return;
  }
  if (!unit || unit.acted) return;

  if (clicked && clicked.side === "enemy" && canAttack(state, unit, clicked)) {
    heroAttack(unit, clicked);
    return;
  }
  if (!unit.moved) {
    const tile = reachableTiles(state, unit).get(key(x, y));
    if (tile && tile.cost > 0) {
      await heroMove(unit, tile);
      return;
    }
  }
  if (clicked && clicked.side === "enemy") {
    showToast(`Out of range — ${unit.name} strikes at range ${unit.range}`);
  }
  refresh();
}

function riseTide() {
  // Flood the leftmost remaining sand/nest column edge: sand becomes water.
  let flooded = 0;
  for (let y = 0; y < state.grid.length; y++) {
    for (let x = 0; x < state.grid[y].length; x++) {
      if (state.grid[y][x] === "sand" && !unitAt(state, x, y)) {
        state.grid[y][x] = "water";
        flooded++;
        if (flooded >= 4) break;
      }
    }
    if (flooded >= 4) break;
  }
  if (flooded) {
    addLog(state, `The tide rises and swallows ${flooded} sand tiles!`);
    showToast("🌊 The tide rises — sand becomes sea");
  }
}

async function endTurn() {
  if (state.phase !== "hero" || state.over || state.busy) return;
  state.phase = "enemy";
  state.mode = "move";
  state.undo = null;
  sfx.turn();
  showToast("Raiders' turn");
  refresh();
  const order = enemiesAlive(state).sort((a, b) => b.speed - a.speed);
  for (const enemy of order) {
    if (!enemy.alive || state.over) continue;
    state.activeEnemyId = enemy.id;
    refresh();
    await new Promise((r) => setTimeout(r, 320));
    await runEnemy(state, enemy, animateMove);
    if (enemy.blind > 0) enemy.blind--;
    refresh();
    if (checkEnd()) return;
    await new Promise((r) => setTimeout(r, 260));
  }
  state.activeEnemyId = null;
  state.round++;
  if (state.round > RULES.maxRounds) {
    state.over = "lose";
    showBanner(`<h2>THE TIDE TAKES THE REEF</h2>
      <p>${RULES.maxRounds} rounds gone and the atoll is underwater.</p>
      <p>Tip: rescue eggs early — you do not have to defeat every raider.</p>
      <p>Press <b>Restart reef</b> below to try again.</p>`);
    sfx.lose();
    refresh();
    return;
  }
  if (state.round % RULES.tideEvery === 1 && state.round > 1) riseTide();
  for (const unit of state.units) {
    unit.moved = false;
    unit.acted = false;
    if (unit.side === "hero" && unit.blind > 0) unit.blind--;
  }
  state.phase = "hero";
  const first = heroesAlive(state)[0];
  if (first) {
    state.selectedId = first.id;
    state.cursor = { x: first.x, y: first.y };
  }
  showToast(`Round ${state.round} — your move`);
  sfx.turn();
  refresh();
}

function restart(nextMap = false) {
  if (nextMap) mapIndex = (mapIndex + 1) % 3;
  state = newGame(mapIndex, seed + mapIndex * 13);
  shotPreviewTarget = null;
  showBanner(null);
  addLog(state, "Raiders are circling the nests. Cyan tiles move, coral tiles strike.");
  addLog(state, "Stand on a nest to rescue its eggs.");
  refresh();
}

// ---- input ---------------------------------------------------------------
canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * 11);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * 8);
  state.hover = { x, y };
  state.cursor = { x, y };
  refresh();
});
canvas.addEventListener("pointerleave", () => { state.hover = null; refresh(); });
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * 11);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * 8);
  handleTile(x, y);
});

document.getElementById("btn-end").addEventListener("click", endTurn);
document.getElementById("btn-wait").addEventListener("click", () => {
  const unit = selected(state);
  if (unit && state.phase === "hero") {
    addLog(state, `${unit.name} holds position and watches the water.`);
    afterHeroAction(unit);
  }
});
document.getElementById("btn-ability").addEventListener("click", () => {
  const unit = selected(state);
  if (!unit || unit.acted || state.phase !== "hero") return;
  if (!abilityNeedsTarget(unit)) {
    if (useAbility(state, unit, null)) { sfx.heal(); afterHeroAction(unit); }
    return;
  }
  state.mode = state.mode === "ability" ? "move" : "ability";
  showToast(state.mode === "ability" ? `${unit.ability}: pick a target tile` : "Ability cancelled");
  refresh();
});
document.getElementById("btn-undo").addEventListener("click", () => {
  if (!state.undo) return;
  const unit = state.units.find((u) => u.id === state.undo.unitId);
  if (unit) {
    unit.x = state.undo.x; unit.y = state.undo.y;
    unit.drawX = unit.x; unit.drawY = unit.y;
    unit.moved = false;
    state.eggs.forEach((egg, i) => { egg.rescued = state.undo.eggs[i]; });
    state.selectedId = unit.id;
  }
  state.undo = null;
  refresh();
});
document.getElementById("btn-restart").addEventListener("click", () => restart(false));
document.getElementById("btn-next").addEventListener("click", () => restart(true));
document.getElementById("btn-sound").addEventListener("click", (event) => {
  event.target.textContent = toggleSound() ? "Sound on" : "Sound off";
});

window.addEventListener("keydown", (event) => {
  if (state.over) return;
  const cursor = { ...state.cursor };
  if (event.key === "ArrowLeft") cursor.x = Math.max(0, cursor.x - 1);
  else if (event.key === "ArrowRight") cursor.x = Math.min(10, cursor.x + 1);
  else if (event.key === "ArrowUp") cursor.y = Math.max(0, cursor.y - 1);
  else if (event.key === "ArrowDown") cursor.y = Math.min(7, cursor.y + 1);
  else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleTile(state.cursor.x, state.cursor.y);
    return;
  } else if (event.key === "Tab") {
    event.preventDefault();
    const ready = heroesAlive(state).filter((u) => !u.acted);
    if (ready.length) {
      const idx = ready.findIndex((u) => u.id === state.selectedId);
      const next = ready[(idx + 1) % ready.length];
      state.selectedId = next.id;
      state.cursor = { x: next.x, y: next.y };
      sfx.select();
      refresh();
    }
    return;
  } else if (event.key.toLowerCase() === "d") {
    state.showDanger = !state.showDanger;
    showToast(state.showDanger ? "Danger tiles shown — red is in enemy range" : "Danger tiles hidden");
    refresh();
    return;
  } else if (event.key.toLowerCase() === "e") { endTurn(); return; }
  else if (event.key === "Escape") { state.mode = "move"; refresh(); return; }
  else return;
  event.preventDefault();
  state.cursor = cursor;
  state.hover = cursor;
  refresh();
});

// ---- boot ----------------------------------------------------------------
const pose = params.get("shot");
if (pose) {
  const result = applyShotPose(state, pose);
  if (result && result.previewTarget) shotPreviewTarget = result.previewTarget;
  if (result && result.banner === "win") { state.over = null; checkEnd(); }
} else {
  addLog(state, "Raiders are circling the nests. Cyan tiles move, coral tiles strike.");
  addLog(state, "Stand on a nest to rescue its eggs.");
}
refresh();

function frame(now) {
  const view = currentView();
  if (state.showDanger || params.get("danger") === "1") view.danger = dangerTiles();
  drawBoard(ctx, state, view, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for play-testing in the console; the game needs none of it.
window.tidebreakers = { get state() { return state; }, endTurn, restart, manhattan };
