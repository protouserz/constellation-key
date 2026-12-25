import { LEVELS, parseLevel } from "./levels.js?v=frost1";
import { AudioBus } from "./audio.js?v=frost1";
import { ACTIONS, canBind, defaultKeys, keyNames, layoutReady, rebind, validKeys } from "./controls.js?v=menu1";
import { roomTheme } from "./music.js?v=frost1";
import {
  drawClone,
  drawCrackedWall,
  drawCreature,
  drawDoorway,
  drawFireball,
  drawHero,
  drawIcon,
  drawPickup,
  drawStatue,
  drawStone,
  drawWall,
  drawWisp,
  makeBackdrop,
} from "./art.js?v=frost1";

const TILE = 32;
const HUD_TOP = 44;
const HUD_BOT = 28;
// Rooms can be up to twice the usual 16 x 12, and the screen grows to match.
let cols = 16;
let rows = 12;
let width = cols * TILE;
let height = HUD_TOP + rows * TILE + HUD_BOT;

const EMPTY = 0;
const STONE = 1;
const CEMENT = 2;

const GRAVITY = 0.32;
const MOVE = 1.55;
const JUMP = -5.55;
const MAX_FALL = 6.4;
const COYOTE = 7;
const MONEY_BAG = 2000;
const ENEMY_SCORE = 150;
// Enemies that walk on blocks, and so fall when a block is broken.
const WALKERS = new Set(["walker", "kiln", "beetle"]);
const BEETLE_WALK = 0.6;
const BEETLE_CHARGE = 2.4;
// The clone moves like the hero, a little slower, and takes three hits.
const CLONE_HITS = 3;
const CLONE_SPEED = 1.4;
const CLONE_FIRE = 2;
const CLONE_RELOAD = 240;
// Frames before it can dodge again. Bait one dodge, and the next attack can land.
const CLONE_WARY = 60;
const CLONE_DAZE = 80;
// The Eclipse King is a clone with more of everything. The door stays sealed until
// it falls. At half strength it calls a shadow and starts firing in pairs.
const BOSS_NAME = "ECLIPSE KING";
const BOSS_HITS = 6;
const BOSS_FURY = 3;
const BOSS_SPEED = 1.48;
const BOSS_FIRE = 3;
const BOSS_RELOAD = 170;
const BOSS_WARY = 48;
const BOSS_SCORE = 3000;
// How far it can fire, across and up. Its upward fire smashes one orange stone.
const BOSS_RANGE = 14;
const BOSS_REACH = 9;
// It calls these in turn, and stands still and can't dodge while it does.
const BOSS_MINIONS = ["beetle", "ghost", "flyer"];
const BOSS_MAX_MINIONS = 3;
const BOSS_CHANT = 55;
const BOSS_SUMMON = 840;
const BOSS_SUMMON_FURY = 600;
const ARRIVAL = 70;
// Statues fire on a steady beat, glowing first. Nothing can destroy them.
const STATUE_BEAT = 170;
const STATUE_GLOW = 40;
const STATUE_AIM = { "<": [-1, 0], ">": [1, 0], "^": [0, -1], v: [0, 1] };
const CLOAK_TIME = 600;
const COMET_POWER = 3;
const FREEZE_TIME = 600;
const MAX_FIRE = 5;

const audio = new AudioBus();
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const touch = document.getElementById("touch");

const keys = new Set();
const pressed = new Set();

const STATE = {
  TITLE: "title",
  PLAY: "play",
  PAUSE: "pause",
  DYING: "dying",
  CLEAR: "clear",
  OVER: "over",
  WIN: "win",
  SETTINGS: "settings",
  CONFIRM: "confirm",
  ROOMS: "rooms",
};

// The demo presses the standard keys, and leaves saved games and settings alone.
const DEMO = Boolean(globalThis.__demo);
const SAVE = "constellation-key-save";
const SETTINGS = "constellation-key-settings";
const RECORDS = "constellation-key-rooms";

function readStore(name) {
  if (DEMO) return null;
  try {
    return JSON.parse(localStorage.getItem(name));
  } catch {
    return null;
  }
}

function writeStore(name, value) {
  if (DEMO) return;
  try {
    if (value) localStorage.setItem(name, JSON.stringify(value));
    else localStorage.removeItem(name);
  } catch {
    // Storage is full or blocked: the game still plays, it just won't remember.
  }
}

let state = STATE.TITLE;
let roomIndex = 0;
let score = 0;
let highScore = Number(localStorage.getItem("constellation-key-high") || 0);
let lives = 3;
let fairies = 0;
let fire = 0;
let comets = 0;
let cloak = 0;
let freeze = 0;
let lastSeen = null;
let timeLeft = 0;
let timeAcc = 0;
let hasKey = false;
let tiles = [];
let cracks = [];
let hidden = [];
let items = [];
let enemies = [];
let shots = [];
let embers = [];
let statues = [];
let particles = [];
let popups = [];
let secretsFound = 0;
let secretsTotal = 0;
let foundHere = [];
let clearTime = "";
// Playing one room from the Rooms screen, which leaves the saved game alone.
let replay = false;
let fairy = null;
let door = { x: 14, y: 10 };
let player = null;
let hintTimer = 0;
let deathTimer = 0;
let clearTimer = 0;
let invuln = 0;
let shake = 0;
let stars = [];
let frame = 0;
let roomName = "";
let roomHint = "";

const settings = readStore(SETTINGS);
let bindings = validKeys(settings?.keys) ? settings.keys : defaultKeys();
audio.muted = Boolean(settings?.muted);
let save = readStore(SAVE);
if (!LEVELS[save?.room]) save = null;

// Where each room hides its secrets, as "column,row".
const SECRET_SPOTS = LEVELS.map((level) => [
  ...level.secrets.map(([x, y]) => `${x},${y}`),
  ...level.map.flatMap((line, y) => [...line].flatMap((ch, x) => ("hfblt".includes(ch) ? [`${x},${y}`] : []))),
]);
// How many rooms are cleared, with the best time and the secrets found in each.
const records = readRecords();
if (records.reached) writeStore(RECORDS, records);

function readRecords() {
  const stored = readStore(RECORDS);
  const rooms = LEVELS.map((_, i) => {
    const room = stored?.rooms?.[i];
    return Number.isFinite(room?.time) && Array.isArray(room.found) ? { time: room.time, found: room.found } : null;
  });
  // Saved games from before this screen existed still count as far as they got.
  const cleared = Number.isInteger(stored?.reached) ? stored.reached : 0;
  const reached = Math.max(cleared, save?.room ?? 0, rooms.findLastIndex(Boolean) + 1);
  return { reached: Math.min(reached, LEVELS.length), rooms };
}

const secretsIn = (i) => SECRET_SPOTS[i].filter((spot) => records.rooms[i]?.found.includes(spot)).length;

function recordClear() {
  const time = Math.round(((LEVELS[roomIndex].time - timeLeft) * 60 + timeAcc) / 6) / 10;
  const old = records.rooms[roomIndex];
  clearTime = `Time ${time.toFixed(1)}s`;
  if (old) clearTime += time < old.time ? ", a new best!" : `, best ${old.time.toFixed(1)}s`;
  records.rooms[roomIndex] = {
    time: Math.min(time, old?.time ?? time),
    found: [...new Set([...(old?.found ?? []), ...foundHere])],
  };
  records.reached = Math.max(records.reached, roomIndex + 1);
  writeStore(RECORDS, records);
}
// Menus: the highlighted row, the screen behind, and the control awaiting a key.
let cursor = save ? 1 : 0;
let menuFrom = STATE.TITLE;
let menuSince = 0;
let capturing = null;
let note = "";
// Phones have no use for the key list, until a real key is pressed.
let hasKeyboard = !window.matchMedia("(pointer: coarse)").matches;

function resizeScreen(newCols, newRows) {
  if (newCols === cols && newRows === rows) return;
  cols = newCols;
  rows = newRows;
  width = cols * TILE;
  height = HUD_TOP + rows * TILE + HUD_BOT;
  canvas.width = width;
  canvas.height = height;
  const frameBox = canvas.closest(".screen-wrap");
  frameBox.style.setProperty("--w", width);
  frameBox.style.setProperty("--h", height);
  frameBox.classList.toggle("big", cols > 16 || rows > 12);
  makeStars();
}

function makeStars() {
  stars = Array.from({ length: Math.round((cols * rows) / 4) }, () => ({
    x: Math.random() * width,
    y: Math.random() * (rows * TILE),
    s: Math.random() * 1.6 + 0.4,
    tw: Math.random() * Math.PI * 2,
  }));
}

function solidAt(tx, ty, ghost = false) {
  if (tx < 0 || ty < 0 || tx >= cols || ty >= rows) return true;
  const t = tiles[ty][tx];
  if (t === CEMENT) return true;
  if (t === STONE && !ghost) return true;
  return false;
}

function rectHits(x, y, w, h, ghost = false) {
  const x0 = Math.floor(x / TILE);
  const y0 = Math.floor(y / TILE);
  const x1 = Math.floor((x + w - 0.001) / TILE);
  const y1 = Math.floor((y + h - 0.001) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (solidAt(tx, ty, ghost)) return true;
    }
  }
  return false;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burst(x, y, color, n = 10, speed = 2.2) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = Math.random() * speed + 0.4;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 0.6,
      life: 18 + Math.random() * 16,
      color,
      size: 2 + Math.random() * 2,
    });
  }
}

function addScore(n) {
  score += n;
  if (score > highScore && !replay) {
    highScore = score;
    localStorage.setItem("constellation-key-high", String(highScore));
  }
}

function makeBody(tx, ty, speed) {
  return {
    x: tx * TILE + 7,
    y: (ty + 1) * TILE - 28,
    w: 18,
    h: 28,
    vx: 0,
    vy: 0,
    speed,
    facing: 1,
    grounded: false,
    ducking: false,
    coyote: 0,
    wandPose: 0,
    wandCool: 0,
    fireCool: 0,
    walk: 0,
  };
}

function loadRoom(index, keepInvuln = false) {
  const level = LEVELS[index];
  const grid = parseLevel(level);
  resizeScreen(grid[0].length, grid.length);
  roomIndex = index;
  roomName = level.name;
  roomHint = level.hint;
  hintTimer = 220;
  timeLeft = level.time;
  timeAcc = 0;
  hasKey = false;
  tiles = Array.from({ length: rows }, () => Array(cols).fill(EMPTY));
  cracks = Array.from({ length: rows }, () => Array(cols).fill(0));
  hidden = Array.from({ length: rows }, () => Array(cols).fill(null));
  items = [];
  enemies = [];
  shots = [];
  embers = [];
  statues = [];
  cloak = 0;
  freeze = 0;
  particles = [];
  popups = [];
  fairy = null;
  door = { x: 14, y: 10 };
  deathTimer = 0;
  clearTimer = 0;
  if (!keepInvuln) invuln = 50;

  let spawn = { x: 1, y: 10 };

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = grid[y][x];
      if (ch === "#") tiles[y][x] = CEMENT;
      else if (ch === "=") tiles[y][x] = STONE;
      else if (ch === "P") spawn = { x, y };
      else if (ch === "D") door = { x, y };
      else if (ch === "K") items.push(makeItem("key", x, y));
      else if (ch === "F") items.push(makeItem("fire", x, y));
      else if (ch === "J") items.push(makeItem("jewel", x, y));
      else if (ch === "B") items.push(makeItem("bell", x, y));
      else if (ch === "V") items.push(makeItem("potion", x, y));
      else if (ch === "M") items.push(makeItem("comet", x, y));
      else if (ch === "T") items.push(makeItem("clock", x, y));
      else if (STATUE_AIM[ch]) {
        tiles[y][x] = CEMENT;
        statues.push(makeStatue(x, y, STATUE_AIM[ch]));
      }
      else if (ch === "L") items.push(makeItem("life", x, y));
      else if (ch === "h") hidden[y][x] = "jewel";
      else if (ch === "f") hidden[y][x] = "fire";
      else if (ch === "b") hidden[y][x] = "bell";
      else if (ch === "l") hidden[y][x] = "life";
      else if (ch === "t") hidden[y][x] = "clock";
      else if (ch === "S") enemies.push(makeEnemy("spark", x, y));
      else if (ch === "W") enemies.push(makeEnemy("walker", x, y));
      else if (ch === "E") enemies.push(makeEnemy("kiln", x, y));
      else if (ch === "R") enemies.push(makeEnemy("beetle", x, y));
      else if (ch === "G") enemies.push(makeEnemy("ghost", x, y));
      else if (ch === "Y") enemies.push(makeEnemy("flyer", x, y));
      else if (ch === "N") enemies.push(makeEnemy("nest", x, y));
      else if (ch === "C") enemies.push(makeClone(x, y));
      else if (ch === "Q") enemies.push(makeBoss(x, y));
    }
  }

  for (const [x, y, kind = "moneybag"] of level.secrets) hidden[y][x] = kind;
  secretsFound = 0;
  foundHere = [];
  secretsTotal = hidden.flat().filter(Boolean).length;

  player = makeBody(spawn.x, spawn.y, MOVE);
}

