// Unit art: bold silhouettes drawn in canvas paths — a crab never reads
// as a turtle at thumbnail size, and raiders wear a dark red ring.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function eye(ctx, x, y, r = 4) {
  circle(ctx, x, y, r, "#ffffff");
  circle(ctx, x, y, r * 0.5, "#073b4c");
}

function drawCrab(ctx, x, y, s) {
  ctx.strokeStyle = "#c9184a";
  ctx.lineWidth = 5 * s;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + side * 20 * s, y + (2 + i * 8) * s);
      ctx.lineTo(x + side * 34 * s, y + (10 + i * 9) * s);
      ctx.stroke();
    }
    // Big claw
    circle(ctx, x + side * 30 * s, y - 18 * s, 13 * s, "#ef476f");
    ctx.beginPath();
    ctx.moveTo(x + side * 30 * s, y - 30 * s);
    ctx.lineTo(x + side * 40 * s, y - 40 * s);
    ctx.lineTo(x + side * 24 * s, y - 34 * s);
    ctx.closePath();
    ctx.fillStyle = "#ff8fab";
    ctx.fill();
  }
  ellipse(ctx, x, y, 27 * s, 20 * s, 0, "#ef476f");
  ellipse(ctx, x, y - 4 * s, 20 * s, 13 * s, 0, "#ff8fab");
  eye(ctx, x - 9 * s, y - 18 * s, 5 * s);
  eye(ctx, x + 9 * s, y - 18 * s, 5 * s);
}

function drawTurtle(ctx, x, y, s) {
  for (const [dx, dy] of [[-24, -14], [24, -14], [-24, 16], [24, 16]]) {
    ellipse(ctx, x + dx * s, y + dy * s, 10 * s, 7 * s, dx > 0 ? 0.6 : -0.6, "#2ec27e");
  }
  circle(ctx, x, y - 28 * s, 10 * s, "#8bf5c9");
  eye(ctx, x - 4 * s, y - 30 * s, 3.4 * s);
  eye(ctx, x + 4 * s, y - 30 * s, 3.4 * s);
  ellipse(ctx, x, y, 27 * s, 25 * s, 0, "#06d6a0");
  ellipse(ctx, x, y, 19 * s, 17 * s, 0, "#0a936f");
  // Medic cross on the shell
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 4 * s, y - 13 * s, 8 * s, 26 * s);
  ctx.fillRect(x - 13 * s, y - 4 * s, 26 * s, 8 * s);
}

function drawOctopus(ctx, x, y, s) {
  ctx.strokeStyle = "#7b2cbf";
  ctx.lineWidth = 7 * s;
  ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * 12 * s;
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 14 * s);
    ctx.quadraticCurveTo(x + dx * 1.5, y + 30 * s, x + dx + (i % 2 ? 8 : -8) * s, y + 36 * s);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y - 4 * s, 24 * s, Math.PI, 0);
  ctx.quadraticCurveTo(x + 24 * s, y + 18 * s, x, y + 18 * s);
  ctx.quadraticCurveTo(x - 24 * s, y + 18 * s, x - 24 * s, y - 4 * s);
  ctx.fillStyle = "#9b5de5";
  ctx.fill();
  circle(ctx, x - 12 * s, y - 16 * s, 5 * s, "#d8b4fe");
  circle(ctx, x + 10 * s, y - 20 * s, 4 * s, "#d8b4fe");
  eye(ctx, x - 9 * s, y - 2 * s, 5.5 * s);
  eye(ctx, x + 9 * s, y - 2 * s, 5.5 * s);
  ctx.beginPath();
  ctx.arc(x, y + 7 * s, 6 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = "#3d348b";
  ctx.lineWidth = 3 * s;
  ctx.stroke();
}

