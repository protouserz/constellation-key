// Original pixel art for Constellation Key.
// Everything is authored on one grid: 1 art pixel = 2 canvas pixels, 16x16 art
// pixels per tile. Characters get an automatic dark outline so they read
// clearly against the background.

export const PX = 2;
const INK = "#120e24";

const PAL = {
  hero: {
    a: "#ff9c84", b: "#d94a5a", c: "#8a2b4e",
    s: "#f6cfa4", t: "#cf9270", e: "#1b1630",
    r: "#86ecd2", q: "#2f9c94", o: "#7a4a38",
    d: "#a8743c", y: "#ffd86b", w: "#fff8dc",
  },
  clone: {
    a: "#b79cff", b: "#6f52c8", c: "#3d2c80",
    s: "#6a648c", t: "#4a4568", e: "#ff5468",
    r: "#ff9ab0", q: "#a83a5c", o: "#4a4068",
    d: "#7c7494", y: "#ff4f7a", w: "#ffe0e6",
  },
  boss: {
    a: "#ff9a3c", b: "#8c1c3c", c: "#4a0f2c",
    s: "#3a1a40", t: "#2a1230", e: "#fff3a0",
    r: "#ffd86b", q: "#c9822c", o: "#4a2030",
    d: "#c9a050", y: "#ffd86b", w: "#fffbe6",
  },
  mote: { w: "#fffbe6", v: "#8be9ff", u: "#4a8df0", e: "#23204a" },
  shell: {
    m: "#8a4a8c", n: "#c07ab4", l: "#58305f", k: "#7ff0d8",
    g: "#e8c79a", h: "#b98a68", e: "#1b1630",
  },
  kiln: {
    t: "#3f8f92", n: "#7fd0c4", u: "#25596b", k: "#c9a050", g: "#8a5a48",
    e: "#1b1630", o: "#ff4f7a", r: "#8c2350", y: "#ffb0a8", w: "#fffbe6",
  },
  beetle: {
    b: "#4b9a5c", n: "#a4dc84", s: "#2c6450", d: "#54405c", g: "#c8a8c0",
    y: "#ffd86b", w: "#fffbe6", e: "#1b1630", r: "#ff3c4c",
  },
  ember: { r: "#b02458", o: "#ff4f7a", y: "#ffb0a8", w: "#fffbe6" },
  veil: { l: "#e6dcff", v: "#a99be8", u: "#6f62b8", w: "#ffffff", e: "#2a1d52" },
  moth: {
    m: "#b8466c", n: "#ee8c92", o: "#ffe6a0", b: "#6c4a7c",
    d: "#4a3060", k: "#d8b0c8", e: "#ffe6a0",
  },
  rift: {
    g: "#5b6484", h: "#8a94b4", k: "#3a2458", x: "#6b2f8c",
    p: "#d0559c", w: "#ffd9b8",
  },
  wisp: { y: "#ffe07a", w: "#fffbe6", g: "#9df0b4", e: "#4a3060" },
  fire: { r: "#e0483c", o: "#ff8c3c", y: "#ffd86b", w: "#fffbe6" },
  statue: { h: "#d2cbb0", g: "#969080", d: "#5e5a5c", e: "#ffd86b", m: "#1b1630",
    o: "#ff4f7a", y: "#ffb0a8", w: "#fffbe6" },
  comet: { r: "#2a5cae", o: "#3f9be0", y: "#7fe8ff", w: "#ffffff" },
  item: { m: "#9a62c4", M: "#6a3f94", n: "#c99ae6",
    y: "#ffd86b", o: "#d08c38", w: "#fffbe6", g: "#8fb4d8", f: "#e0483c",
    F: "#ff9a4a", k: "#9a6a44", c: "#7fe8ff", b: "#3f9be0", B: "#2a5cae",
    p: "#ff86a0", P: "#d8436c",
  },
};

const HERO_TOP = [
  "....abbb......",
  "..abbbbbbb....",
  ".cbbaabbbbb...",
  "cc.bbabbbbbb..",
  "c..bbbcsssb...",
  "...bbcssese...",
  "...cbcssese...",
  "...ccbtsss....",
  "..rrrrrrrr....",
  ".rqbbabbbb.y..",
];
const HERO_IDLE_BODY = ["..cbbabbbbsd..", "..cbbbabbbc..."];
const blink = (rows) => rows.map((r) => r.replace("ssese", "sstst"));