function makeItem(type, tx, ty) {
  return {
    type,
    x: tx * TILE + 6,
    y: ty * TILE + 6,
    w: 20,
    h: 20,
    tx,
    ty,
    bob: Math.random() * Math.PI * 2,
  };
}

function makeEnemy(type, tx, ty) {
  const base = {
    type,
    x: tx * TILE + 4,
    y: ty * TILE + 4,
    w: 24,
    h: 24,
    vx: type === "spark" ? (Math.random() < 0.5 ? -1.35 : 1.35) : 0.7,
    vy: type === "spark" ? (Math.random() < 0.5 ? -1.35 : 1.35) : 0,
    dir: 1,
    t: Math.random() * 60,
    spawn: 90,
    alive: true,
  };
  if (WALKERS.has(type)) {
    base.h = type === "kiln" ? 28 : 22;
    base.y = (ty + 1) * TILE - base.h;
    base.vx = { walker: 0.65, kiln: 0.45, beetle: BEETLE_WALK }[type];
    base.windup = 0;
    base.rest = 40;
    base.charging = false;
  }
  if (type === "ghost") {
    base.w = 22;
    base.h = 22;
  }
  if (type === "nest") {
    base.w = 28;
    base.h = 28;
    base.x = tx * TILE + 2;
    base.y = ty * TILE + 2;
  }
  return base;
}

// The beat starts at a different point for each statue, so they don't fire as one.
function makeStatue(tx, ty, [dx, dy]) {
  return { tx, ty, dx, dy, t: (tx * 37 + ty * 53) % (STATUE_BEAT - STATUE_GLOW - 20) };
}

function makeClone(tx, ty) {
  const e = { ...makeBody(tx, ty, CLONE_SPEED), type: "clone", t: 0, alive: true, hits: CLONE_HITS, daze: 0, wary: 0, fire: CLONE_FIRE, reload: 0 };
  e.facing = -1;
  e.avoid = new Map();
  e.mind = cloneMind(e, 60);
  return e;
}

function makeBoss(tx, ty) {
  const e = Object.assign(makeClone(tx, ty), { boss: true, fury: false, speed: BOSS_SPEED, hits: BOSS_HITS, fire: BOSS_FIRE });
  Object.assign(e, { summon: 420, called: 0, chant: 0, avoid: new Map() });
  e.mind = kingMind(e, 60);
  return e;
}

const findBoss = () => enemies.find((e) => e.boss && e.alive);

function startGame() {
  replay = false;
  score = 0;
  lives = 3;
  fairies = 0;
  fire = 0;
  comets = 0;
  loadRoom(0);
  state = STATE.PLAY;
  saveGame();
}

// Saved at the start of every attempt at a room, so Continue picks up there.
function saveGame() {
  if (replay) return;
  save = { room: roomIndex, score, lives, fairies, fire, comets };
  writeStore(SAVE, save);
}

function continueGame() {
  replay = false;
  ({ score, lives, fairies, fire, comets } = save);
  loadRoom(save.room);
  state = STATE.PLAY;
}

// Out of lives: Continue retries the same room with three more, but no score.
function gameOver() {
  score = 0;
  lives = 3;
  saveGame();
  openMenu(STATE.OVER);
}

function winGame() {
  save = null;
  writeStore(SAVE, null);
  openMenu(STATE.WIN);
}

function toTitle() {
  replay = false;
  loadRoom(0);
  openMenu(STATE.TITLE, save ? 1 : 0);
}

// One room on its own, with as many tries as it takes and nothing carried in.
function playRoom(index) {
  replay = true;
  score = 0;
  lives = 3;
  fairies = 0;
  fire = 0;
  comets = 0;
  loadRoom(index);
  state = STATE.PLAY;
}

function toRooms() {
  const row = roomIndex;
  toTitle();
  openMenu(STATE.ROOMS, row);
}

function wandTarget(a) {
  const dir = a.facing;
  const px = a.x + a.w / 2;
  const col = Math.floor(px / TILE);
  if (!a.ducking) return { tx: col + dir, ty: Math.floor((a.y + a.h / 2) / TILE) };

  // Ducking aims down and forward, at floor level in front of the caster.
  const ty = Math.floor((a.y + a.h - 1) / TILE) + 1;
  // Leaning out over a ledge: fill the gap right beside it, not one further on.
  const overhang = !solidAt(col, ty) && solidAt(col - dir, ty);
  return { tx: overhang ? col : col + dir, ty };
}

// The caster never blocks a cell: useWand slides them clear of the new stone.
function cellOccupied(tx, ty, caster) {
  const box = { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE };
  if (items.some((it) => it.tx === tx && it.ty === ty)) return true;
  if (door.x === tx && door.y === ty) return true;
  if (fairy && overlap(fairy, box)) return true;
  if (caster !== player && overlap(player, box)) return true;
  if (enemies.some((e) => e !== caster && e.alive && overlap(e, box))) return true;
  return false;
}

function useWand(a) {
  if (a.wandCool > 0) return;
  a.wandCool = 12;
  a.wandPose = 10;
  audio.wand();
  if (!a.grounded) a.vy = Math.min(a.vy, 0.15);

  const { tx, ty } = wandTarget(a);
  if (tx < 0 || ty < 0 || tx >= cols || ty >= rows) return;
  const t = tiles[ty][tx];
  if (t === CEMENT) {
    if (a === player && hitSecretWall(tx, ty)) return;
    burst(tx * TILE + 16, ty * TILE + 16, "#8aa0c8", 6, 1.2);
    return;
  }
  if (t === STONE) {
    clearTile(tx, ty, a);
    burst(tx * TILE + 16, ty * TILE + 16, "#e08a3c", 14, 2.6);
    revealHidden(tx, ty);
    return;
  }
  if (t === EMPTY && !cellOccupied(tx, ty, a)) {
    // The caster's centre is in the neighbouring cell, so there is always room there.
    if (overlap(a, { x: tx * TILE, y: ty * TILE, w: TILE, h: TILE })) {
      if (a.facing > 0) a.x = tx * TILE - a.w - 0.01;
      else a.x = (tx + 1) * TILE + 0.01;
    }
    tiles[ty][tx] = STONE;
    cracks[ty][tx] = 0;
    burst(tx * TILE + 16, ty * TILE + 16, "#f0c14a", 12, 2.1);
  }
}

// Every broken block goes through here, so whatever stood on it falls. The king is
// only hurt when it was the hero's doing.
function clearTile(tx, ty, by = player) {
  tiles[ty][tx] = EMPTY;
  cracks[ty][tx] = 0;
  for (const e of enemies) {
    if (!e.alive || e.daze > 0 || (!WALKERS.has(e.type) && e.type !== "clone") || (e.boss && by !== player)) continue;
    const col = Math.floor((e.x + e.w / 2) / TILE);
    const footRow = Math.floor((e.y + e.h + 2) / TILE);
    if (col !== tx || footRow !== ty) continue;
    // Keep it inside the gap so it can't catch on the block next door.
    e.x = Math.max(tx * TILE + 1, Math.min((tx + 1) * TILE - e.w - 1, e.x));
    e.vy = Math.max(0, e.vy);
    e.falling = true;
  }
}

// Most enemies go down in one hit. The clone is dazed, and harmless, after each.
function hitEnemy(e, damage = 1) {
  if (!(e.hits > damage)) return defeatEnemy(e);
  const before = e.hits;
  e.hits -= damage;
  e.daze = CLONE_DAZE;
  shake = Math.max(shake, 4);
  audio.crack();
  burst(e.x + e.w / 2, e.y + e.h / 2, "#b79cff", 14, 2.6);
  popups.push({ x: e.x + e.w / 2, y: e.y - 8, text: `${e.hits} LEFT`, life: 50 });
  if (e.boss) woundBoss(e, before);
}

// Every second hit shakes a fire jar loose, so there is always a way to finish.
function woundBoss(e, before) {
  const tx = Math.floor((e.x + e.w / 2) / TILE);
  const ty = Math.floor((e.y + e.h / 2) / TILE);
  if (Math.ceil(e.hits / 2) < Math.ceil(before / 2)) items.push(makeItem("fire", tx, ty));
  if (e.fury || e.hits > BOSS_FURY) return;
  e.fury = true;
  shake = 12;
  audio.fury();
  announce("The king calls up a shadow!");
  // It takes shape slowly, and can't hurt or be hurt until it has.
  const shadow = makeClone(tx, ty);
  shadow.daze = CLONE_DAZE * 2;
  enemies.push(shadow);
}

function bossFalls(e) {
  shake = 16;
  audio.victory();
  embers = [];
  for (const o of enemies) {
    if (o === e || (o.type !== "clone" && !o.minion) || !o.alive) continue;
    o.alive = false;
    o.faded = true;
    burst(o.x + o.w / 2, o.y + o.h / 2, "#b79cff", 18, 2.6);
  }
  burst(e.x + 9, e.y + 14, "#ffd86b", 40, 4.5);
  announce(hasKey ? "The king falls. The door is open!" : "The king falls. Take the key to the door!");
}

// Shows a message where the room's hint goes.
function announce(text) {
  roomHint = text;
  hintTimer = 180;
}

function defeatEnemy(e) {
  const points = e.boss ? BOSS_SCORE : e.type === "clone" ? ENEMY_SCORE * CLONE_HITS : ENEMY_SCORE;
  e.alive = false;
  addScore(points);
  audio.kill();
  burst(e.x + 12, e.y + 12, "#ffb347", 14, 2.6);
  popups.push({ x: e.x + e.w / 2, y: e.y, text: `+${points}`, life: 45 });
  if (e.boss) bossFalls(e);
}

// Walls never break, except a brick with something hidden behind it.
// The first hit cracks it and the second opens it.
function hitSecretWall(tx, ty) {
  if (tiles[ty][tx] !== CEMENT || !hidden[ty][tx]) return false;
  cracks[ty][tx] += 1;
  audio.crack();
  shake = Math.max(shake, 3);
  burst(tx * TILE + 16, ty * TILE + 16, "#9aa6d0", 12, 2);
  if (cracks[ty][tx] >= 2) {
    clearTile(tx, ty);
    revealHidden(tx, ty);
  }
  return true;
}

