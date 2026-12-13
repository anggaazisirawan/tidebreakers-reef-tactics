// Three hand-built reefs. Letters: . water  s sand  c coral  k kelp
// # rock  n egg nest  ~ deep channel (fast for swimmers, no cover)

export const MAPS = [
  {
    name: "REEF 1 · SUNRISE ATOLL",
    objective: "Defeat the raiders <b>or rescue all 3 eggs</b> before the tide takes the sand.",
    rows: [
      "..cc...kk..",
      ".ss..##..c.",
      "ss.n..k..ss",
      ".s..cc...n.",
      "..k....##..",
      "ss..n..c.ss",
      ".ss..kk..s.",
      "..cc....cc.",
    ],
    heroes: [[1, 2], [1, 5], [2, 3], [0, 4]],
    enemies: [
      ["shark", 9, 2], ["eel", 8, 4], ["urchin", 9, 5],
      ["shark", 10, 3], ["eel", 7, 1], ["ray", 9, 6],
    ],
  },
  {
    name: "REEF 2 · KELP MAZE",
    objective: "The kelp hides everyone. <b>Rescue 3 eggs</b> — the raiders guard the channels.",
    rows: [
      ".kk..##..kk",
      ".k.s....s.k",
      "..k.cnck...",
      "ss.k..k.ss.",
      ".n.k##k..n.",
      "..k....k...",
      ".k.sc.cs.k.",
      "kk..n...kk.",
    ],
    heroes: [[0, 3], [1, 4], [0, 5], [2, 6]],
    enemies: [
      ["ray", 10, 3], ["eel", 8, 2], ["shark", 9, 5],
      ["urchin", 7, 4], ["eel", 10, 6], ["shark", 8, 0], ["ray", 6, 7],
    ],
  },
  {
    name: "REEF 3 · THE DROWNING RING",
    objective: "Last ring of sand. <b>Hold the nests</b> and break the raider pack.",
    rows: [
      "~~..ss..~~.",
      "~.ssccss.~.",
      "..s.n..s...",
      ".sc.##.cs..",
      "..s.n..s.n.",
      ".sscc.ss...",
      "~..s..s..~.",
      ".~~....~~..",
    ],
    heroes: [[4, 6], [5, 6], [3, 5], [6, 5]],
    enemies: [
      ["shark", 1, 1], ["shark", 9, 1], ["eel", 0, 4], ["eel", 10, 4],
      ["urchin", 5, 0], ["ray", 2, 7], ["ray", 8, 7], ["shark", 5, 2],
    ],
  },
];

const LETTER = {
  ".": "water", s: "sand", c: "coral", k: "kelp",
  "#": "rock", n: "nest", "~": "deep",
};

export function terrainGrid(map) {
  return map.rows.map((row) => [...row].map((ch) => LETTER[ch] || "water"));
}

export function eggTiles(map) {
  const eggs = [];
  map.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === "n") eggs.push({ x, y, rescued: false });
    });
  });
  return eggs;
}