const HERO = {
  idle: [...HERO_TOP, ...HERO_IDLE_BODY, "...cc..cc.....", "...oo..oo....."],
  blink: [...blink(HERO_TOP), ...HERO_IDLE_BODY, "...cc..cc.....", "...oo..oo....."],
  walk1: [...HERO_TOP, ...HERO_IDLE_BODY, "..cc....cc....", ".oo.....oo...."],
  walk2: [...HERO_TOP, ...HERO_IDLE_BODY, "....cccc......", "....oooo......"],
  jump: [
    "....abbb......",
    "c.abbbbbbb....",
    "ccbbaabbbbb...",
    "...bbabbbbbb..",
    "...bbbcsssb...",
    "...bbcssese...",
    "r..cbcssese...",
    ".r.ccbtsss....",
    "..rrrrrrrr.y..",
    "...bbabbbbsd..",
    "..cbbbabbbb...",
    ".cbbbbbabbbc..",
    "..coo...oo....",
    "...oo.........",
  ],
  wand: [
    "....abbb........",
    "..abbbbbbb......",
    ".cbbaabbbbb.....",
    "cc.bbabbbbbb....",
    "c..bbbcsssb...y.",
    "...bbcssese..ywy",
    "...cbcssese...y.",
    "...ccbtsss...d..",
    "..rrrrrrrr..d...",
    ".rqbbabbbbbs....",
    "..cbbabbbb......",
    "..cbbbabbbc.....",
    "...cc..cc.......",
    "...oo..oo.......",
  ],
  duck: [
    "...abbbbb.....",
    ".cbbaabbbbb...",
    "cc.bbbcsssb...",
    "...cbcssese...",
    "..rrrrrrrr.y..",
    ".cbbabbbbbsd..",
    ".ccbbbabbbc...",
    "..ooo..ooo....",
  ],
};

// The king wears a crown where the hero's hat comes to a point.
const CROWN = ["..y..y..y", "..yy.y.yy", "..yywywyy"];
const BOSS = Object.fromEntries(
  Object.entries(HERO).map(([pose, rows]) => [pose, [...CROWN.map((row) => row.padEnd(rows[0].length, ".")), ...rows.slice(1)]]),
);

const MOTE = [
  [
    ".....v.....",
    ".....w.....",
    "....vwv....",
    "...vwwwv...",
    "..vwwwwwv..",
    "vwwwewewwwv",
    "..vwwwwwv..",
    "...vwwwv...",
    "....vwv....",
    ".....w.....",
    ".....v.....",
  ],
  [
    "...........",
    ".uv.....vu.",
    ".vvv.v.vvv.",
    "..vwwwwwv..",
    "...wwwww...",
    "..vwewewv..",
    "...wwwww...",
    "..vwwwwwv..",
    ".vvv.v.vvv.",
    ".uv.....vu.",
    "...........",
  ],
];

const SHELL_TOP = [
  "....k...k.....",
  "...kkmmkkm....",
  "..mmnnmkmmm...",
  ".mmnnmmmmmmm..",
  ".mnnmmmlmmml..",
  "mmmmmlmmmlmlgg",
  "mmlmmmmlmmlgge",
  "lmmmmlmmmmlgge",
  ".llllllllllggg",
  "..hggggggggg..",
];
const SHELL = [
  [...SHELL_TOP, "..hh..gg..gg.."],
  [...SHELL_TOP, "...hh..gg.gg.."],
];

// A walking kiln. Its mouth glows when it is about to spit an ember.
const KILN_LIT = [
  "..tttttttt...",
  ".tntttettett.",
  "tnntttettett.",
  "tntttttttttt.",
  "tntttoyyyyot.",
  "tttttoywwyot.",
  "ttttttoooott.",
  "tutttttttttt.",
  "kkkkkkkkkkkk.",
  "tutttttttttt.",
  "uuttttttttt..",
  ".uuuuuuuuuu..",
  "..gg....gg...",
];
const KILN_BODY = KILN_LIT.map((r) => r.replace(/[oyw]/g, (c) => (c === "w" ? "o" : "r")));
const KILN = [
  [...KILN_BODY, "..gg....gg..."],
  [...KILN_BODY, "...gg..gg...."],
  [...KILN_LIT, "..gg....gg..."],
];