function revealHidden(tx, ty) {
  const kind = hidden[ty][tx];
  if (!kind) return;
  hidden[ty][tx] = null;
  items.push(makeItem(kind, tx, ty));
  secretsFound += 1;
  foundHere.push(`${tx},${ty}`);
  audio.secret();
  burst(tx * TILE + 16, ty * TILE + 16, "#9be7ff", 10, 1.8);
}

function headbutt(a) {
  const top = a.y;
  const x0 = Math.floor((a.x + 3) / TILE);
  const x1 = Math.floor((a.x + a.w - 3) / TILE);
  const ty = Math.floor((top - 0.1) / TILE);
  for (let tx = x0; tx <= x1; tx++) {
    if (ty < 0 || tx < 0 || tx >= cols) continue;
    if (a === player && hitSecretWall(tx, ty)) {
      a.vy = 1.6;
      break;
    }
    if (tiles[ty][tx] !== STONE) continue;
    cracks[ty][tx] += 1;
    audio.crack();
    burst(tx * TILE + 16, ty * TILE + 28, "#d9a066", 8, 1.6);
    if (cracks[ty][tx] >= 2) {
      clearTile(tx, ty, a);
      revealHidden(tx, ty);
      burst(tx * TILE + 16, ty * TILE + 16, "#e08a3c", 14, 2.4);
    }
    a.vy = 1.6;
    shake = Math.max(shake, 3);
    break;
  }
}

function shootFire() {
  if (player.fireCool > 0 || fire + comets <= 0) return;
  // A comet goes first when there is one.
  const comet = comets > 0;
  if (comet) comets -= 1;
  else fire -= 1;
  player.fireCool = 18;
  audio.fire();
  shots.push({
    x: player.facing > 0 ? player.x + player.w : player.x - 10,
    y: player.y + (player.ducking ? 6 : 8),
    w: 12,
    h: 12,
    vx: player.facing * 4.1,
    life: 70,
    comet,
    power: comet ? COMET_POWER : 1,
  });
}

function killPlayer() {
  if (invuln > 0 || state !== STATE.PLAY) return;
  state = STATE.DYING;
  deathTimer = 70;
  shake = 10;
  audio.death();
  burst(player.x + 9, player.y + 14, "#f0c14a", 22, 3.2);
}

function collectItem(it) {
  if (it.type === "key") {
    hasKey = true;
    addScore(1000);
    audio.key();
    if (findBoss()) announce("The door stays sealed while the king stands.");
  } else if (it.type === "fire") {
    fire = Math.min(MAX_FIRE - comets, fire + 1);
    addScore(100);
    audio.collect();
  } else if (it.type === "comet") {
    comets = Math.min(MAX_FIRE, comets + 1);
    fire = Math.min(MAX_FIRE - comets, fire);
    addScore(500);
    audio.treasure();
    popups.push({ x: it.x + it.w / 2, y: it.y, text: "COMET", life: 60 });
  } else if (it.type === "potion") {
    cloak = CLOAK_TIME;
    lastSeen = { x: player.x, y: player.y, w: player.w, h: player.h };
    addScore(500);
    audio.cloak();
    popups.push({ x: it.x + it.w / 2, y: it.y, text: "INVISIBLE", life: 60 });
  } else if (it.type === "clock") {
    freeze = FREEZE_TIME;
    addScore(500);
    audio.freeze();
    popups.push({ x: it.x + it.w / 2, y: it.y, text: "FROZEN", life: 60 });
  } else if (it.type === "jewel") {
    addScore(400);
    audio.collect();
  } else if (it.type === "moneybag") {
    addScore(MONEY_BAG);
    audio.treasure();
    popups.push({ x: it.x + it.w / 2, y: it.y, text: `+${MONEY_BAG}`, life: 60 });
  } else if (it.type === "bell") {
    addScore(300);
    audio.fairy();
    fairy = {
      x: door.x * TILE + 6,
      y: door.y * TILE + 4,
      w: 18,
      h: 18,
      t: 0,
    };
  } else if (it.type === "life") {
    lives += 1;
    audio.collect();
  }
  burst(it.x + 10, it.y + 10, "#fff4c2", 10, 2);
}

// Moves the hero, or the clone, from the same set of button presses.
function moveBody(a, input) {
  const { left, right, down } = input;

  if (down && a.grounded && !a.ducking) {
    a.y += 12;
    a.h = 16;
    a.ducking = true;
  } else if (a.ducking && !down) {
    const standY = a.y + a.h - 28;
    if (!rectHits(a.x, standY, a.w, 28)) {
      a.y = standY;
      a.h = 28;
      a.ducking = false;
    }
  }

  if (a.ducking) {
    a.vx = left ? -0.7 : right ? 0.7 : 0;
  } else {
    a.vx = left ? -a.speed : right ? a.speed : 0;
  }
  if (left) a.facing = -1;
  if (right) a.facing = 1;

  if (a.grounded) a.coyote = COYOTE;
  else a.coyote = Math.max(0, a.coyote - 1);

  if (input.jump && a.coyote > 0 && !down) {
    a.vy = JUMP;
    a.grounded = false;
    a.coyote = 0;
    audio.jump();
  }

  if (input.wand) useWand(a);
  if (input.fire) (a === player ? shootFire : cloneFire)(a);

  a.vy = Math.min(MAX_FALL, a.vy + GRAVITY);

  a.x += a.vx;
  if (rectHits(a.x, a.y, a.w, a.h)) {
    if (a.vx > 0) a.x = Math.floor((a.x + a.w) / TILE) * TILE - a.w - 0.01;
    else if (a.vx < 0) a.x = Math.floor(a.x / TILE) * TILE + TILE + 0.01;
    a.vx = 0;
  }

  const prevVy = a.vy;
  a.y += a.vy;
  a.grounded = false;
  if (rectHits(a.x, a.y, a.w, a.h)) {
    if (prevVy > 0) {
      a.y = Math.floor((a.y + a.h) / TILE) * TILE - a.h - 0.01;
      a.grounded = true;
      a.vy = 0;
    } else if (prevVy < 0) {
      a.y = Math.floor(a.y / TILE) * TILE + TILE + 0.01;
      headbutt(a);
      if (a.vy < 0) a.vy = 0;
    } else {
      a.vy = 0;
    }
  }

  a.x = Math.max(0, Math.min(width - a.w, a.x));

  if (Math.abs(a.vx) > 0.1 && a.grounded) a.walk += 0.25;
  if (a.wandPose > 0) a.wandPose--;
  if (a.wandCool > 0) a.wandCool--;
  if (a.fireCool > 0) a.fireCool--;
}

function updatePlayer() {
  // The on-screen buttons add the action itself, whatever its key is.
  const on = (set, action) => set.has(action) || bindings[action].some((c) => set.has(c));
  moveBody(player, {
    left: on(keys, "left"),
    right: on(keys, "right"),
    down: on(keys, "duck"),
    jump: on(pressed, "jump"),
    wand: on(pressed, "wand"),
    fire: on(pressed, "fire"),
  });
  if (player.y > rows * TILE + 20) killPlayer();
  if (invuln > 0) invuln--;
  if (cloak > 0) cloak--;
  if (freeze > 0) freeze--;

  for (const it of items) {
    it.bob += 0.12;
    if (overlap(player, it)) {
      collectItem(it);
      it.taken = true;
    }
  }
  items = items.filter((it) => !it.taken);

  if (fairy) {
    fairy.t += 1;
    const tx = player.x + player.w / 2;
    const ty = player.y + player.h / 2;
    fairy.x += Math.sign(tx - (fairy.x + 9)) * 0.85;
    fairy.y += Math.sign(ty - (fairy.y + 9)) * 0.7 + Math.sin(fairy.t / 8) * 0.4;
    if (overlap(player, fairy)) {
      fairies += 1;
      addScore(500);
      audio.fairy();
      burst(fairy.x + 9, fairy.y + 9, "#ffd6f5", 12, 2);
      fairy = null;
      if (fairies > 0 && fairies % 10 === 0) lives += 1;
    }
  }

  const doorBox = { x: door.x * TILE + 2, y: door.y * TILE, w: 28, h: 32 };
  if (hasKey && overlap(player, doorBox)) {
    if (findBoss()) return announce("The door stays sealed while the king stands.");
    state = STATE.CLEAR;
    clearTimer = 110;
    recordClear();
    addScore(timeLeft * 10);
  }
}

function moveWalker(e) {
  e.vy = Math.min(MAX_FALL, e.vy + GRAVITY);
  if (e.falling) {
    // Its block was broken: drop straight down and break on landing.
    e.y += e.vy;
    if (rectHits(e.x, e.y, e.w, e.h)) {
      e.y = Math.floor((e.y + e.h) / TILE) * TILE - e.h - 0.01;
      defeatEnemy(e);
    }
    return;
  }
  e.x += e.vx;
  if (rectHits(e.x, e.y, e.w, e.h)) {
    e.x -= e.vx;
    e.vx *= -1;
  }
  e.y += e.vy;
  if (rectHits(e.x, e.y, e.w, e.h)) {
    if (e.vy > 0) {
      e.y = Math.floor((e.y + e.h) / TILE) * TILE - e.h - 0.01;
      e.vy = 0;
      const aheadX = e.vx > 0 ? e.x + e.w + 2 : e.x - 2;
      const footY = e.y + e.h + 2;
      if (!solidAt(Math.floor(aheadX / TILE), Math.floor(footY / TILE))) e.vx *= -1;
    } else {
      e.y -= e.vy;
      e.vy = 0;
    }
  }
}

// Where enemies think the hero is. A cloaked hero leaves them only the last place
// they saw.
const quarry = () => (cloak > 0 ? lastSeen : player);

// True when the hero is ahead of this enemy on its own row with nothing between.
function canSee(e) {
  if (cloak > 0) return false;
  const row = Math.floor((e.y + e.h / 2) / TILE);
  if (Math.floor((player.y + player.h / 2) / TILE) !== row) return false;
  const from = e.x + e.w / 2;
  const to = player.x + player.w / 2;
  if ((to - from) * e.vx <= 0) return false;
  const a = Math.floor(Math.min(from, to) / TILE);
  const b = Math.floor(Math.max(from, to) / TILE);
  for (let tx = a; tx <= b; tx++) if (solidAt(tx, row)) return false;
  return true;
}

function noticeHero(e, windup) {
  e.windup = windup;
  audio.alert();
  popups.push({ x: e.x + e.w / 2, y: e.y - 2, text: "!", life: windup });
}

// Stops when it sees the hero, glows, then spits an ember.
function moveKiln(e) {
  if (e.falling) return moveWalker(e);
  if (e.windup > 0) {
    e.windup -= 1;
    if (e.windup === 0) {
      const dir = Math.sign(e.vx);
      const row = Math.floor((e.y + e.h / 2) / TILE);
      // Head height: it hits a standing hero and passes over a ducking one.
      embers.push({
        ember: true,
        x: dir > 0 ? e.x + e.w : e.x - 12,
        y: row * TILE + 5,
        w: 12,
        h: 8,
        vx: dir * 2.6,
        life: 240,
      });
      e.rest = 110;
      audio.ember();
    }
    return;
  }
  moveWalker(e);
  if (e.rest > 0) e.rest -= 1;
  else if (canSee(e)) noticeHero(e, 32);
}

