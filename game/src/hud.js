// Side panels and ribbon: turn order, unit card, damage preview, tide.

import { RULES, TERRAIN, unitLabel } from "./config.js";
import { turnOrder, eggsRescued, selected } from "./state.js";
import { terrainAt } from "./pathfinding.js";

const $ = (id) => document.getElementById(id);
const INITIAL = { crab: "CR", turtle: "TU", octopus: "OC", heron: "HE", shark: "SH", eel: "EE", urchin: "UR", ray: "RA" };

export function renderObjective(state) {
  $("objective").innerHTML =
    `Round <b>${state.round}</b> · Eggs rescued <b>${eggsRescued(state)}/${state.eggs.length}</b> · ` +
    `Raiders left <b>${state.units.filter((u) => u.side === "enemy" && u.alive).length}</b><br>${state.map.objective}`;
  $("map-name").textContent = state.map.name;
  const untilTide = RULES.tideEvery - ((state.round - 1) % RULES.tideEvery);
  const pips = Array.from({ length: RULES.maxRounds }, (_, i) => {
    const cls = i < state.round ? (i >= RULES.maxRounds - 3 ? "pip danger" : "pip on") : "pip";
    return `<span class="${cls}"></span>`;
  }).join("");
  $("tide-meter").innerHTML =
    `TIDE RISES IN ${untilTide} ROUND${untilTide === 1 ? "" : "S"}<div class="pips">${pips}</div>`;
}

export function renderTurnRibbon(state) {
  const order = turnOrder(state);
  const activeId = state.phase === "enemy" ? state.activeEnemyId : state.selectedId;
  $("turn-ribbon").innerHTML =
    `<span class="label">TURN ORDER ▸</span>` + order.map((u) => {
      const cls = ["turn-chip", u.side, u.id === activeId ? "active" : "", u.acted ? "done" : ""].join(" ");
      return `<span class="${cls}"><span class="dot">${INITIAL[u.kind]}</span>${unitLabel(u)}<span class="hp">${u.hp}♥</span></span>`;
    }).join("");
}

export function renderUnitCard(state, focusUnit) {
  const unit = focusUnit || selected(state);
  if (!unit) { $("unit-card").innerHTML = "<h2>No unit</h2>"; return; }
  const terrain = terrainAt(state, unit.x, unit.y);
  const frac = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
  const status = [
    unit.shield ? `Shell ${unit.shield}` : "",
    unit.blind ? "Ink-blind" : "",
    unit.marked ? "Marked" : "",
    unit.side === "hero" ? (unit.acted ? "Done" : unit.moved ? "Can attack" : "Ready") : "",
  ].filter(Boolean).join(" · ");
  $("unit-card").innerHTML = `
    <div class="who">
      <div class="face" style="background:${unit.color}">${INITIAL[unit.kind]}</div>
      <div><h2>${unitLabel(unit)}</h2><div class="role">${unit.role} · on ${terrain.name}${terrain.cover ? ` (−${terrain.cover}% to be hit)` : ""}</div></div>
    </div>
    <div class="hpbar ${frac < 35 ? "low" : ""}"><i style="width:${frac}%"></i></div>
    <div class="stats">
      <span>HP ${unit.hp}/${unit.maxHp}</span><span>Move ${unit.move}</span>
      <span>Range ${unit.range}</span><span>Damage ${unit.damage}</span><span>Hit ${unit.hit}%</span>
    </div>
    ${unit.abilityText ? `<p class="ability"><b>${unit.ability}:</b> ${unit.abilityText.split(": ").slice(1).join(": ")}</p>` : ""}
    ${status ? `<p class="ability"><b>Status:</b> ${status}</p>` : ""}`;
}

export function renderPreview(state, preview, attacker, target) {
  const el = $("preview");
  if (!preview || !attacker || !target) {
    const unit = selected(state);
    el.innerHTML = `<h2>Move / attack preview</h2>
      <div class="big">${state.phase === "enemy" ? "Raiders are moving…" :
        unit ? `${unit.name}: <b>cyan</b> = move, <b>coral</b> = strike range` : "Pick a tidebreaker"}</div>
      <p class="why">Hover any raider inside coral range to see exact hit odds, damage and why a shot might miss — before you commit.</p>`;
    return;
  }
  el.innerHTML = `<h2>Attack preview</h2>
    <div class="big">${attacker.name} ▸ ${unitLabel(target)} ${preview.lethal ? "· <b>LETHAL</b>" : ""}</div>
    <div class="odds">
      <span>${preview.hit}% to hit</span>
      <span>${preview.low}–${preview.high} damage</span>
      <span>Target ${target.hp} HP${target.shield ? ` + ${target.shield} shell` : ""}</span>
    </div>
    <p class="why">${preview.reasons.length ? preview.reasons.join(" · ") : "Clear shot — no cover, no tricks."}</p>`;
}

export function renderLog(state) {
  $("log").innerHTML = state.log.map((line) => `<li>${line}</li>`).join("") ||
    "<li>The reef is quiet. For now.</li>";
}

export function renderButtons(state) {
  const unit = selected(state);
  const heroTurn = state.phase === "hero" && !state.over && !state.busy;
  $("btn-ability").disabled = !(heroTurn && unit && !unit.acted);
  $("btn-ability").textContent = unit && unit.ability ? `★ ${unit.ability}` : "Ability";
  $("btn-wait").disabled = !(heroTurn && unit && !unit.acted);
  $("btn-end").disabled = !heroTurn;
  $("btn-undo").disabled = !(heroTurn && state.undo);
  $("btn-next").hidden = !(state.over === "win");
}

export function showBanner(html) {
  const banner = $("banner");
  if (!html) { banner.hidden = true; banner.innerHTML = ""; return; }
  banner.hidden = false;
  banner.innerHTML = `<div class="card">${html}</div>`;
}

let toastTimer = null;
export function showToast(text) {
  const toast = $("toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
}

export function terrainName(state, x, y) {
  return TERRAIN[state.grid[y][x]].name;
}