// A horned beetle. Its eye turns red when it charges.
const BEETLE_BODY = [
  "............y..",
  "............yy.",
  "...bbbbb.....yy",
  "..bnnbbbbb..yyw",
  ".bnnbbsbbbbyyy.",
  ".bnbbbsbbbggg..",
  "bbbbbsbbbbgegg.",
  "bbbbbsbbbbgggg.",
  "ssssssssssggg..",
  ".ddddddddddd...",
];
const BEETLE_MAD = BEETLE_BODY.map((r) => r.replace("gegg", "grgg"));
const BEETLE = [
  [...BEETLE_BODY, ".d..d..d..d...."],
  [...BEETLE_BODY, "..d..d..d..d..."],
  [...BEETLE_MAD, ".d..d..d..d...."],
  [...BEETLE_MAD, "..d..d..d..d..."],
];

const VEIL_TOP = [
  "....llll....",
  "..llvvvvll..",
  ".lvwwvvvvvl.",
  ".vwwvvvvvvv.",
  "vvwvvvvvvvvv",
  "vvveevvveevv",
  "vvveevvveevv",
  "uvvvvvvvvvvu",
  "uuvvuuvvuuvu",
];
const VEIL = [
  [...VEIL_TOP, ".u.vv..u.vv.", ".u..v..u..v.", "..u.v...u.v."],
  [...VEIL_TOP, ".u.vv..u.vv.", "..u.v...u.v.", ".u..v..u..v."],
];

const MOTH = [
  [
    "mm...k..k...mm",
    "mnm...kk...mnm",
    "mnnm..bb..mnnm",
    "mnonmebbemnonm",
    ".mnnmbbbbmnnm.",
    "..mmmbddbmmm..",
    ".....bddb.....",
    "......bb......",
  ],
  [
    ".....k..k.....",
    "......kk......",
    "......bb......",
    "..mmmebbemmm..",
    ".mnnmbbbbmnnm.",
    "mnonmbddbmnonm",
    "mnnm.bddb.mnnm",
    "mmm...bb...mmm",
  ],
];

const riftRows = (c1, c2) => [
  "....gghhgg....",
  "..gghhhhhhgg..",
  ".ghhkkkkkkhhg.",
  ".ghkkxxxxkkhg.",
  "ghkkxxppxxkkhg",
  "hhkxx" + c1 + "xxkhh",
  "hhkxp" + c2 + "pxkhg",
  "ghkxp" + c2 + "pxkhg",
  "ghkxx" + c1 + "xxkgg",
  "gghkxxppxxkkgg",
  ".ghkkxxxxkkgg.",
  ".gghkkkkkkggg.",
  "..gggggggggg..",
  "...ggg..ggg...",
];
const RIFT = [riftRows("pppp", "pwwp"), riftRows("pwwp", "wwww")];

const WISP = [
  [
    "g....y....g",
    "gg..yyy..gg",
    "ggg.ywy.ggg",
    ".ggyywyygg.",
    "..yyeyeyy..",
    "...yyyyy...",
    "...yy.yy...",
    "...y...y...",
  ],
  [
    ".....y.....",
    "....yyy....",
    "....ywy....",
    "ggyyywyyygg",
    "ggyyeyeyygg",
    ".g.yyyyy.g.",
    "...yy.yy...",
    "...y...y...",
  ],
];

const FIREBALL = [
  ["..r.ooo.", "rrooyyyo", ".rooywwy", "rrooyyyo", "..r.ooo."],
  [".r..ooo.", "..royyyo", "rrooywwy", "..royyyo", ".r..ooo."],
];

const COMET = [
  [
    "..r..ooooo..",
    ".r.rooyyyyo.",
    "rrrooyywwyyo",
    ".rrooywwwwyo",
    "rrrooyywwyyo",
    ".r.rooyyyyo.",
    "..r..ooooo..",
  ],
  [
    ".r...ooooo..",
    "..rrooyyyyo.",
    ".rrooyywwyyo",
    "rrrooywwwwyo",
    ".rrooyywwyyo",
    "..rrooyyyyo.",
    ".r...ooooo..",
  ],
];