// Paws the ground when it sees the hero, then charges until something stops it.
function moveBeetle(e) {
  if (e.falling) return moveWalker(e);
  if (e.windup > 0) {
    e.windup -= 1;
    if (e.windup === 0) {
      e.charging = true;
      e.vx = Math.sign(e.vx) * BEETLE_CHARGE;
      audio.charge();
    }
    return;
  }
  if (!e.charging && e.rest > 0) {
    e.rest -= 1;
    if (e.dazed) return;
  }
  e.dazed = false;
  const before = Math.sign(e.vx);
  moveWalker(e);
  if (e.charging) {
    // Hit a wall or reached an edge: turn round and catch its breath.
    if (Math.sign(e.vx) !== before) {
      e.charging = false;
      e.dazed = true;
      e.rest = 50;
      e.vx = -before * BEETLE_WALK;
      burst(e.x + (before > 0 ? e.w : 0), e.y + e.h - 4, "#c9c6f2", 6, 1.4);
    }
  } else if (e.rest <= 0 && canSee(e)) noticeHero(e, 26);
}

function moveSpark(e) {
  const nx = e.x + e.vx;
  const ny = e.y + e.vy;
  if (rectHits(nx, e.y, e.w, e.h)) e.vx *= -1;
  else e.x = nx;
  if (rectHits(e.x, ny, e.w, e.h)) e.vy *= -1;
  else e.y = ny;
}

function moveFlyer(e) {
  e.t += 1;
  e.x += e.vx;
  if (rectHits(e.x, e.y, e.w, e.h)) {
    e.x -= e.vx;
    e.vx *= -1;
  }
  e.y += Math.sin(e.t / 12) * 0.7;
  if (rectHits(e.x, e.y, e.w, e.h)) e.y -= Math.sin(e.t / 12) * 0.7;
}

function moveGhost(e) {
  const target = quarry();
  const tx = target.x + target.w / 2;
  const ty = target.y + target.h / 2;
  const dx = Math.sign(tx - (e.x + e.w / 2)) * 0.48;
  const dy = Math.sign(ty - (e.y + e.h / 2)) * 0.38;
  if (!rectHits(e.x + dx, e.y, e.w, e.h, true)) e.x += dx;
  if (!rectHits(e.x, e.y + dy, e.w, e.h, true)) e.y += dy;
}

// Head height, like a kiln's ember: it passes over a ducking hero. The angry king
// follows with a low one, which has to be jumped or blocked.
function cloneFire(e) {
  if (e.fire <= 0) return;
  e.fire -= 1;
  e.fireCool = 36;
  audio.ember();
  if (e.aimUp) {
    embers.push({ ember: true, smash: e, x: e.x + e.w / 2 - 4, y: e.y - 8, w: 8, h: 12, vx: 0, vy: -3.6, life: 200 });
    return;
  }
  embers.push({
    ember: true,
    x: e.facing > 0 ? e.x + e.w : e.x - 12,
    y: e.y + (e.low ? 19 : 1),
    w: 12,
    h: 8,
    vx: e.facing * 3.3,
    life: 200,
  });
}

// The king's upward fire breaks the first orange stone it meets.
function smashStone(s) {
  const tx = Math.floor((s.x + s.w / 2) / TILE);
  const ty = Math.floor(s.y / TILE);
  if (tiles[ty]?.[tx] !== STONE) return;
  clearTile(tx, ty, s.smash);
  revealHidden(tx, ty);
  audio.crack();
  burst(tx * TILE + 16, ty * TILE + 16, "#e08a3c", 14, 2.6);
}

function moveClone(e) {
  if (e.fire < (e.boss ? BOSS_FIRE : CLONE_FIRE) && ++e.reload >= (e.boss ? BOSS_RELOAD : CLONE_RELOAD)) {
    e.reload = 0;
    e.fire += 1;
  }
  if (e.wary > 0) e.wary -= 1;
  if (e.boss && e.summon > 0) e.summon -= 1;
  const think = e.boss ? kingMind : cloneMind;
  if (e.falling) {
    e.vy = Math.min(MAX_FALL, e.vy + GRAVITY);
    e.y += e.vy;
    if (rectHits(e.x, e.y, e.w, e.h)) {
      e.y = Math.floor((e.y + e.h) / TILE) * TILE - e.h - 0.01;
      e.vy = 0;
      e.falling = false;
      hitEnemy(e);
    }
  } else if (e.daze > 0) {
    e.daze -= 1;
    moveBody(e, {});
    e.chant = 0;
    if (e.daze === 0) e.mind = think(e);
  } else {
    const dodge = e.wary <= 0 && e.grounded && !e.chant && cloneDodge(e);
    if (dodge) {
      e.mind = dodge;
      e.wary = e.boss ? BOSS_WARY : CLONE_WARY;
    } else if (!e.grounded) e.mind = cloneMidairBlock(e) || e.mind;
    let step = e.mind.next();
    if (step.done) {
      e.mind = think(e);
      step = e.mind.next();
    }
    moveBody(e, step.value);
  }
}

// What the clone can see and do, shared by its hunting and its dodging.
function cloneMoves(e) {
  const centre = (b) => b.x + b.w / 2;
  const colOf = (b) => Math.floor(centre(b) / TILE);
  const rowOf = (b) => Math.floor((b.y + b.h - 1) / TILE);
  const at = (x, y) => (solidAt(x, y) ? (tiles[y]?.[x] ?? CEMENT) : EMPTY);
  const press = (dir) => (dir > 0 ? { right: true } : { left: true });

  function* hold(input, frames) {
    for (let i = 0; i < frames; i++) yield input;
  }
  function* land() {
    yield {};
    for (let i = 0; i < 90 && !e.grounded; i++) yield {};
  }
  function* face(dir) {
    if (e.facing !== dir) yield press(dir);
  }
  function* walkTo(col) {
    const x = col * TILE + TILE / 2;
    for (let i = 0; i < 50 && Math.abs(centre(e) - x) > 1.5; i++) yield press(x - centre(e));
    yield* land();
  }
  function* cast(dir, down = false) {
    yield* face(dir);
    yield* hold({ down }, 8);
    yield { down, wand: true };
    yield* hold({ down }, 12);
    if (down) yield* hold({}, 2);
  }
  function* jumpCast(dir) {
    yield* face(dir);
    yield { jump: true };
    yield* hold({}, 6);
    yield { wand: true };
    yield* land();
  }
  return { centre, colOf, rowOf, at, press, hold, land, face, walkTo, cast, jumpCast };
}

// Looks for a fireball coming at the clone, or an attempt to drop it, and returns
// the moves that avoid it. Returns null when there is nothing to dodge.
function cloneDodge(e) {
  const { centre, colOf, rowOf, at, press, hold, face, walkTo } = cloneMoves(e);
  const col = colOf(e);
  const row = rowOf(e);

  function* jump(dir = 0, target = null) {
    yield { jump: true, ...(dir && press(dir)) };
    for (let i = 0; i < 60 && !e.grounded; i++) {
      const there = target !== null && (target * TILE + TILE / 2 - centre(e)) * dir < 2;
      yield dir && !there ? press(dir) : {};
    }
  }
  function* block(dir) {
    yield* face(dir);
    yield { wand: true };
    yield* hold({}, 16);
  }
  const headroom = at(col, row - 1) === EMPTY;
  for (const s of shots) {
    const away = Math.abs(centre(e) - (s.x + s.w / 2));
    const level = s.y < e.y + e.h && s.y + s.h > e.y;
    // It needs a moment to notice, so a shot from close up still hits.
    if (!level || (centre(e) - s.x) * s.vx <= 0 || s.life > 65) continue;
    const dir = -Math.sign(s.vx);
    if (headroom && away < 44) return jump();
    if (!headroom && away > 28 && away < 130 && e.wandCool <= 0 && at(col + dir, row) === EMPTY) return block(dir);
  }

  if (at(col, row + 1) !== STONE) return null;
  const gap = centre(quarry()) - centre(e);
  const seen = cloak <= 0;
  const ducking = seen && player.ducking && rowOf(player) === row && Math.abs(gap) < 60 && gap * player.facing < 0;
  if (ducking && headroom) return jump(-Math.sign(gap));
  const below = seen && rowOf(player) === row + 2 && colOf(player) === col;
  if (below || cracks[row + 1][col] > 0) {
    const first = -Math.sign(gap) || e.facing;
    const safe = (dir) => at(col + dir, row) === EMPTY && at(col + dir, row + 1) !== EMPTY && !cracks[row + 1][col + dir];
    const dir = [first, -first].find(safe);
    if (dir) return headroom && at(col + dir, row - 1) === EMPTY ? jump(dir, col + dir) : walkTo(col + dir);
  }
  return null;
}

// A second fireball can catch it as it lands, so half the time it raises a block.
function cloneMidairBlock(e) {
  const { centre, colOf, at, hold, land, face } = cloneMoves(e);
  const row = Math.floor((e.y + e.h / 2) / TILE);
  const shot = shots.find(
    (s) => !s.judged && s.life <= 65 && Math.floor((s.y + s.h / 2) / TILE) === row && (centre(e) - s.x) * s.vx > 0 && Math.abs(centre(e) - s.x) < 90,
  );
  if (!shot || e.vy < 0 || e.wandCool > 0) return null;
  shot.judged = true;
  const dir = -Math.sign(shot.vx);
  if (Math.random() < 0.5 || at(colOf(e) + dir, row) !== EMPTY) return null;
  return (function* () {
    yield* face(dir);
    yield { wand: true };
    yield* land();
    yield* hold({}, 6);
  })();
}

// Clones hunt the way the king does: they plan a route, break or build whatever is
// in the way, and only leave a ledge on purpose. They still shoot along a clear row.
function* cloneMind(e, rest = 0) {
  const { centre, colOf, rowOf, at, press, hold, land, face, walkTo, cast, jumpCast } = cloneMoves(e);

  function* take({ kind, dir, x, id }) {
    const row = rowOf(e);
    const col = colOf(e);
    const failed = () => e.avoid.set(id, e.t + 240);
    if (kind === "climb") {
      if (at(col, row - 1) === STONE) {
        yield { jump: true };
        yield* land();
        return;
      }
      if (at(x, row) === EMPTY) {
        yield* cast(dir);
        if (at(x, row) === EMPTY) return failed();
      }
      if (at(x, row - 1) === STONE) {
        yield* jumpCast(dir);
        if (at(x, row - 1) === STONE) failed();
        return;
      }
      yield { jump: true, ...press(dir) };
      yield* walkTo(x);
      if (rowOf(e) !== row - 1) failed();
      return;
    }
    if (at(x, row) === STONE) {
      yield* cast(dir);
      if (at(x, row) === STONE) failed();
      return;
    }
    const cracked = kind === "walk" && cracks[row + 1][x] > 0;
    if (kind === "bridge" || kind === "dig" || cracked) {
      yield* cast(dir, true);
      if (cracked) yield* cast(dir, true);
      if ((at(x, row + 1) === EMPTY) !== (kind === "dig")) return failed();
    }
    if (kind === "drop") {
      yield* hold({ down: true }, 12);
      yield* hold({}, 2);
    }
    yield* walkTo(x);
    if (colOf(e) !== x) failed();
  }

  let hunch = null;
  yield* hold({}, rest);
  for (;;) {
    yield* land();
    const row = rowOf(e);
    let col = colOf(e);
    if (at(col, row + 1) === EMPTY) {
      const back = [col - 1, col + 1].find((x) => at(x, row + 1) !== EMPTY && at(x, row) === EMPTY && Math.abs(x * TILE + TILE / 2 - centre(e)) < TILE);
      if (back !== undefined) yield* walkTo(back);
      col = colOf(e);
    }
    const target = quarry();
    const goal = { x: colOf(target), y: rowOf(target) };
    if (!target.grounded) while (goal.y < rows - 1 && at(goal.x, goal.y + 1) === EMPTY) goal.y++;
    const gap = colOf(target) - col;
    const rise = row - rowOf(target);
    const seen = cloak <= 0;
    if (seen) hunch = null;

    if (seen && e.fire > 0 && e.fireCool <= 0 && rise === 0 && Math.abs(gap) >= 2 && Math.abs(gap) <= 12) {
      let clear = true;
      for (let x = col + Math.sign(gap); clear && x !== col + gap; x += Math.sign(gap)) clear = at(x, row) === EMPTY;
      if (clear) {
        yield* face(Math.sign(gap));
        audio.alert();
        popups.push({ x: centre(e), y: e.y - 12, text: "!", life: 20 });
        yield* hold({}, 20);
        e.low = false;
        yield { fire: true };
        yield* hold({}, 12);
        continue;
      }
    }
    let step = kingStep(e, hunch ?? goal);
    if (!seen && !step) {
      const near = (n) => n + Math.floor(Math.random() * 13) - 6;
      hunch = { x: Math.max(1, Math.min(cols - 2, near(goal.x))), y: Math.max(1, Math.min(rows - 2, near(goal.y))) };
      yield* hold({}, 25);
      step = kingStep(e, hunch);
    }
    if (step) yield* take(step);
    else {
      const near = Math.sign(centre(target) - centre(e));
      yield near && Math.abs(centre(target) - centre(e)) > 4 && at(col + near, row) === EMPTY && at(col + near, row + 1) !== EMPTY ? press(near) : {};
    }
  }
}