function drawHeron(ctx, x, y, s) {
  // Long legs
  ctx.strokeStyle = "#073b4c";
  ctx.lineWidth = 4 * s;
  ctx.lineCap = "round";
  for (const dx of [-8, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y + 12 * s);
    ctx.lineTo(x + dx * s, y + 34 * s);
    ctx.stroke();
  }
  // Body and wing: white body, blue wing, tail feathers behind
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y - 2 * s);
  ctx.lineTo(x - 44 * s, y - 16 * s);
  ctx.lineTo(x - 40 * s, y + 4 * s);
  ctx.closePath();
  ctx.fillStyle = "#073b4c";
  ctx.fill();
  ellipse(ctx, x - 2 * s, y, 27 * s, 16 * s, -0.25, "#e8fbff");
  ellipse(ctx, x - 8 * s, y - 3 * s, 18 * s, 10 * s, -0.4, "#118ab2");
  ellipse(ctx, x - 12 * s, y - 5 * s, 11 * s, 6 * s, -0.4, "#4cc9f0");
  // S-neck and spear beak
  ctx.strokeStyle = "#e8fbff";
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y - 6 * s);
  ctx.quadraticCurveTo(x + 28 * s, y - 22 * s, x + 18 * s, y - 34 * s);
  ctx.stroke();
  circle(ctx, x + 19 * s, y - 35 * s, 8 * s, "#e8fbff");
  ctx.beginPath();
  ctx.moveTo(x + 25 * s, y - 37 * s);
  ctx.lineTo(x + 46 * s, y - 31 * s);
  ctx.lineTo(x + 25 * s, y - 30 * s);
  ctx.closePath();
  ctx.fillStyle = "#ffd166";
  ctx.fill();
  eye(ctx, x + 20 * s, y - 37 * s, 3.2 * s);
  // Crest
  ctx.strokeStyle = "#ef476f";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x + 15 * s, y - 42 * s);
  ctx.lineTo(x + 6 * s, y - 52 * s);
  ctx.stroke();
}

function drawShark(ctx, x, y, s) {
  ellipse(ctx, x, y, 34 * s, 17 * s, 0, "#5a6c7d");
  ellipse(ctx, x + 2 * s, y + 7 * s, 27 * s, 10 * s, 0, "#dbe7ef");
  // Tail and dorsal fin
  ctx.fillStyle = "#42566b";
  ctx.beginPath();
  ctx.moveTo(x + 30 * s, y);
  ctx.lineTo(x + 48 * s, y - 20 * s);
  ctx.lineTo(x + 44 * s, y + 2 * s);
  ctx.lineTo(x + 48 * s, y + 20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 14 * s);
  ctx.lineTo(x + 6 * s, y - 34 * s);
  ctx.lineTo(x + 14 * s, y - 13 * s);
  ctx.closePath();
  ctx.fill();
  // Teeth
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 5; i++) {
    const tx = x - 32 * s + i * 7 * s;
    ctx.beginPath();
    ctx.moveTo(tx, y + 3 * s);
    ctx.lineTo(tx + 3.5 * s, y + 11 * s);
    ctx.lineTo(tx + 7 * s, y + 3 * s);
    ctx.closePath();
    ctx.fill();
  }
  eye(ctx, x - 20 * s, y - 6 * s, 4 * s);
}

function drawEel(ctx, x, y, s, t) {
  ctx.strokeStyle = "#f4a261";
  ctx.lineWidth = 13 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 34 * s, y + 14 * s);
  ctx.bezierCurveTo(x - 14 * s, y - 22 * s, x + 12 * s, y + 24 * s, x + 28 * s, y - 12 * s);
  ctx.stroke();
  ctx.strokeStyle = "#e76f51";
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y + 10 * s);
  ctx.bezierCurveTo(x - 12 * s, y - 18 * s, x + 12 * s, y + 20 * s, x + 26 * s, y - 10 * s);
  ctx.stroke();
  circle(ctx, x + 30 * s, y - 14 * s, 11 * s, "#f4a261");
  eye(ctx, x + 33 * s, y - 17 * s, 3.6 * s);
  // Electric sparks
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3 * s;
  const wob = Math.sin(t / 160) * 3 * s;
  for (const [dx, dy] of [[-18, -16], [2, 18], [18, -26]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y + dy * s + wob);
    ctx.lineTo(x + (dx + 6) * s, y + (dy + 8) * s + wob);
    ctx.lineTo(x + (dx + 1) * s, y + (dy + 9) * s + wob);
    ctx.lineTo(x + (dx + 8) * s, y + (dy + 18) * s + wob);
    ctx.stroke();
  }
}

