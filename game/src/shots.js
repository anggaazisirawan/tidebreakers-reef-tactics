// Screenshot poses: ?shot=cover|play|ability|win stages a real mid-battle
// state through the same rules the player uses, so every screenshot is the
// game itself — move range, strike range, turn order and preview included.

import { addLog, addFloater } from "./state.js";

function place(state, kind, x, y, hp) {
  const unit = state.units.find((u) => u.kind === kind && u.alive);
  if (!unit) return null;
  unit.x = x; unit.y = y; unit.drawX = x; unit.drawY = y;
  if (hp) unit.hp = hp;
  return unit;
}

function stageBattle(state) {
  state.round = 3;
  place(state, "crab", 4, 3, 24);
  place(state, "turtle", 3, 5, 21);
  place(state, "octopus", 4, 5, 20);
  place(state, "heron", 3, 2, 18);
  place(state, "shark", 7, 3, 15);
  place(state, "eel", 6, 5, 12);
  place(state, "urchin", 8, 5, 26);
  place(state, "ray", 7, 1, 18);
  const shark2 = state.units.filter((u) => u.kind === "shark")[1];
  if (shark2) { shark2.x = 9; shark2.y = 4; shark2.drawX = 9; shark2.drawY = 4; shark2.hp = 19; }
  const eel2 = state.units.filter((u) => u.kind === "eel")[1];
  if (eel2) { eel2.x = 8; eel2.y = 2; eel2.drawX = 8; eel2.drawY = 2; }
  state.eggs[0].rescued = true;
  const crab = state.units.find((u) => u.kind === "crab");
  crab.shield = 8;
  state.kills = 1;
  addLog(state, "Skimmer hit Shark 1 for 9 from the high sand.");
  addLog(state, "Egg nest rescued — 1 of 3 safe!");
  addLog(state, "Pincer's Shell Wall shields 2 tidebreakers.");
}

export function applyShotPose(state, pose) {
  if (!pose) return null;
  stageBattle(state);
  if (pose === "cover") {
    const heron = state.units.find((u) => u.kind === "heron");
    state.selectedId = heron.id;
    state.cursor = { x: 7, y: 3 };
    state.hover = { x: 7, y: 3 };
    return { previewTarget: state.units.find((u) => u.kind === "shark") };
  }
  if (pose === "play") {
    const crab = state.units.find((u) => u.kind === "crab");
    state.selectedId = crab.id;
    state.cursor = { x: 6, y: 3 };
    state.hover = { x: 6, y: 3 };
    return {};
  }
  if (pose === "ability") {
    const octopus = state.units.find((u) => u.kind === "octopus");
    state.selectedId = octopus.id;
    state.mode = "ability";
    state.cursor = { x: 6, y: 5 };
    state.hover = { x: 6, y: 5 };
    const eel = state.units.find((u) => u.kind === "eel");
    eel.blind = 2;
    eel.marked = true;
    addFloater(state, eel.x, eel.y, "INKED!", "#d8b4fe");
    addLog(state, "Inkwell's Ink Bloom blinds 2 raiders and marks them.");
    return {};
  }
  if (pose === "win") {
    for (const enemy of state.units) {
      if (enemy.side === "enemy") { enemy.alive = false; enemy.hp = 0; }
    }
    state.eggs.forEach((e) => { e.rescued = true; });
    state.kills = 6;
    state.over = "win";
    return { banner: "win" };
  }
  return null;
}