// Finds the king's cheapest way to a cell, and returns the first step of it. Every
// step ends standing on something: along a row, up a block it may have to build, or
// down a gap. Long drops cost a lot, so it only jumps down when there is no ladder of
// blocks to be had. Returns null when it is already there.
function kingStep(e, goal) {
  const { at } = cloneMoves(e);
  const taken = (x, y) => (door.x === x && door.y === y) || items.some((it) => it.tx === x && it.ty === y) || enemies.some((o) => o.type === "nest" && Math.floor(o.x / TILE) === x && Math.floor(o.y / TILE) === y);
  const hero = cloneMoves(player);
  const heroCol = hero.colOf(player);
  const heroRow = hero.rowOf(player);
  const start = { x: hero.colOf(e), y: hero.rowOf(e), cost: 0, step: null };
  const best = new Map([[start.y * cols + start.x, start]]);
  const queue = [[start]];
  let nearest = start;
  const away = (n) => Math.abs(n.x - goal.x) + Math.abs(n.y - goal.y);

  for (let cost = 0; cost < queue.length; cost++) {
    for (const from of queue[cost] ?? []) {
      if (from.cost < cost || best.get(from.y * cols + from.x) !== from) continue;
      if (away(from) < away(nearest)) nearest = from;
      if (away(from) === 0) return from.step;
      const { x: c, y: r } = from;
      const add = (x, y, price, kind, dir) => {
        const id = y * cols + x;
        // Standing right over the hero is asking to be dropped.
        const risk = cloak <= 0 && x === heroCol && y === heroRow - 2 && at(x, y + 1) === STONE ? 6 : 0;
        const total = cost + price + risk + ((e.avoid.get(id) ?? 0) > e.t ? 25 : 0);
        if ((best.get(id)?.cost ?? Infinity) <= total) return;
        const node = { x, y, cost: total, step: from.step ?? { kind, dir, x, y, id } };
        best.set(id, node);
        (queue[total] ??= []).push(node);
      };
      for (const dir of [1, -1]) {
        const x = c + dir;
        const side = at(x, r);
        const under = at(x, r + 1);
        const above = at(x, r - 1);
        const roof = at(c, r - 1);
        const open = side === STONE ? 4 : 0;
        if (side !== CEMENT) {
          if (under !== EMPTY) add(x, r, 2 + open + (cracks[r + 1]?.[x] > 0 ? 3 : 0), "walk", dir);
          else if (!taken(x, r + 1)) add(x, r, 6 + open, "bridge", dir);
          if (under !== CEMENT) {
            let land = r + 1;
            while (at(x, land + 1) === EMPTY) land++;
            const fall = land - r;
            add(x, land, 3 + open + fall * 2 + (fall - 1) * 9 + (under === STONE ? 4 : 0), under === STONE ? "dig" : "drop", dir);
          }
        }
        if (roof !== CEMENT && above !== CEMENT && (side !== EMPTY || !taken(x, r))) {
          add(x, r - 1, 4 + (side === EMPTY ? 4 : 0) + (roof === STONE ? 7 : 0) + (above === STONE ? 6 : 0), "climb", dir);
        }
      }
    }
  }
  // Walled off: get as close as it can.
  return nearest.step;
}

// How the king thinks: shoot when there is a line to the hero, call for help when it
// is due, and otherwise take the next step of the way there.
function* kingMind(e, rest = 0) {
  const { centre, colOf, rowOf, at, press, hold, land, face, walkTo, cast, jumpCast } = cloneMoves(e);

  function* shoot(up) {
    const pair = e.fury && e.fire >= 2;
    audio.alert();
    popups.push({ x: centre(e), y: e.y - 12, text: pair ? "!!" : "!", life: 20 });
    if (up) e.wandPose = 34;
    yield* hold({}, up ? 34 : 20);
    e.aimUp = up;
    e.low = false;
    yield { fire: true };
    if (pair) {
      yield* hold({}, up ? 18 : 26);
      e.low = true;
      yield { fire: true };
    }
    e.aimUp = false;
    yield* hold({}, 12);
  }

  function* summon() {
    e.chant = 1;
    audio.charge();
    popups.push({ x: centre(e), y: e.y - 12, text: "RISE!", life: BOSS_CHANT });
    for (; e.chant < BOSS_CHANT; e.chant++) {
      e.wandPose = 2;
      if (e.chant % 6 === 0) burst(centre(e), e.y, "#b79cff", 4, 2);
      yield {};
    }
    e.chant = 0;
    callMinions(e);
    yield* hold({}, 20);
  }

  // Takes one step, or makes room for it. The next look at the room picks up from there.
  function* take({ kind, dir, x, id }) {
    const row = rowOf(e);
    const col = colOf(e);
    const failed = () => e.avoid.set(id, e.t + 240);
    if (kind === "climb") {
      if (at(col, row - 1) === STONE) {
        yield { jump: true };
        yield* land();
        return;
      }
      if (at(x, row) === EMPTY) {
        yield* cast(dir);
        if (at(x, row) === EMPTY) return failed();
      }
      if (at(x, row - 1) === STONE) {
        yield* jumpCast(dir);
        if (at(x, row - 1) === STONE) failed();
        return;
      }
      yield { jump: true, ...press(dir) };
      yield* walkTo(x);
      if (rowOf(e) !== row - 1) failed();
      return;
    }
    if (at(x, row) === STONE) {
      yield* cast(dir);
      if (at(x, row) === STONE) failed();
      return;
    }
    const cracked = kind === "walk" && cracks[row + 1][x] > 0;
    if (kind === "bridge" || kind === "dig" || cracked) {
      yield* cast(dir, true);
      if (cracked) yield* cast(dir, true);
      if ((at(x, row + 1) === EMPTY) !== (kind === "dig")) return failed();
    }
    if (kind === "drop") {
      // Crouch at the edge first, so the jump down is plain to see.
      yield* hold({ down: true }, 12);
      yield* hold({}, 2);
    }
    yield* walkTo(x);
    if (colOf(e) !== x) failed();
  }

  let hunch = null;
  yield* hold({}, rest);
  for (;;) {
    yield* land();
    const row = rowOf(e);
    let col = colOf(e);
    if (at(col, row + 1) === EMPTY) {
      // Leaning over an edge: step back onto the block it is standing on.
      const back = [col - 1, col + 1].find((x) => at(x, row + 1) !== EMPTY && at(x, row) === EMPTY && Math.abs(x * TILE + TILE / 2 - centre(e)) < TILE);
      if (back !== undefined) yield* walkTo(back);
      col = colOf(e);
    }
    const target = quarry();
    const goal = { x: colOf(target), y: rowOf(target) };
    if (!target.grounded) while (goal.y < rows - 1 && at(goal.x, goal.y + 1) === EMPTY) goal.y++;
    const gap = colOf(target) - col;
    const rise = row - rowOf(target);
    const seen = cloak <= 0;
    if (seen) hunch = null;

    if (e.summon <= 0 && enemies.filter((o) => o.minion && o.alive).length < BOSS_MAX_MINIONS) {
      yield* summon();
      continue;
    }
    if (seen && e.fire > 0 && e.fireCool <= 0) {
      let clear = rise === 0 && Math.abs(gap) >= 2 && Math.abs(gap) <= BOSS_RANGE;
      for (let x = col + Math.sign(gap); clear && x !== col + gap; x += Math.sign(gap)) clear = at(x, row) === EMPTY;
      if (clear) {
        yield* face(Math.sign(gap));
        yield* shoot(false);
        continue;
      }
      // Up through the hero's own floor, but no more than that one stone.
      let stones = 0;
      for (let y = row - 1; y > row - rise; y--) stones += at(col, y) === CEMENT ? 9 : at(col, y) === STONE ? 1 : 0;
      if (gap === 0 && rise >= 2 && rise <= BOSS_REACH && stones <= 1) {
        yield* shoot(true);
        continue;
      }
    }
    let step = kingStep(e, hunch ?? goal);
    if (!seen && !step) {
      // The hero is invisible, and not where it last saw them: look around nearby.
      const near = (n) => n + Math.floor(Math.random() * 13) - 6;
      hunch = { x: Math.max(1, Math.min(cols - 2, near(goal.x))), y: Math.max(1, Math.min(rows - 2, near(goal.y))) };
      yield* hold({}, 25);
      step = kingStep(e, hunch);
    }
    if (step) yield* take(step);
    else {
      const near = Math.sign(centre(target) - centre(e));
      yield near && Math.abs(centre(target) - centre(e)) > 4 && at(col + near, row) === EMPTY && at(col + near, row + 1) !== EMPTY ? press(near) : {};
    }
  }
}

// Helpers appear a little way from the king, never on top of the hero, and can't hurt
// or be hurt until they have finished arriving.
function callMinions(e) {
  e.summon = e.fury ? BOSS_SUMMON_FURY : BOSS_SUMMON;
  const col = Math.floor((e.x + e.w / 2) / TILE);
  const row = Math.floor((e.y + e.h - 1) / TILE);
  const heroCol = Math.floor((player.x + player.w / 2) / TILE);
  const heroRow = Math.floor((player.y + player.h - 1) / TILE);
  const alive = enemies.filter((o) => o.minion && o.alive).length;
  const wanted = Math.min(e.fury ? 2 : 1, BOSS_MAX_MINIONS - alive);
  for (let n = 0; n < wanted; n++) {
    const type = BOSS_MINIONS[e.called++ % BOSS_MINIONS.length];
    const spots = [];
    for (let y = row - 3; y <= row + 3; y++) {
      for (let x = col - 4; x <= col + 4; x++) {
        if (solidAt(x, y) || (WALKERS.has(type) && !solidAt(x, y + 1))) continue;
        if (Math.abs(x - heroCol) + Math.abs(y - heroRow) < 4 || (x === col && y === row)) continue;
        spots.push({ x, y, far: Math.abs(x - col) + Math.abs(y - row) });
      }
    }
    if (!spots.length) continue;
    const least = Math.min(...spots.map((s) => s.far));
    const near = spots.filter((s) => s.far <= least + 1);
    const { x, y } = near[Math.floor(Math.random() * near.length)];
    enemies.push(Object.assign(makeEnemy(type, x, y), { minion: true, arriving: ARRIVAL }));
    burst(x * TILE + 16, y * TILE + 16, "#b79cff", 20, 2.4);
  }
  audio.fury();
}