function drawUrchin(ctx, x, y, s) {
  ctx.strokeStyle = "#241f4e";
  ctx.lineWidth = 5 * s;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 16 * s, y + Math.sin(a) * 16 * s);
    ctx.lineTo(x + Math.cos(a) * 36 * s, y + Math.sin(a) * 36 * s);
    ctx.stroke();
  }
  circle(ctx, x, y, 21 * s, "#3d348b");
  circle(ctx, x - 7 * s, y - 7 * s, 5 * s, "#9b5de5");
  eye(ctx, x - 7 * s, y + 2 * s, 4.4 * s);
  eye(ctx, x + 7 * s, y + 2 * s, 4.4 * s);
}

function drawRay(ctx, x, y, s, t) {
  const flap = Math.sin(t / 300) * 6 * s;
  ctx.beginPath();
  ctx.moveTo(x - 42 * s, y + flap);
  ctx.quadraticCurveTo(x, y - 26 * s, x + 42 * s, y + flap);
  ctx.quadraticCurveTo(x, y + 24 * s, x - 42 * s, y + flap);
  ctx.fillStyle = "#7f5539";
  ctx.fill();
  ellipse(ctx, x, y - 2 * s, 15 * s, 11 * s, 0, "#b08968");
  ctx.strokeStyle = "#5e3d24";
  ctx.lineWidth = 4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y + 14 * s);
  ctx.quadraticCurveTo(x + 16 * s, y + 30 * s, x + 34 * s, y + 34 * s);
  ctx.stroke();
  eye(ctx, x - 7 * s, y - 8 * s, 3.6 * s);
  eye(ctx, x + 7 * s, y - 8 * s, 3.6 * s);
}

const DRAW = {
  crab: drawCrab, turtle: drawTurtle, octopus: drawOctopus, heron: drawHeron,
  shark: drawShark, eel: drawEel, urchin: drawUrchin, ray: drawRay,
};

export function drawUnit(ctx, unit, cx, cy, tile, now) {
  const bob = Math.sin(now / 520 + unit.bobSeed) * 2.4;
  const y = cy + bob;
  const s = tile / 96;
  // Ground shadow + side ring
  ellipse(ctx, cx, cy + 34 * s, 30 * s, 9 * s, 0, "rgba(3,34,46,.35)");
  ctx.beginPath();
  ctx.ellipse(cx, cy + 33 * s, 33 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = unit.side === "hero" ? "#ffffff" : "#ef476f";
  ctx.lineWidth = 4;
  ctx.stroke();
  if (unit.shield > 0) {
    ctx.beginPath();
    ctx.arc(cx, y, 42 * s, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,209,102,.95)";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const flashing = now - unit.flash < 180;
  if (flashing) circle(ctx, cx, y, 40 * s, "rgba(255,255,255,.75)");
  DRAW[unit.kind](ctx, cx, y, s, now);
  if (unit.blind > 0) {
    ellipse(ctx, cx, y - 8 * s, 34 * s, 24 * s, 0, "rgba(36,31,78,.55)");
    ctx.fillStyle = "#d8b4fe";
    ctx.font = `900 ${15 * s + 6}px Trebuchet MS, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("INKED", cx, y - 40 * s);
  }
  if (unit.marked && unit.side === "enemy") {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, y, 38 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 46 * s, y); ctx.lineTo(cx - 30 * s, y);
    ctx.moveTo(cx + 30 * s, y); ctx.lineTo(cx + 46 * s, y);
    ctx.moveTo(cx, y - 46 * s); ctx.lineTo(cx, y - 30 * s);
    ctx.stroke();
  }
  drawHealthBar(ctx, unit, cx, cy - 46 * s, tile);
}

function drawHealthBar(ctx, unit, cx, y, tile) {
  const w = tile * 0.78;
  const x = cx - w / 2;
  ctx.fillStyle = "rgba(3,34,46,.85)";
  ctx.beginPath();
  ctx.roundRect(x - 2, y - 2, w + 4, 15, 7);
  ctx.fill();
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = unit.side === "enemy" ? "#ff5d7e" : frac < 0.35 ? "#ff9e7d" : "#06d6a0";
  if (frac > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w * frac, 11, 5);
    ctx.fill();
  }
  if (unit.shield > 0) {
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.roundRect(x, y, Math.min(w, (unit.shield / unit.maxHp) * w), 5, 3);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 12px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${unit.hp}`, cx, y + 11);
}