// Stone heads. The mouth fills with fire just before each shot.
const STATUE_SIDE = [
  "...hhhhhh.....",
  "..hggggggghh..",
  ".hgdgggggggggh",
  ".hgdgggdddddgg",
  ".hggdggggeegg.",
  ".hggdgggggggh.",
  "hggdggggmmmmmm",
  "hggdgggmmmmmmm",
  "hggdggggmmmmmm",
  ".hggdgggggggg.",
  ".hgggddggggd..",
  "..ddddddddd...",
  ".hhhhhhhhhhhh.",
  ".dddddddddddd.",
];
const STATUE_DOWN = [
  ".dddddddddddd.",
  ".hhhhhhhhhhhh.",
  "..hggggggggd..",
  ".hgdddggdddgd.",
  ".hggeeggeeggd.",
  ".hggggggggggd.",
  ".hgggghhggggd.",
  ".hgggghhggggd.",
  ".hggmmmmmmggd.",
  ".hgmmmmmmmmgd.",
  ".hgmmmmmmmmgd.",
  "..gmmmmmmmmd..",
  "..ggmmmmmmdd..",
  "....mmmmmm....",
];
const alight = (rows) =>
  rows.map((r) => r.replace(/m+/, (run) => (run.length > 6 ? `oy${"w".repeat(run.length - 4)}yo` : `o${"y".repeat(run.length - 2)}o`)));
const STATUE = {
  side: [STATUE_SIDE, alight(STATUE_SIDE)],
  down: [STATUE_DOWN, alight(STATUE_DOWN)],
  up: [STATUE_DOWN, alight(STATUE_DOWN)].map((rows) => [...rows].reverse()),
};

const ITEMS = {
  clock: [
    "..yyyyyy..",
    ".ywwwwwwy.",
    "ywwwwkwwwy",
    "ywwwkwwwwy",
    "ywwwkkkwwy",
    "ywwwwwwwwy",
    ".ywwwwwwy.",
    "..yyyyyy..",
    "...y..y...",
  ],
  potion: [
    "...kkk...",
    "...gwg...",
    "...gwg...",
    "..gwccg..",
    "..gcccg..",
    ".gccwccg.",
    ".gcccbbg.",
    "gccbbbbbg",
    "ggggggggg",
  ],
  comet: [
    "....c.....",
    "..c.cc..c.",
    "..cccccc..",
    ".ccwwwwcc.",
    ".cwwyywwc.",
    "ccwyyyywcc",
    ".cwwyywwc.",
    ".bcwwwwcb.",
    "..bbbbbb..",
    "....bb....",
  ],
  key: [
    "..w.........",
    ".yyy........",
    "yy.yyyyyyyyy",
    ".yyo..oo.oo.",
    "..o...o...o.",
  ],
  fire: [
    "...kk...",
    "..gwwg..",
    "...gg...",
    "..gFFg..",
    ".gFyyFg.",
    "gwFyyFfg",
    "gFFFFffg",
    ".gffffg.",
    "..gggg..",
  ],
  jewel: [
    "...wccc...",
    "..wccccb..",
    ".wwccccbb.",
    "ccccccbbbb",
    ".cbccbbbB.",
    "..cbcbbB..",
    "...cbbB...",
    "....bB....",
  ],
  bell: [
    "....yy....",
    "...ywyo...",
    "..ywyyyo..",
    "..ywyyyo..",
    "..ywyyyo..",
    ".yyyyyyoo.",
    ".oooooooo.",
    "....yo....",
  ],
  life: [
    ".pp...pp.",
    "pwwp.pppP",
    "pwpppppPP",
    "ppppyppPP",
    ".ppyyyPP.",
    "..ppyPP..",
    "...pPP...",
    "....P....",
  ],
  moneybag: [
    "..n.mm.M..",
    "...nmmM...",
    "...yyyo...",
    "..nmmmmM..",
    ".nmmyymmM.",
    "nmmyyyymmM",
    "nmmmyymmmM",
    "mmmymmymMM",
    ".mmmmmMMM.",
  ],
};

// --- pixel grids ----------------------------------------------------------

function fromRows(rows, pal) {
  const w = rows[0].length + 2;
  const h = rows.length + 2;
  const px = new Array(w * h).fill(null);
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length) throw new Error(`Uneven sprite row "${row}"`);
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      if (!pal[ch]) throw new Error(`Unknown colour "${ch}" in "${row}"`);
      px[(y + 1) * w + x + 1] = pal[ch];
    });
  });
  const out = px.slice();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[y * w + x]) continue;
      const near =
        (x > 0 && px[y * w + x - 1]) ||
        (x < w - 1 && px[y * w + x + 1]) ||
        (y > 0 && px[(y - 1) * w + x]) ||
        (y < h - 1 && px[(y + 1) * w + x]);
      if (near) out[y * w + x] = INK;
    }
  }
  return { w, h, px: out };
}