// Horizontal shots fly at head height, so they pass over a ducking hero.
function updateStatues() {
  if (freeze > 0) return;
  for (const o of statues) {
    o.t += 1;
    if (o.t < STATUE_BEAT) continue;
    o.t = 0;
    const w = o.dx ? 12 : 8;
    const h = o.dx ? 8 : 12;
    const x = o.dx ? (o.dx > 0 ? (o.tx + 1) * TILE : o.tx * TILE - w) : o.tx * TILE + 12;
    const y = o.dy ? (o.dy > 0 ? (o.ty + 1) * TILE : o.ty * TILE - h) : o.ty * TILE + 5;
    embers.push({ ember: true, x, y, w, h, vx: o.dx * 2.6, vy: o.dy * 2.6, life: 420 });
    audio.statue();
  }
}

// Orange stone breaks. An ordinary fireball breaks one block and stops. A comet
// breaks every orange block in its path and is stopped only by cement, a statue or the door.
function shotBlocked(s) {
  // Only a comet is stopped by the door. Ordinary fireballs already pass it.
  const doorBox = { x: door.x * TILE + 2, y: door.y * TILE, w: 28, h: 32 };
  if (s.comet && overlap(s, doorBox)) return true;
  const x0 = Math.floor(s.x / TILE);
  const y0 = Math.floor(s.y / TILE);
  const x1 = Math.floor((s.x + s.w - 0.001) / TILE);
  const y1 = Math.floor((s.y + s.h - 0.001) / TILE);
  let stop = false;
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= cols || ty >= rows) {
        stop = true;
        continue;
      }
      if (tiles[ty][tx] === CEMENT) stop = true;
      else if (tiles[ty][tx] === STONE && !s.broke?.has(ty * cols + tx)) {
        (s.broke ??= new Set()).add(ty * cols + tx);
        clearTile(tx, ty);
        revealHidden(tx, ty);
        audio.crack();
        burst(tx * TILE + 16, ty * TILE + 16, "#e08a3c", 12, 2.2);
        if (!s.comet) stop = true;
      }
    }
  }
  return stop;
}

function updateEnemies() {

  for (const e of enemies) {
    if (!e.alive) continue;
    if (freeze > 0) {
      if (e.type !== "nest" && !e.falling && !(e.daze > 0) && invuln <= 0 && overlap(player, e)) killPlayer();
      continue;
    }
    e.t += 1;
    if (e.arriving > 0) {
      e.arriving -= 1;
      continue;
    }
    if (e.type === "spark") moveSpark(e);
    else if (e.type === "walker") moveWalker(e);
    else if (e.type === "kiln") moveKiln(e);
    else if (e.type === "beetle") moveBeetle(e);
    else if (e.type === "flyer") moveFlyer(e);
    else if (e.type === "ghost") moveGhost(e);
    else if (e.type === "clone") moveClone(e);
    else if (e.type === "nest") {
      e.spawn -= 1;
      const sparks = enemies.filter((o) => o.alive && o.type === "spark").length;
      if (e.spawn <= 0 && sparks < 6) {
        e.spawn = 200;
        enemies.push(makeEnemy("spark", Math.floor(e.x / TILE), Math.floor(e.y / TILE)));
        burst(e.x + 14, e.y + 14, "#ff7a3c", 8, 1.8);
      }
    }

    // A falling or dazed enemy can't hurt the hero.
    if (e.type !== "nest" && e.alive && !e.falling && !(e.daze > 0) && invuln <= 0 && overlap(player, e)) killPlayer();
  }

  for (const s of shots) {
    s.x += s.vx;
    s.life -= 1;
    if (s.life <= 0 || shotBlocked(s)) s.dead = true;
    for (const e of enemies) {
      if (s.dead || !e.alive || e.type === "nest" || (e.type === "clone" && e.falling) || e.daze > 0 || e.arriving > 0) continue;
      if (overlap(s, e) && !s.hit?.has(e)) {
        (s.hit ??= new Set()).add(e);
        // A comet hurts every enemy it passes. An ordinary fireball stops at the first.
        hitEnemy(e, s.comet ? COMET_POWER : 1);
        if (!s.comet) s.dead = true;
      }
    }
    if (fairy && overlap(s, fairy)) {
      fairy = null;
      s.dead = true;
    }
  }
  for (const s of embers) {
    s.x += s.vx;
    s.y += s.vy ?? 0;
    s.life -= 1;
    if (rectHits(s.x, s.y, s.w, s.h) || s.life <= 0) {
      s.dead = true;
      if (s.smash) smashStone(s);
      burst(s.x + 6, s.y + 4, "#ff4f7a", 6, 1.4);
      continue;
    }
    const blocked = shots.find((o) => !o.dead && overlap(o, s));
    if (blocked) {
      blocked.dead = true;
      s.dead = true;
      burst(s.x + 6, s.y + 4, "#ffd86b", 8, 1.8);
    } else if (invuln <= 0 && overlap(player, s)) {
      s.dead = true;
      killPlayer();
    }
  }
  embers = embers.filter((s) => !s.dead);
  shots = shots.filter((s) => !s.dead);
  enemies = enemies.filter((e) => e.alive || e.type === "nest");
}

function updateParticles() {
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.08;
    p.life -= 1;
  }
  particles = particles.filter((p) => p.life > 0);
  for (const p of popups) {
    p.y -= 0.5;
    p.life -= 1;
  }
  popups = popups.filter((p) => p.life > 0);
  if (shake > 0) shake--;
}

function updatePlay() {
  updatePlayer();
  if (state !== STATE.PLAY) return;
  updateStatues();
  updateEnemies();
  updateParticles();
  timeAcc += 1;
  if (timeAcc >= 60) {
    timeAcc = 0;
    timeLeft -= 1;
    if (timeLeft <= 0) killPlayer();
  }
  if (hintTimer > 0) hintTimer--;
}

function currentMusic() {
  if (state === STATE.PLAY) return roomTheme(roomIndex, roomIndex === LEVELS.length - 1);
  if (state === STATE.CLEAR) return "clear";
  if (state === STATE.OVER) return "over";
  if (state === STATE.WIN) return "win";
  return null;
}

function update() {
  frame++;
  if (state === STATE.PLAY) updatePlay();
  else if (state === STATE.DYING) {
    updateParticles();
    deathTimer--;
    if (deathTimer <= 0) {
      if (replay) {
        fire = 0;
        comets = 0;
      } else lives -= 1;
      if (lives <= 0) gameOver();
      else {
        loadRoom(roomIndex, true);
        invuln = 80;
        state = STATE.PLAY;
        saveGame();
      }
    }
  } else if (state === STATE.CLEAR) {
    updateParticles();
    clearTimer--;
    // Let the room-clear tune finish before the next room starts.
    if (clearTimer <= 0 && !audio.jingleActive) {
      if (replay) toRooms();
      else if (roomIndex >= LEVELS.length - 1) winGame();
      else {
        loadRoom(roomIndex + 1);
        state = STATE.PLAY;
        saveGame();
      }
    }
  }
  pressed.clear();
  audio.playMusic(currentMusic());
}

const backdrops = new Map();

function drawBackdrop(top, height, seed) {
  const key = `${seed}:${height}`;
  if (!backdrops.has(key)) backdrops.set(key, makeBackdrop(width, height, seed));
  ctx.drawImage(backdrops.get(key), 0, top);
}

function drawStars() {
  for (const s of stars) {
    const glow = Math.sin(frame / 24 + s.tw);
    if (glow < -0.2) continue;
    ctx.fillStyle = glow > 0.7 ? "#fffbe6" : "#8f8ccc";
    ctx.fillRect(Math.floor(s.x / 2) * 2, HUD_TOP + Math.floor(s.y / 2) * 2, 2, 2);
  }
}

function drawTile(tx, ty) {
  const t = tiles[ty][tx];
  if (t === EMPTY || statues.some((o) => o.tx === tx && o.ty === ty)) return;
  const x = tx * TILE;
  const y = HUD_TOP + ty * TILE;
  if (t === CEMENT) {
    const openTop = ty > 0 && tiles[ty - 1][tx] !== CEMENT;
    if (cracks[ty][tx] > 0) drawCrackedWall(ctx, x, y);
    else drawWall(ctx, x, y, openTop, (tx * 3 + ty * 5) % 2);
  } else {
    drawStone(ctx, x, y, cracks[ty][tx] > 0);
  }
}

function drawEntities() {
  drawDoorway(ctx, door.x * TILE, HUD_TOP + door.y * TILE, hasKey && !findBoss());
  for (const o of statues) drawStatue(ctx, o, HUD_TOP, STATUE_BEAT - o.t < STATUE_GLOW || o.t < 8);
  for (const e of enemies) if (e.alive && e.type === "nest") drawCreature(ctx, e, HUD_TOP);
  for (const it of items) drawPickup(ctx, it, HUD_TOP);
  for (const e of enemies) {
    if (!e.alive || e.type === "nest") continue;
    if (e.arriving > 0 && Math.floor(e.arriving / 5) % 2) continue;
    if (freeze > 0) ctx.globalAlpha = 0.72;
    if (e.type === "clone") drawClone(ctx, e, HUD_TOP, freeze > 0 ? 0 : frame);
    else drawCreature(ctx, e, HUD_TOP);
    ctx.globalAlpha = 1;
  }
  for (const s of shots) drawFireball(ctx, s, HUD_TOP);
  for (const s of embers) drawFireball(ctx, s, HUD_TOP);
  if (fairy) drawWisp(ctx, fairy, HUD_TOP);
}

function drawPlayer() {
  if (state === STATE.DYING && Math.floor(deathTimer / 4) % 2 === 0) return;
  if (state === STATE.PLAY && invuln > 0 && Math.floor(invuln / 4) % 2 === 0) return;
  if (cloak <= 0) return drawHero(ctx, player, HUD_TOP, frame);
  // Faint while cloaked, flickering for the last two seconds, with a time bar.
  ctx.globalAlpha = cloak < 120 && Math.floor(cloak / 8) % 2 ? 0.85 : 0.4;
  drawHero(ctx, player, HUD_TOP, frame);
  ctx.globalAlpha = 1;
  const x = Math.round(player.x + player.w / 2 - 16);
  const y = Math.round(HUD_TOP + player.y + player.h - 42);
  ctx.fillStyle = "#120e24";
  ctx.fillRect(x - 2, y - 2, 36, 8);
  ctx.fillStyle = "#7fe8ff";
  ctx.fillRect(x, y, Math.ceil((32 * cloak) / CLOAK_TIME), 4);
}

function drawSound(x, y) {
  ctx.font = `${width > 700 ? 24 : 18}px VT323, monospace`;
  ctx.fillStyle = audio.muted ? "#ff7d62" : "#c9c6f2";
  ctx.fillText(audio.muted ? "SND OFF" : "SND ON", x, y);
}

function drawHud() {
  // Spread the readouts across wider rooms.
  const at = (x) => Math.round((x * width) / 512);
  const pixel = `${width > 700 ? 14 : 10}px 'Press Start 2P', monospace`;
  const plain = `${width > 700 ? 24 : 18}px VT323, monospace`;
  ctx.fillStyle = "#120e24";
  ctx.fillRect(0, 0, width, HUD_TOP);
  ctx.fillRect(0, height - HUD_BOT, width, HUD_BOT);
  ctx.fillStyle = "#ffd86b";
  ctx.font = pixel;
  ctx.fillText(`SCORE ${String(score).padStart(6, "0")}`, 10, 18);
  ctx.fillText(`ROOM ${String(roomIndex + 1).padStart(2, "0")}`, at(196), 18);
  ctx.fillStyle = timeLeft <= 20 ? "#ff7d62" : "#ffd86b";
  ctx.fillText(`TIME ${String(Math.max(0, timeLeft)).padStart(3, "0")}`, at(320), 18);
  ctx.fillStyle = "#ffd86b";
  if (replay) ctx.fillText("REPLAY", at(440), 18);
  else {
    drawIcon(ctx, "life", at(440), 4);
    ctx.fillText(`x${lives}`, at(440) + 28, 18);
  }
  ctx.font = plain;
  ctx.fillStyle = "#c9c6f2";
  ctx.fillText(roomName, 10, width > 700 ? 39 : 36);
  ctx.fillText("FIRE", 10, height - 8);
  for (let i = 0; i < MAX_FIRE; i++) {
    ctx.globalAlpha = i < fire + comets ? 1 : 0.22;
    drawIcon(ctx, i < comets ? "comet" : "fire", (width > 700 ? 56 : 44) + i * 22, height - 26);
  }
  ctx.globalAlpha = 1;
  ctx.fillText(freeze > 0 ? `FROZEN ${Math.ceil(freeze / 60)}` : `FAIRIES ${fairies}`, at(190), height - 8);
  ctx.fillText(`HIGH ${String(highScore).padStart(6, "0")}`, at(330), height - 8);
  drawSound(at(448), height - 8);
}

