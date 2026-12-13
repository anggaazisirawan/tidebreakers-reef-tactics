// Tidebreakers: every number that tunes the reef fight lives here.

export const COLS = 11;
export const ROWS = 8;
export const TILE = 80;
export const BOARD_W = COLS * TILE;
export const BOARD_H = ROWS * TILE;

// Terrain: cost is movement points to enter; cover cuts the attacker's hit chance.
export const TERRAIN = {
  water: { name: "Open water", cost: 1, cover: 0, glyph: "" },
  sand: { name: "Warm sand", cost: 1, cover: 0, glyph: "" },
  coral: { name: "Coral cover", cost: 2, cover: 40, glyph: "coral" },
  kelp: { name: "Kelp bed", cost: 2, cover: 25, glyph: "kelp" },
  rock: { name: "Reef rock", cost: 99, cover: 0, glyph: "rock", blocks: true },
  nest: { name: "Egg nest", cost: 1, cover: 0, glyph: "nest" },
  deep: { name: "Deep channel", cost: 1, cover: 0, glyph: "deep" },
};

export const HEROES = [
  {
    kind: "crab", name: "Pincer", role: "Crab Bulwark", hp: 30, move: 3,
    range: 1, damage: 9, hit: 90, speed: 4, color: "#ef476f",
    ability: "Shell Wall", abilityText: "Shell Wall: shield yourself and adjacent allies for 8. Enemies must chew through the shell first.",
  },
  {
    kind: "turtle", name: "Mossback", role: "Turtle Medic", hp: 24, move: 3,
    range: 2, damage: 5, hit: 85, speed: 3, color: "#06d6a0",
    ability: "Mending Current", abilityText: "Mending Current: heal an ally in range 3 for 11 and wash away ink-blindness.",
  },
  {
    kind: "octopus", name: "Inkwell", role: "Octopus Trickster", hp: 20, move: 4,
    range: 3, damage: 7, hit: 85, speed: 7, color: "#9b5de5",
    ability: "Ink Bloom", abilityText: "Ink Bloom: blind every enemy in a 3x3 bloom — their next attacks mostly miss.",
  },
  {
    kind: "heron", name: "Skimmer", role: "Heron Sniper", hp: 18, move: 4,
    range: 5, damage: 10, hit: 80, speed: 8, color: "#118ab2",
    ability: "Dive Strike", abilityText: "Dive Strike: a piercing shot at range 6 that ignores coral cover and cannot miss a marked target.",
  },
];

export const ENEMIES = {
  shark: {
    kind: "shark", name: "Shark", role: "Reef Raider", hp: 22, move: 4,
    range: 1, damage: 8, hit: 80, speed: 6, color: "#5a6c7d",
  },
  eel: {
    kind: "eel", name: "Eel", role: "Shock Eel", hp: 16, move: 4,
    range: 2, damage: 6, hit: 85, speed: 9, color: "#f4a261",
  },
  urchin: {
    kind: "urchin", name: "Urchin", role: "Spine Urchin", hp: 26, move: 2,
    range: 3, damage: 6, hit: 75, speed: 2, color: "#3d348b",
  },
  ray: {
    kind: "ray", name: "Stingray", role: "Stingray Ambusher", hp: 18, move: 5,
    range: 1, damage: 7, hit: 90, speed: 10, color: "#7f5539",
  },
};

export const RULES = {
  tideEvery: 3,        // the tide floods one sand column every this many rounds
  maxRounds: 14,
  flankBonus: 15,      // hit bonus when an ally stands opposite the target
  highSandBonus: 10,   // hit bonus shooting from sand into water
  shieldAmount: 8,
  healAmount: 11,
};

export function unitLabel(unit) {
  return unit.side === "hero" ? unit.name : `${unit.name} ${unit.tag}`;
}
