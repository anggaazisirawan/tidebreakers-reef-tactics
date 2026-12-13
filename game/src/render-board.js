// Board rendering: a bright atoll you can read at contact-sheet size.
// Cyan = where you can move, coral = where you can strike, gold = cursor.

import { COLS, ROWS, TILE } from "./config.js";
import { key } from "./pathfinding.js";
import { drawUnit } from "./render-units.js";

const TILE_FILL = {
  water: ["#0e9bb5", "#0b8aa8"],
  deep: ["#07617f", "#065a76"],
  sand: ["#ffe8b3", "#ffdf99"],
  coral: ["#ffb3c6", "#ffa4bc"],
  kelp: ["#7bd8a8", "#68cc98"],
  rock: ["#9fb3c8", "#8fa6bc"],
  nest: ["#fff3d6", "#ffe9bd"],
};

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  return (h * 1274126177 >>> 0) / 4294967296;
}

function drawTerrain(ctx, state, x, y, now) {
  const kind = state.grid[y][x];
  const px = x * TILE, py = y * TILE;
  ctx.fillStyle = TILE_FILL[kind][(x + y) % 2];
  ctx.fillRect(px, py, TILE, TILE);
  const r = hash(x, y);
  if (kind === "water" || kind === "deep") {
    ctx.strokeStyle = "rgba(255,255,255,.4)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    const wob = Math.sin(now / 700 + r * 9) * 3;
    for (let i = 0; i < 2; i++) {
      const wy = py + 24 + i * 34 + r * 8;
      ctx.beginPath();
      ctx.arc(px + 22 + wob, wy, 11, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + 56 - wob, wy + 6, 11, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  }
  if (kind === "sand" || kind === "nest") {
    ctx.fillStyle = "rgba(214,164,65,.55)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(px + 12 + hash(x + i, y) * 56, py + 12 + hash(x, y + i) * 56, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (kind === "coral") drawCoral(ctx, px + TILE / 2, py + TILE / 2, r);
  if (kind === "kelp") drawKelp(ctx, px, py, r, now);
  if (kind === "rock") drawRock(ctx, px, py, r);
  ctx.strokeStyle = "rgba(255,255,255,.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
}

function drawCoral(ctx, cx, cy, r) {
  ctx.strokeStyle = "#e75480";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  for (const [dx, dy] of [[-16, 14], [0, 18], [16, 14]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + dy);
    ctx.quadraticCurveTo(cx + dx * 1.4, cy - 4, cx + dx * 1.7, cy - 20 - r * 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + dx * 1.7, cy - 22 - r * 8, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#ff8fab";
    ctx.fill();
  }
  ctx.fillStyle = "#ef476f";
  ctx.beginPath();
  ctx.arc(cx, cy + 16, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawKelp(ctx, px, py, r, now) {
  ctx.strokeStyle = "#0a936f";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const bx = px + 20 + i * 20;
    const sway = Math.sin(now / 600 + r * 7 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(bx, py + TILE - 8);
    ctx.quadraticCurveTo(bx + sway, py + TILE / 2, bx - sway, py + 12);
    ctx.stroke();
    ctx.fillStyle = "#2ec27e";
    ctx.beginPath();
    ctx.ellipse(bx - sway, py + 14, 8, 13, sway / 24, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRock(ctx, px, py, r) {
  ctx.fillStyle = "#6c7a89";
  ctx.beginPath();
  ctx.moveTo(px + 10, py + TILE - 12);
  ctx.lineTo(px + 22, py + 26 + r * 8);
  ctx.lineTo(px + 44, py + 12);
  ctx.lineTo(px + 66, py + 30);
  ctx.lineTo(px + TILE - 8, py + TILE - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#93a7ba";
  ctx.beginPath();
  ctx.moveTo(px + 22, py + 26 + r * 8);
  ctx.lineTo(px + 44, py + 12);
  ctx.lineTo(px + 50, py + TILE - 12);
  ctx.lineTo(px + 28, py + TILE - 12);
  ctx.closePath();
  ctx.fill();
}

function drawEgg(ctx, egg, now) {
  if (egg.rescued) return;
  const cx = egg.x * TILE + TILE / 2;
  const cy = egg.y * TILE + TILE / 2;
  const pulse = 1 + Math.sin(now / 340) * 0.08;
  ctx.beginPath();
  ctx.arc(cx, cy, 30 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 5;
  ctx.setLineDash([9, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  // Nest twigs
  ctx.strokeStyle = "#b08968";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI - Math.PI * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * 24, cy + 18 - Math.sin(a) * 6);
    ctx.lineTo(cx + Math.cos(a) * 24, cy + 18 - Math.sin(a) * 6);
    ctx.stroke();
  }
  for (const [dx, dy] of [[-12, 2], [10, -2], [0, 10]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 11, 14, dx / 40, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(cx + dx - 3, cy + dy - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#073b4c";
  ctx.font = "900 15px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EGGS", cx, cy - 34);
}

function overlayTile(ctx, x, y, fill, stroke) {
  const px = x * TILE, py = y * TILE;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(px + 5, py + 5, TILE - 10, TILE - 10, 14);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
}

// view: { moveTiles:Map, attackTiles:[], abilityTiles:[], path:[], danger:Set }
export function drawBoard(ctx, state, view, now) {
  ctx.clearRect(0, 0, COLS * TILE, ROWS * TILE);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) drawTerrain(ctx, state, x, y, now);
  }
  for (const egg of state.eggs) drawEgg(ctx, egg, now);

  if (view.danger) {
    for (const k of view.danger) {
      const [x, y] = k.split(",").map(Number);
      ctx.fillStyle = "rgba(239,71,111,.13)";
      ctx.fillRect(x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6);
    }
  }
  if (view.moveTiles) {
    for (const tile of view.moveTiles.values()) {
      if (tile.cost === 0) continue;
      overlayTile(ctx, tile.x, tile.y, "rgba(53,224,255,.42)", "rgba(255,255,255,.9)");
      ctx.fillStyle = "#073b4c";
      ctx.beginPath();
      ctx.arc(tile.x * TILE + TILE / 2, tile.y * TILE + TILE / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (view.attackTiles) {
    for (const tile of view.attackTiles) {
      overlayTile(ctx, tile.x, tile.y, "rgba(255,45,85,.34)", "rgba(255,93,126,.95)");
    }
  }
  if (view.abilityTiles) {
    for (const tile of view.abilityTiles) {
      overlayTile(ctx, tile.x, tile.y, "rgba(155,93,229,.36)", "rgba(216,180,254,.95)");
    }
  }
  if (view.path && view.path.length > 1) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([2, 14]);
    ctx.beginPath();
    view.path.forEach((p, i) => {
      const cx = p.x * TILE + TILE / 2, cy = p.y * TILE + TILE / 2;
      if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const sorted = [...state.units].filter((u) => u.alive).sort((a, b) => a.drawY - b.drawY);
  for (const unit of sorted) {
    const cx = unit.drawX * TILE + TILE / 2;
    const cy = unit.drawY * TILE + TILE / 2;
    const isSelected = unit.id === state.selectedId && state.phase === "hero";
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(cx, cy, 43 + Math.sin(now / 220) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 62);
      ctx.lineTo(cx + 12, cy - 62);
      ctx.lineTo(cx, cy - 46);
      ctx.closePath();
      ctx.fill();
    }
    if (unit.side === "hero" && unit.acted && state.phase === "hero") ctx.globalAlpha = 0.55;
    drawUnit(ctx, unit, cx, cy, TILE, now);
    ctx.globalAlpha = 1;
    // Name plate
    ctx.font = "900 14px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    const label = unit.side === "hero" ? unit.name.toUpperCase() : unit.name.toUpperCase();
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = unit.side === "hero" ? "rgba(7,59,76,.92)" : "rgba(120,18,48,.92)";
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy + 36, w, 20, 10);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, cx, cy + 51);
  }

  // Keyboard cursor
  if (state.cursor && state.phase === "hero" && !state.over) {
    const px = state.cursor.x * TILE, py = state.cursor.y * TILE;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    const c = 18;
    for (const [cx, cy, dx, dy] of [
      [px + 4, py + 4, 1, 1], [px + TILE - 4, py + 4, -1, 1],
      [px + 4, py + TILE - 4, 1, -1], [px + TILE - 4, py + TILE - 4, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * c, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * c);
      ctx.stroke();
    }
  }

  for (const p of state.particles) {
    const age = now - p.born;
    if (age > p.life) continue;
    const t = age / 16.7;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * TILE + TILE / 2 + p.vx * t * 3, p.y * TILE + TILE / 2 + p.vy * t * 3 + t * t * 0.14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  state.particles = state.particles.filter((p) => now - p.born <= p.life);

  ctx.textAlign = "center";
  for (const f of state.floaters) {
    const age = now - f.born;
    if (age > 1300) continue;
    ctx.globalAlpha = Math.min(1, 2 - age / 650);
    ctx.font = "900 26px Trebuchet MS, sans-serif";
    const fx = f.x * TILE + TILE / 2;
    const fy = f.y * TILE + 8 - age / 22;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(3,34,46,.9)";
    ctx.strokeText(f.text, fx, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
  }
  ctx.globalAlpha = 1;
  state.floaters = state.floaters.filter((f) => now - f.born <= 1300);
}

export { key };