// The king's strength, along the top wall.
function drawBossBar() {
  const boss = findBoss();
  if (!boss) return;
  const x = Math.round(width / 2);
  const y = HUD_TOP + 4;
  ctx.fillStyle = "#120e24";
  ctx.fillRect(x - 158, y, 316, 24);
  ctx.fillStyle = boss.fury ? "#ff7d62" : "#ffd86b";
  ctx.font = "10px 'Press Start 2P', monospace";
  ctx.fillText(BOSS_NAME, x - 148, y + 17);
  for (let i = 0; i < BOSS_HITS; i++) {
    ctx.fillStyle = i >= boss.hits ? "#3a3560" : boss.fury ? "#ff4f5c" : "#ff9a3c";
    ctx.fillRect(x - 14 + i * 28, y + 6, 24, 12);
  }
}

function drawWorld() {
  drawBackdrop(HUD_TOP, rows * TILE, roomIndex + 1);
  drawStars();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) drawTile(x, y);
  }
  drawEntities();
  if (player) drawPlayer();
  drawBossBar();
  for (const p of particles) {
    ctx.fillStyle = p.color;
    const size = p.life > 14 ? 4 : 2;
    ctx.fillRect(Math.round(p.x / 2) * 2, HUD_TOP + Math.round(p.y / 2) * 2, size, size);
  }
  ctx.font = "10px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  for (const p of popups) {
    const x = Math.max(28, Math.min(width - 28, p.x));
    const y = HUD_TOP + Math.max(12, p.y);
    ctx.fillStyle = "#120e24";
    ctx.fillText(p.text, x + 2, y + 2);
    ctx.fillStyle = "#ffd86b";
    ctx.fillText(p.text, x, y);
  }
  ctx.textAlign = "left";
}

function drawTitleText() {
  ctx.fillStyle = "#f0c14a";
  ctx.font = "18px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  ctx.fillText("CONSTELLATION KEY", width / 2, 96);
  ctx.font = "22px VT323, monospace";
  ctx.fillStyle = "#c9d4f0";
  ctx.fillText("Create stone. Break stone. Take the key.", width / 2, 134);
  ctx.fillText("Reach the door before the stars go dark.", width / 2, 158);
  ctx.textAlign = "left";
  ctx.fillStyle = "#c9c6f2";
  ctx.font = "18px VT323, monospace";
  ctx.fillText(`HIGH ${String(highScore).padStart(6, "0")}`, 12, 24);
  drawSound(448, 24);
}

function drawTitleCast() {
  const floor = 408;
  for (let x = 0; x < cols; x++) drawWall(ctx, x * TILE, floor, true, x % 2);
  for (const x of [5, 6, 10]) drawStone(ctx, x * TILE, floor - TILE, x === 10);
  drawDoorway(ctx, 13 * TILE, floor - TILE, true);
  drawHero(
    ctx,
    { x: 85, y: floor - 28, w: 18, h: 28, vx: 0, facing: 1, grounded: true, ducking: false, wandPose: 1, walk: 0 },
    0,
    frame,
  );
  const cast = [
    { type: "walker", x: 180, y: floor - TILE - 22, w: 24, h: 22, vx: -1 },
    { type: "kiln", x: 286, y: floor - 28, w: 24, h: 28, vx: -1 },
    { type: "beetle", x: 366, y: floor - 22, w: 24, h: 22, vx: -1 },
    { type: "ghost", x: 250, y: floor - 50, w: 22, h: 22 },
    { type: "spark", x: 324, y: floor - 64, w: 24, h: 24 },
    { type: "flyer", x: 380, y: floor - 58, w: 24, h: 24 },
  ];
  for (const c of cast) drawCreature(ctx, { ...c, t: frame }, 0);
}

const MENUS = new Set([STATE.TITLE, STATE.PAUSE, STATE.OVER, STATE.WIN, STATE.SETTINGS, STATE.CONFIRM, STATE.ROOMS]);
const isMenu = () => MENUS.has(state);

function openMenu(next, row = 0) {
  // These sit on top of the menu they came from.
  menuFrom = [STATE.SETTINGS, STATE.CONFIRM, STATE.ROOMS].includes(next) ? state : next;
  state = next;
  cursor = row;
  menuSince = frame;
  capturing = null;
  note = "";
}

function saveSettings() {
  writeStore(SETTINGS, { keys: bindings, muted: audio.muted });
  showHelp();
}

function toggleSound() {
  audio.toggleMute();
  saveSettings();
}

// The current menu: a heading, lines of text, and rows to choose from.
function menu() {
  const quit = { label: "QUIT TO START SCREEN", run: toTitle };
  const openSettings = { label: "SETTINGS", run: () => openMenu(STATE.SETTINGS) };
  const openRooms = { label: "ROOMS", off: !records.reached, run: () => openMenu(STATE.ROOMS, records.reached - 1) };
  const back = { label: "BACK", run: menuBack };
  if (DEMO && state === STATE.TITLE) return { lines: [], items: [{ label: "PRESS ENTER", run: startGame }] };
  if (DEMO) {
    const title = state === STATE.WIN ? "CONSTELLATION SEALED" : "THE LIGHT FADES";
    return { title, lines: [], items: [{ label: "PLAY THE GAME", run: () => (location.href = "index.html") }] };
  }
  if (state === STATE.TITLE) {
    return {
      lines: [],
      items: [
        { label: "START GAME", run: () => (save?.room > 0 ? openMenu(STATE.CONFIRM) : startGame()) },
        { label: save ? `CONTINUE ROOM ${save.room + 1}` : "CONTINUE", off: !save, run: continueGame },
        openRooms,
        openSettings,
      ],
    };
  }
  if (state === STATE.CONFIRM) {
    return {
      title: "START OVER?",
      lines: [`Your saved game at room ${save.room + 1} will be replaced.`],
      items: [
        { label: "NO, GO BACK", run: menuBack },
        { label: "YES, START OVER", run: startGame },
      ],
    };
  }
  if (state === STATE.ROOMS) {
    const chosen = LEVELS[cursor];
    return {
      title: "ROOMS",
      lines: [chosen ? chosen.name : "Play any room you have cleared."],
      columns: roomColumns(),
      items: [
        ...LEVELS.map((_, i) => ({
          label: String(i + 1),
          off: i >= records.reached,
          time: records.rooms[i] ? `${records.rooms[i].time.toFixed(1)}s` : "--",
          found: secretsIn(i),
          total: SECRET_SPOTS[i].length,
          run: () => playRoom(i),
        })),
        back,
      ],
    };
  }
  if (state === STATE.PAUSE && replay) {
    return {
      title: "PAUSED",
      lines: ["Your saved game is safe while you replay."],
      items: [
        { label: "RESUME", run: menuBack },
        openSettings,
        { label: "RESTART ROOM", run: () => playRoom(roomIndex) },
        { label: "BACK TO ROOMS", run: toRooms },
      ],
    };
  }
  if (state === STATE.PAUSE) {
    return {
      title: "PAUSED",
      lines: ["If you quit, Continue restarts this room."],
      items: [{ label: "RESUME", run: menuBack }, openSettings, quit],
    };
  }
  if (state === STATE.OVER) {
    return {
      title: "THE LIGHT FADES",
      lines: ["Continue from this room with a new score?"],
      items: [{ label: `CONTINUE ROOM ${save.room + 1}`, run: continueGame }, quit],
    };
  }
  if (state === STATE.WIN) {
    const found = LEVELS.reduce((sum, _, i) => sum + secretsIn(i), 0);
    return {
      title: "CONSTELLATION SEALED",
      lines: ["The Eclipse King is gone, and the stars are back.", `Final score ${score}`, `Secrets found so far: ${found} of ${SECRET_SPOTS.flat().length}`],
      items: [openRooms, { label: "BACK TO START SCREEN", run: toTitle }],
    };
  }

  const sound = { label: "SOUND", value: audio.muted ? "OFF" : "ON", run: toggleSound };
  if (!hasKeyboard) return { title: "SETTINGS", lines: ["Play with the buttons below the screen."], items: [sound, back] };
  const controls = Object.entries(ACTIONS).map(([action, label]) => ({
    label,
    value: capturing === action ? "PRESS A KEY" : keyNames(bindings[action]),
    waiting: capturing === action,
    run: () => {
      capturing = action;
      note = "";
    },
  }));
  const reset = {
    label: "RESET KEYS",
    run: () => {
      bindings = defaultKeys();
      saveSettings();
      note = "All keys are back to normal.";
    },
  };
  const hint = capturing ? `Press a key for ${ACTIONS[capturing].toLowerCase()}, or Esc to cancel.` : "Choose a control, then press its new key.";
  return { title: "SETTINGS", lines: [note || hint], items: [...controls, sound, reset, back], step: 30 };
}

// Menus are laid out on a 512 x 456 screen, then scaled up in the larger rooms.
const MENU_W = 512;
const MENU_H = 456;
function menuScale() {
  const scale = Math.min(width / MENU_W, height / MENU_H);
  return { scale, x: (width - MENU_W * scale) / 2, y: (height - MENU_H * scale) / 2 };
}

// Four rooms across, or more if there are ever too many to fit.
const roomColumns = () => Math.max(4, Math.ceil(Math.sqrt(LEVELS.length)));

function menuLayout() {
  const m = menu();
  const step = m.step ?? (state === STATE.TITLE ? 34 : 40);
  const box = (y) => ({ x: 40, y: y - step / 2, w: MENU_W - 80, h: step });
  if (state === STATE.TITLE) {
    const first = DEMO ? 236 : 198;
    return { ...m, step, first, boxes: m.items.map((_, i) => box(first + i * step)) };
  }
  const head = 44 + m.lines.length * 28;
  if (m.columns) {
    const count = m.items.length - 1;
    const lines = Math.ceil(count / m.columns);
    const gap = 8;
    const w = Math.floor((MENU_W - 104 + gap) / m.columns) - gap;
    const h = Math.min(66, Math.floor((MENU_H - head - 80) / lines) - gap);
    const tall = head + lines * (h + gap) + step + 10;
    const top = Math.round((MENU_H - tall) / 2);
    const boxes = m.items.map((_, i) =>
      i === count
        ? box(top + tall - step / 2 - 8)
        : { x: 52 + (i % m.columns) * (w + gap), y: top + head + Math.floor(i / m.columns) * (h + gap), w, h },
    );
    return { ...m, step, top, tall, boxes };
  }
  const tall = head + m.items.length * step + 14;
  const top = Math.round((MENU_H - tall) / 2);
  const first = top + head + step / 2;
  return { ...m, step, top, tall, first, boxes: m.items.map((_, i) => box(first + i * step)) };
}