function tile(fn) {
  const px = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px.push(fn(x, y));
  return { w: 16, h: 16, px };
}

const CRACK = new Set(
  ["8,1", "8,2", "7,3", "7,4", "6,5", "7,6", "8,7", "9,8", "8,9", "8,10", "7,11", "7,12", "8,13", "8,14",
    "5,5", "4,6", "3,6", "2,7", "10,8", "11,9", "12,9", "13,10", "6,12", "5,13"],
);

function stoneTile(cracked) {
  return tile((x, y) => {
    if (x === 0 || y === 0 || x === 15 || y === 15) return "#4a2430";
    if (cracked && CRACK.has(`${x},${y}`)) return "#3a1a28";
    if (y === 1 || x === 1) return cracked ? "#d99a68" : "#ffc488";
    if (y === 14 || x === 14) return "#8e4038";
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d <= 2) return cracked ? "#c98a52" : "#ffe0a0";
    if (d <= 4) return cracked ? "#8e4038" : "#a8503c";
    if ((x * 7 + y * 13) % 23 === 0) return "#b85c40";
    return cracked ? "#b8623f" : "#dc8048";
  });
}

function wallTile(openTop, variant, cracked = false) {
  return tile((x, y) => {
    if (cracked && CRACK.has(`${x},${y}`)) return INK;
    if (cracked && CRACK.has(`${x - 1},${y}`)) return "#7f8bb8";
    if (openTop && y === 0) return "#9aa6d0";
    if (openTop && y === 1) return "#6b769f";
    const row = Math.floor(y / 8);
    const seam = (row + variant) % 2 === 0 ? 4 : 12;
    if (y % 8 === 7 || x === seam) return "#20233f";
    if (y % 8 === 0 || x === seam + 1) return "#525c84";
    if ((x * 5 + y * 11 + variant * 3) % 29 === 0) return "#363d60";
    return "#414a70";
  });
}

function doorTile(open) {
  return tile((x, y) => {
    const dx = Math.abs(x - 7.5);
    const r = y >= 7 ? dx : Math.hypot(dx, y - 7.5);
    if (r > 7.6) return null;
    if (r > 6.6) return INK;
    if (r > 4.8) return (x + y) % 5 === 0 ? "#6b769f" : "#9aa6d0";
    if (open) {
      const d = Math.abs(x - 7.5) + Math.abs(y - 8.5);
      if (d <= 2) return "#fffbe6";
      if (d <= 5) return "#ffe07a";
      return y > 11 ? "#ffb85c" : "#f08c5c";
    }
    const d = Math.abs(x - 7.5) + Math.abs(y - 8);
    if (d <= 1.5) return "#ffd86b";
    if (y === 4 || y === 13) return "#4a3050";
    return x % 3 === 0 ? "#452a40" : "#7a4a50";
  });
}

const all = (list, pal) => list.map((rows) => fromRows(rows, pal));
const mapValues = (obj, fn) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v)]));

export const ART = {
  hero: mapValues(HERO, (rows) => fromRows(rows, PAL.hero)),
  clone: mapValues(HERO, (rows) => fromRows(rows, PAL.clone)),
  boss: mapValues(BOSS, (rows) => fromRows(rows, PAL.boss)),
  spark: all(MOTE, PAL.mote),
  walker: all(SHELL, PAL.shell),
  kiln: all(KILN, PAL.kiln),
  beetle: all(BEETLE, PAL.beetle),
  ghost: all(VEIL, PAL.veil),
  flyer: all(MOTH, PAL.moth),
  nest: all(RIFT, PAL.rift),
  fairy: all(WISP, PAL.wisp),
  fireball: all(FIREBALL, PAL.fire),
  ember: all(FIREBALL, PAL.ember),
  comet: all(COMET, PAL.comet),
  statue: mapValues(STATUE, (list) => all(list, PAL.statue)),
  items: mapValues(ITEMS, (rows) => fromRows(rows, PAL.item)),
  stone: [stoneTile(false), stoneTile(true)],
  wall: [wallTile(false, 0), wallTile(false, 1), wallTile(true, 0), wallTile(true, 1)],
  wallCracked: wallTile(false, 0, true),
  door: [doorTile(false), doorTile(true)],
};

// --- drawing --------------------------------------------------------------