// One room on the Rooms screen: its number, best time and secrets.
function drawRoomCard(item, { x, y, w, h }, chosen) {
  const middle = y + h / 2;
  ctx.fillStyle = chosen ? "#f0c14a" : item.off ? "#1c2340" : "#3a4670";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = chosen ? "#2b2540" : "#12182e";
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.textAlign = "left";
  ctx.font = "12px 'Press Start 2P', monospace";
  ctx.fillStyle = item.off ? "#59638a" : chosen ? "#ffd86b" : "#d7e0f5";
  ctx.fillText(item.label, x + 10, middle - 6);
  if (!item.off) {
    ctx.textAlign = "right";
    ctx.font = "20px VT323, monospace";
    ctx.fillStyle = "#9be7ff";
    ctx.fillText(item.time, x + w - 8, middle - 5);
    ctx.fillStyle = item.found === item.total ? "#ffd86b" : "#c9d4f0";
    ctx.fillText(`${item.found}/${item.total}`, x + w - 8, middle + 21);
    drawIcon(ctx, "moneybag", x + 8, middle + 2);
  }
  ctx.textAlign = "center";
}

function drawMenu() {
  const m = menuLayout();
  const at = menuScale();
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.scale(at.scale, at.scale);
  ctx.textAlign = "center";
  if (m.title) {
    ctx.fillStyle = "#3a4670";
    ctx.fillRect(38, m.top - 2, 436, m.tall + 4);
    ctx.fillStyle = "#0a0e1c";
    ctx.fillRect(40, m.top, 432, m.tall);
    ctx.fillStyle = "#f0c14a";
    ctx.font = "14px 'Press Start 2P', monospace";
    ctx.fillText(m.title, MENU_W / 2, m.top + 34);
    ctx.fillStyle = "#c9d4f0";
    ctx.font = "22px VT323, monospace";
    m.lines.forEach((line, i) => ctx.fillText(line, MENU_W / 2, m.top + 62 + i * 28));
  }
  m.items.forEach((item, i) => {
    const chosen = i === cursor;
    if (item.time) return drawRoomCard(item, m.boxes[i], chosen);
    const y = m.boxes[i].y + m.step / 2;
    const left = item.value === undefined ? 96 : 52;
    if (chosen) {
      ctx.fillStyle = "rgba(240, 193, 74, 0.16)";
      ctx.fillRect(left, y - m.step / 2 + 2, MENU_W - left * 2, m.step - 4);
      ctx.fillStyle = "#f0c14a";
      for (let n = 0; n < 4; n++) ctx.fillRect(left + 8 + n * 2, y - 7 + n * 2, 2, 14 - n * 4);
    }
    ctx.font = "12px 'Press Start 2P', monospace";
    ctx.fillStyle = item.off ? "#59638a" : chosen ? "#ffd86b" : "#d7e0f5";
    if (item.value === undefined) {
      ctx.fillText(item.label, MENU_W / 2, y + 6);
      return;
    }
    ctx.textAlign = "left";
    ctx.fillText(item.label, left + 26, y + 6);
    ctx.textAlign = "right";
    ctx.font = "22px VT323, monospace";
    ctx.fillStyle = item.waiting && Math.floor(frame / 16) % 2 ? "#ff9d5c" : "#9be7ff";
    ctx.fillText(item.value, MENU_W - left - 10, y + 7);
    ctx.textAlign = "center";
  });
  ctx.restore();
}

function menuMove(by, across = false) {
  const { items, columns } = menu();
  if (columns) cursor = gridMove(by, across, columns, items.length - 1);
  else if (across) return;
  else {
    do cursor = (cursor + by + items.length) % items.length;
    while (items[cursor].off);
  }
  note = "";
  audio.menu(false);
}

// Moves around the Rooms screen, past the locked rooms, with Back at the bottom.
function gridMove(by, across, columns, back) {
  const open = records.reached;
  if (across) {
    const next = ((cursor === back ? open : cursor) + by + open + 1) % (open + 1);
    return next === open ? back : next;
  }
  if (cursor === back) return by > 0 ? 0 : open - 1;
  const next = cursor + by * columns;
  if (next >= 0 && next < open) return next;
  const lastLine = Math.floor((open - 1) / columns);
  return by > 0 && Math.floor(cursor / columns) < lastLine ? open - 1 : back;
}

function menuChoose(row = cursor) {
  // Keys still being mashed as a run ends shouldn't skip the last screen.
  if ((state === STATE.OVER || state === STATE.WIN) && frame - menuSince < 45) return;
  const item = menu().items[row];
  if (!item || item.off) return;
  cursor = row;
  audio.menu(true);
  item.run();
}

function menuBack() {
  if (state === STATE.PAUSE) state = STATE.PLAY;
  else if (state === STATE.SETTINGS) openMenu(menuFrom, menuFrom === STATE.PAUSE ? 1 : 3);
  else if (state === STATE.ROOMS) openMenu(menuFrom, menuFrom === STATE.TITLE ? 2 : 0);
  else if (state === STATE.CONFIRM) openMenu(menuFrom);
}

// Menu keys never change, so a menu can always be used whatever the controls are.
function menuKey(code, repeat = false) {
  if (code === "ArrowUp" || code === "KeyW" || code === "jump") menuMove(-1);
  else if (code === "ArrowDown" || code === "KeyS" || code === "duck") menuMove(1);
  else if (code === "ArrowLeft" || code === "KeyA" || code === "left") menuMove(-1, true);
  else if (code === "ArrowRight" || code === "KeyD" || code === "right") menuMove(1, true);
  else if (repeat) return;
  else if (["Enter", "NumpadEnter", "Space", "wand", "fire"].includes(code)) menuChoose();
  else if (code === "Escape" || code === "pause") menuBack();
}

function captureKey(code) {
  if (code === "Escape") {
    capturing = null;
    return;
  }
  if (!canBind(code)) {
    note = "That key can't be used. Try another.";
    return;
  }
  const swapped = rebind(bindings, capturing, code);
  capturing = null;
  saveSettings();
  note = swapped ? `${ACTIONS[swapped]} is now ${keyNames(bindings[swapped])}.` : "Saved.";
  audio.menu(true);
}

// The row under the pointer, or -1.
function menuRowAt(e) {
  const box = canvas.getBoundingClientRect();
  const at = menuScale();
  const x = (((e.clientX - box.left) / box.width) * width - at.x) / at.scale;
  const y = (((e.clientY - box.top) / box.height) * height - at.y) / at.scale;
  const m = menuLayout();
  if (m.items.length === 1) return 0;
  return m.boxes.findIndex((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
}

// Keeps the line of help under the game in step with the chosen keys.
function showHelp() {
  const help = document.getElementById("help");
  if (!help) return;
  const k = (action) => keyNames(bindings[action]);
  help.textContent = `Left: ${k("left")} · Right: ${k("right")} · Jump: ${k("jump")} · Duck: ${k("duck")} · Wand: ${k("wand")} · Fire: ${k("fire")} · Pause: ${k("pause")} / ESC · Mute: ${k("mute")}`;
}

function drawCenter(lines, y0 = Math.round(height / 2) - 48) {
  ctx.fillStyle = "rgba(5, 8, 18, 0.72)";
  ctx.fillRect(width / 2 - 216, y0 - 36, 432, 36 + lines.length * 28);
  ctx.textAlign = "center";
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? "#f0c14a" : "#d7e0f5";
    ctx.font = i === 0 ? "14px 'Press Start 2P', monospace" : "22px VT323, monospace";
    ctx.fillText(line, width / 2, y0 + i * 28);
  });
  ctx.textAlign = "left";
}

function draw() {
  ctx.save();
  if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.clearRect(-8, -8, width + 16, height + 16);

  if (state === STATE.TITLE || (isMenu() && menuFrom === STATE.TITLE)) {
    drawBackdrop(0, height, 99);
    drawStars();
    drawTitleCast();
    if (state === STATE.TITLE) drawTitleText();
  } else {
    drawHud();
    drawWorld();
    if (hintTimer > 0 && state === STATE.PLAY) {
      ctx.font = `${width > 700 ? 24 : 18}px VT323, monospace`;
      ctx.textAlign = "center";
      const hintWidth = Math.min(width, Math.ceil(ctx.measureText(roomHint).width / 2) * 2 + 24);
      ctx.fillStyle = "#120e24";
      const top = HUD_TOP + (findBoss() ? 36 : 8);
      ctx.fillRect((width - hintWidth) / 2, top, hintWidth, 28);
      ctx.fillStyle = "#ffd86b";
      ctx.fillText(roomHint, width / 2, top + 19);
      ctx.textAlign = "left";
    }
    if (state === STATE.CLEAR) drawCenter(["SEAL RESTORED", "The door opens...", `Secrets found: ${secretsFound} of ${secretsTotal}`, clearTime]);
  }
  if (isMenu()) drawMenu();
  ctx.restore();
}

// The game always runs at 60 steps a second, however often the screen refreshes.
const STEP = 1000 / 60;
let lastTime = null;
let owed = 0;

function loop(now) {
  // After a long pause, such as a hidden tab, carry on rather than catch up.
  owed += Math.min(now - (lastTime ?? now), 100);
  lastTime = now;
  let moved = false;
  // The slack keeps a 60Hz screen at one step per refresh when its timing wobbles.
  while (owed > STEP * 0.9) {
    update();
    owed -= STEP;
    moved = true;
  }
  if (moved) draw();
  requestAnimationFrame(loop);
}

const ALWAYS_OURS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

function onKey(e, down) {
  const code = e.code;
  if (!down) {
    keys.delete(code);
    return;
  }
  // Leave browser shortcuts, and links reached with Tab, alone.
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (code === "Enter" && e.target.closest?.("a")) return;
  audio.unlock();
  if (e.isTrusted) hasKeyboard = true;

  if (capturing) {
    e.preventDefault();
    if (!e.repeat) captureKey(code);
    return;
  }
  const is = (action) => bindings[action].includes(code);
  if (ALWAYS_OURS.has(code) || Object.keys(ACTIONS).some(is)) e.preventDefault();
  if (is("mute") && !e.repeat) toggleSound();
  else if (isMenu()) {
    if (state === STATE.PAUSE && is("pause") && !e.repeat) menuBack();
    else menuKey(code, e.repeat);
  } else if (!e.repeat) {
    if (!keys.has(code)) pressed.add(code);
    keys.add(code);
    if (state === STATE.PLAY && (is("pause") || code === "Escape")) openMenu(STATE.PAUSE);
  }
}

window.addEventListener("keydown", (e) => onKey(e, true));
window.addEventListener("keyup", (e) => onKey(e, false));
// Phones only allow sound to start once a touch ends.
window.addEventListener("pointerup", () => audio.unlock());
canvas.addEventListener("pointerdown", (e) => {
  audio.unlock();
  if (!isMenu()) return;
  capturing = null;
  menuChoose(menuRowAt(e));
});
canvas.addEventListener("pointermove", (e) => {
  if (!isMenu() || capturing || e.pointerType === "touch") return;
  const row = menuRowAt(e);
  if (row >= 0 && !menu().items[row].off) cursor = row;
});

if (touch) {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse) touch.hidden = false;
  touch.querySelectorAll("button").forEach((btn) => {
    const action = btn.dataset.action;
    const down = (e) => {
      e.preventDefault();
      audio.unlock();
      if (isMenu()) return menuKey(action);
      if (action === "pause") {
        if (state === STATE.PLAY) openMenu(STATE.PAUSE);
        return;
      }
      if (!keys.has(action)) pressed.add(action);
      keys.add(action);
    };
    const up = (e) => {
      e.preventDefault();
      keys.delete(action);
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
  });
}

showHelp();
layoutReady.then(showHelp);
makeStars();
loadRoom(0);
requestAnimationFrame(loop);