const cache = new Map();

function bitmap(grid) {
  let c = cache.get(grid);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = grid.w * PX;
  c.height = grid.h * PX;
  const g = c.getContext("2d");
  grid.px.forEach((color, i) => {
    if (!color) return;
    g.fillStyle = color;
    g.fillRect((i % grid.w) * PX, Math.floor(i / grid.w) * PX, PX, PX);
  });
  cache.set(grid, c);
  return c;
}

// Keep every sprite on the shared pixel grid.
const snap = (v) => Math.round(v / PX) * PX;

function put(ctx, grid, x, y, flip = false) {
  const img = bitmap(grid);
  x = snap(x);
  y = snap(y);
  if (!flip) {
    ctx.drawImage(img, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x + img.width, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function drawBody(ctx, art, p, top, frame) {
  let grid = art.idle;
  if (p.ducking) grid = art.duck;
  else if (p.wandPose > 0) grid = art.wand;
  else if (!p.grounded) grid = art.jump;
  else if (Math.abs(p.vx) > 0.1) {
    grid = [art.walk1, art.idle, art.walk2, art.idle][Math.floor(p.walk / 1.5) % 4];
  } else if (frame % 200 < 8) grid = art.blink;

  // The body is centred on art column 8 even when the wand sticks out.
  const flip = p.facing < 0;
  const anchor = (flip ? grid.w - 8 : 8) * PX;
  put(ctx, grid, p.x + p.w / 2 - anchor, top + p.y + p.h - (grid.h - 1) * PX, flip);
}

export function drawHero(ctx, p, top, frame) {
  drawBody(ctx, ART.hero, p, top, frame);
}

// The hero's own sprite in shadow colours, with a pip for each hit it has left.
export function drawClone(ctx, e, top, frame) {
  if (e.boss) return drawBoss(ctx, e, top, frame);
  if (!(e.daze > 0 && Math.floor(e.daze / 4) % 2)) drawBody(ctx, ART.clone, e, top, frame);
  const y = snap(top + e.y + e.h - 42);
  for (let i = 0; i < e.hits; i++) {
    const x = snap(e.x + e.w / 2 - e.hits * 4 + i * 8 + 1);
    ctx.fillStyle = INK;
    ctx.fillRect(x - 2, y - 2, 8, 8);
    ctx.fillStyle = "#ff5468";
    ctx.fillRect(x, y, 4, 4);
  }
}

// The king stands in front of a burning ring, like the sun in an eclipse. The game
// draws its strength as a bar, so it has no pips.
function drawBoss(ctx, e, top, frame) {
  const x = e.x + e.w / 2;
  const y = top + e.y + e.h - 18;
  const colors = e.fury ? ["#ff3c4c", "#ff7d62"] : ["#ff9a3c", "#ffd86b"];
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + frame / 90;
    const flare = Math.sin(frame / 7 + i * 2.4) * (e.fury ? 4 : 2);
    ctx.fillStyle = colors[i % 2];
    ctx.fillRect(snap(x + Math.cos(angle) * (27 + flare)) - 2, snap(y + Math.sin(angle) * (27 + flare)) - 2, 4, 4);
  }
  if (!(e.daze > 0 && Math.floor(e.daze / 4) % 2)) drawBody(ctx, ART.boss, e, top, frame);
}

const GROUNDED = new Set(["walker", "kiln", "beetle"]);
const ANIM = { spark: 7, walker: 10, kiln: 11, beetle: 8, ghost: 16, flyer: 7, nest: 18 };

export function drawCreature(ctx, e, top) {
  const frames = ART[e.type];
  let frame = Math.floor(e.t / ANIM[e.type]) % frames.length;
  if (e.type === "kiln") frame = e.windup > 0 ? 2 : Math.floor(e.t / ANIM.kiln) % 2;
  if (e.type === "beetle") {
    const mad = e.windup > 0 || e.charging;
    frame = (Math.floor(e.t / (mad ? 3 : ANIM.beetle)) % 2) + (mad ? 2 : 0);
  }
  const grid = frames[frame];
  const x = e.x + (e.w - grid.w * PX) / 2;
  const y =
    GROUNDED.has(e.type)
      ? top + e.y + e.h - (grid.h - 1) * PX
      : top + e.y + (e.h - grid.h * PX) / 2;
  if (!e.falling) {
    put(ctx, grid, x, y, GROUNDED.has(e.type) && e.vx < 0);
    return;
  }
  // Knocked off its block: tumble upside down.
  ctx.save();
  ctx.translate(0, 2 * snap(top + e.y + e.h / 2));
  ctx.scale(1, -1);
  put(ctx, grid, x, y, e.vx < 0);
  ctx.restore();
}

export function drawWisp(ctx, f, top) {
  const grid = ART.fairy[Math.floor(f.t / 8) % 2];
  put(ctx, grid, f.x + (f.w - grid.w * PX) / 2, top + f.y + (f.h - grid.h * PX) / 2);
}

export function drawFireball(ctx, s, top) {
  const grid = ART[s.comet ? "comet" : s.ember ? "ember" : "fireball"][Math.floor(s.life / 4) % 2];
  const x = s.x + s.w / 2;
  const y = top + s.y + s.h / 2;
  if (!s.vy) return put(ctx, grid, x - (grid.w * PX) / 2, y - (grid.h * PX) / 2, s.vx < 0);
  ctx.save();
  ctx.translate(snap(x), snap(y));
  ctx.rotate((Math.sign(s.vy) * Math.PI) / 2);
  put(ctx, grid, (-grid.w * PX) / 2, (-grid.h * PX) / 2);
  ctx.restore();
}

export function drawStatue(ctx, o, top, lit) {
  const pose = o.dx ? "side" : o.dy > 0 ? "down" : "up";
  put(ctx, ART.statue[pose][lit ? 1 : 0], o.tx * 32, top + o.ty * 32, o.dx < 0);
}

export function drawPickup(ctx, it, top) {
  const grid = ART.items[it.type];
  const bob = Math.sin(it.bob * 0.6) * 2;
  put(ctx, grid, it.x + (it.w - grid.w * PX) / 2, top + it.y + (it.h - grid.h * PX) / 2 + bob);
}

export function drawIcon(ctx, name, x, y) {
  put(ctx, ART.items[name], x, y);
}

export function drawStone(ctx, x, y, cracked) {
  put(ctx, ART.stone[cracked ? 1 : 0], x, y);
}

export function drawWall(ctx, x, y, openTop, variant) {
  put(ctx, ART.wall[(openTop ? 2 : 0) + variant], x, y);
}

export function drawCrackedWall(ctx, x, y) {
  put(ctx, ART.wallCracked, x, y);
}

export function drawDoorway(ctx, x, y, open) {
  put(ctx, ART.door[open ? 1 : 0], x, y);
}

// Night-sky backdrop with a different made-up constellation for each room.
export function makeBackdrop(width, height, seed) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const g = c.getContext("2d");
  let s = seed * 7919 + 17;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const cols = width / PX;
  const rows = height / PX;
  const bands = ["#141233", "#181640", "#1d1b4b", "#232056", "#2a265f"];
  const dot = (x, y, color, size = 1) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x) * PX, Math.round(y) * PX, size * PX, size * PX);
  };
  for (let y = 0; y < rows; y++) {
    const f = (y / rows) * (bands.length - 1);
    const i = Math.floor(f);
    const part = f - i;
    g.fillStyle = bands[i];
    g.fillRect(0, y * PX, width, PX);
    // Dither only near the seam between two bands.
    if (part > 0.75) {
      for (let x = y % 2; x < cols; x += part > 0.9 ? 2 : 4) dot(x, y, bands[i + 1]);
    }
  }
  for (let i = 0; i < 70; i++) dot(rnd() * cols, rnd() * rows, rnd() < 0.3 ? "#6f6cae" : "#46437f");

  const points = Array.from({ length: 6 }, (_, i) => ({
    x: cols * (0.16 + i * 0.135),
    y: rows * (0.2 + rnd() * 0.55),
  }));
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const n = Math.hypot(b.x - a.x, b.y - a.y);
    for (let t = 4; t < n - 3; t += 3) {
      dot(a.x + ((b.x - a.x) * t) / n, a.y + ((b.y - a.y) * t) / n, "#3d3a78");
    }
  }
  for (const p of points) {
    dot(p.x - 1, p.y, "#6f6cae", 1);
    dot(p.x + 1, p.y, "#6f6cae", 1);
    dot(p.x, p.y - 1, "#6f6cae", 1);
    dot(p.x, p.y + 1, "#6f6cae", 1);
    dot(p.x, p.y, "#c9c6f2", 1);
  }
  return c;
}
