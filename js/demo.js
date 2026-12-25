// Plays every room by itself, for demo.html.
// It only presses the same keys a player would: no warping, no invincibility.
// Enemy start directions are fixed per room so every showing goes the same way.

const TILE = 32;
export const SEEDS = [100, 301, 101, 8, 25, 273, 261, 341, 249, 4, 17, 7, 1, 3, 1, 9];
// Pauses (in frames) before each move, found by rehearsing against the enemies.
export const WAITS = [
  [],
  [],
  [],
  [],
  [],
  [],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 30, 73, 46, 0, 54, 58, 0, 0, 0, 0, 12, 0, 0, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 43, 60, 0, 60],
  [],
  [],
  [],
  [0, 0, 0, 78, 74, 55, 0, 70, 1, 72, 88, 71, 0, 0, 5, 16, 0, 0, 0, 0, 49],
];

// The fight with the clone in room 10. See perform() for what the moves mean.
const FIGHT =
  "137 X138 X35 R19 U18 UR11 Z3 U156 Z8 R12 UR26 UR43 Z8 UR60 L18 Z6 L13 D60 DZ12 L84 Z12 60";

// Rooms 13 onwards are rehearsed from start to finish.
const ROUTES = {
  12: {
    intro: "Two nests, and sparks everywhere.",
    moves:
      ">5 c> c> U11 D39 f> b> c> a> U5 U10 >1 >1 <3 32 d< d< <1 U6 >3 c> c> z> c> c< U7 <4 <1 z< c< <2 >1 z< c< c< z> c< c> c> c> h b< U6 c> c> d> 39 b> c> h a< >1 >2 z> >2",
  },
  10: {
    intro: "My shadow is back, and it knows the way.",
    moves:
      "f< h b> c< 36 z< d< d< >3 >4 >5 a> z> d> b> d< <4 b< <5 >1 >4 c< U12 a> z< f> c< z> h f> c< c> b< U7 <2 c< b< c< c< 13 c< f> h >3 b> >5 c> c> c> c> c>",
  },
  13: {
    intro: "A bigger room, with stone heads that never stop firing. And my shadow is back.",
    moves:
      "<3 h >4 c> >1 <3 d> U10 >2 c< f> <2 c< b< b< c< c< b> h f> D16 D44 h >5 c< <5 h c> c< c< c< c> >2 d< c< c< c< c< h c< c< c> c< a< 11 <5 c< h c< <5 d< <2 d< >1 z< D19 b< D14 <3 h b> c> b> >5 d> >3 >1 c> h d< >4 >4 c< h U9 c> h z> z> c< c> c< a> c> <3 <1 >2 b< d> >2 b> d< <2",
  },
  14: {
    intro: "Three stone heads, two ghosts, a nest and my shadow.",
    moves:
      ">4 c> c< c> c< c> D22 >5 >5 21 b> >2 U9 c> c> c> z> c< c> c< b< a< d< h d> c> c< z< c< c> >1 c< h h a< c< b< b< c< c< d< <5 z< z< c< c> c< 25 a< <1 c< >2 c< c< d< c< f> a> <5 c> <1 >2 a< h c< d< z> D47 z< b< z< a< z> z> b> >4 >3 >4 z> >4 >4 c> c> c> h c> d> d> b< d> >2 <5",
  },
  15: {
    intro: "Two shadows this time, and the key is in a vault.",
    moves:
      "c> c> c> a> d> c> 11 z< <2 z> d> z< b> <1 >3 d< >1 c< >3 >4 c< U13 h 41 c< <1 d> <3 a> D31 <2 >5 >1 c< c< z> c< c> U14 d< h c< c> h U11 >2 z< z< b< <3 >4 c< <5 h b< c< c< c> D38 c< c> c< c< d> c< d> 28 c> z> d< b> D23 d< <5 <2 >2 c< f< c> c< <4 D32 <2 >2 b< c> <4 <2 c< c< c> c< a< a< c> <4 c> c> b> c> c> c> c> c< c> b< c> c> c> c> >2 >5 c> b> >4 d> >1 c> >1 c> d< c> z> z> c< <1 d> >5",
  },
  16: {
    intro: "The last room, and the Eclipse King holds the door shut.",
    moves:
      "d> >2 >2 >4 >5 c< h U4 a> c> U4 z> b> h h U11 D48 c> d< a> U6 c< c< c> c< <1 <2 <2 c< U10 c< c< c> c< c< f> U3 >1 c> f< >5 d< c< f> b< <4 U13 z> D13 36 >3 z< c< z> >4 >3 D11 c> d> >2 c> c< c> c< h c> U3 >1 a< h d> b> a< 46 >1 b> d> >2 >3 >1 h z> z> b> d< D43 <2 >5 h b< D36 <3 c< z< b< <2 12 <1 d< <2 c< c< c< c< c< b> c> c< <3 c> c< D41 U12 c> c> c< b> D25 c< c> a> a> b< h c> c< b> <5 c< c< c> D39 c< c< c> D20 h c< >2 c< c> c> c< b> D18 d< b> >5 D15 h c< b< <3 U14 <5 b< b< b< <2 c< z< h z< >2 >1 >2 >4 >1 c> >1 c> b< c> c> d> >5 b> c> >2 >5",
  },
};

// Fireballs the hero is carrying as he reaches each room, for starting part way.
const CARRIED = [0, 0, 0, 0, 0, 1, 1, 1, 2, 3, 3, 2, 1, 0, 0, 0];
// Comets the hero is holding when each room starts. A shot spends a comet first.
const CARRIED_COMETS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0];

export function seededRandom(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Adapts game.js so the demo can watch the game's state and take a turn per frame.
export function instrument(source, resolve) {
  const swap = (text, from, to) => {
    if (!text.includes(from)) throw new Error(`Demo: game.js no longer contains "${from}"`);
    return text.replaceAll(from, to);
  };
  let s = source.replace(/from "\.\/([^"]+)"/g, (m, file) => `from "${resolve(file)}"`);
  s = s.replace(/Math\.random\(\)(?! - 0\.5\) \* shake)/g, "globalThis.__demo.random()");
  s = swap(s, 'localStorage.setItem("constellation-key-high"', 'void ("constellation-key-high"');
  s = swap(s, "  roomIndex = index;\n", "  roomIndex = index;\n  globalThis.__demo.roomLoaded(index);\n");
  s = swap(s, "  loadRoom(0);\n  state = STATE.PLAY;", "  loadRoom(globalThis.__demo.startRoom);\n  fire = globalThis.__demo.carried();\n  comets = globalThis.__demo.carriedComets();\n  state = STATE.PLAY;");
  // Rooms added after the last rehearsed one are left out of the demo.
  s = swap(s, "LEVELS.length - 1", "Math.min(LEVELS.length, globalThis.__demo.rooms) - 1");
  s = swap(s, "function update() {\n", "function update() {\n  globalThis.__demo.tick();\n");
  return `${s}
globalThis.__demo.game = {
  get player() { return player; }, get tiles() { return tiles; }, get enemies() { return enemies; },
  get embers() { return embers; }, get items() { return items; }, get state() { return state; },
  get room() { return roomIndex; }, get found() { return secretsFound; }, get total() { return secretsTotal; },
  get hasKey() { return hasKey; }, get lives() { return lives; }, get score() { return score; },
  get time() { return timeLeft; }, get fire() { return fire; }, get comets() { return comets; },
  get cloak() { return cloak; }, get statues() { return statues; }, get freeze() { return freeze; },
};
`;
}

export function createDemo({ press, release, say = () => {}, finished = () => {}, seeds = SEEDS, waits = WAITS, routes = ROUTES, startRoom = 0 }) {
  const held = new Set();
  const demo = { game: null, startRoom, rooms: seeds.length, step: 0, random: seededRandom(1), roomLoaded, tick, log: [], deaths: 0, done: false, carried, carriedComets };
  let attempt = 0;
  let script = null;
  let scriptRoom = -1;
  let lastState = "";
  let sinceWand = 99;

  function carried() {
    return CARRIED[demo.startRoom];
  }

  function carriedComets() {
    return CARRIED_COMETS[demo.startRoom] ?? 0;
  }

  function roomLoaded(index) {
    attempt = index === scriptRoom ? attempt + 1 : 0;
    demo.random = seededRandom((seeds[index] ?? 1) + attempt * 1000);
    script = null;
    demo.idle = false;
    scriptRoom = index;
    demo.step = 0;
  }

  function tick() {
    const g = demo.game;
    if (!g || demo.done) return;
    if (g.state !== "play") {
      if (g.state === "dying" && lastState === "play") {
        demo.deaths += 1;
        say("Ouch. Trying that room again.");
      }
      if (g.state === "clear" && lastState === "play") {
        demo.log.push({ room: g.room + 1, found: g.found, total: g.total, time: g.time });
        say(`Room ${g.room + 1} clear, with ${g.found} of ${g.total} secrets found.`);
      }
      lastState = g.state;
      letGo();
      if (g.state === "win" || g.state === "over") {
        demo.done = true;
        demo.startRoom = 0;
        finished(g.state);
      }
      return;
    }
    lastState = g.state;
    if (!script) script = routes[g.room + 1] ? route(g.room) : ROOMS[g.room]();
    sinceWand += 1;
    script.next();
  }

  // --- keys ---------------------------------------------------------------
  const down = (code) => {
    if (!held.has(code)) press(code);
    held.add(code);
  };
  const up = (code) => {
    if (held.has(code)) release(code);
    held.delete(code);
  };
  const letGo = () => [...held].forEach(up);
  const ARROW = { 1: "ArrowRight", "-1": "ArrowLeft" };

  // --- reading the room ---------------------------------------------------
  const me = () => demo.game.player;
  const col = () => Math.floor((me().x + me().w / 2) / TILE);
  const row = () => Math.floor((me().y + me().h - 1) / TILE);
  const tile = (x, y) => demo.game.tiles[y]?.[x] ?? 2;
  const foe = (type) => demo.game.enemies.find((e) => e.type === type && e.alive);
  const foeCol = (e) => Math.floor((e.x + e.w / 2) / TILE);

  // --- moves --------------------------------------------------------------
  function* wait(frames) {
    for (let i = 0; i < frames; i++) yield;
  }
  function* until(test, limit = 600) {
    for (let i = 0; i < limit && !test(); i++) yield;
  }
  function* pause() {
    const frames = waits[demo.game.room]?.[demo.step] ?? 0;
    demo.step += 1;
    yield* wait(frames);
  }
  function* land() {
    yield* until(() => me().grounded, 120);
  }
  function* face(dir) {
    if (me().facing === dir) return;
    down(ARROW[dir]);
    yield;
    up(ARROW[dir]);
    yield;
  }
  function* tap(code) {
    down(code);
    yield* wait(3);
    up(code);
    yield;
  }
  function* go(target) {
    yield* goTo(target * TILE + 7);
  }
  function* goTo(x) {
    yield* pause();
    yield* moveTo(x);
  }
  function* moveTo(x, limit = 500) {
    for (let i = 0; i < limit && Math.abs(me().x - x) > 1; i++) {
      const dir = me().x < x ? 1 : -1;
      up(ARROW[-dir]);
      down(ARROW[dir]);
      yield;
    }
    up(ARROW[1]);
    up(ARROW[-1]);
    yield;
    yield* land();
  }
  function* wand(dir) {
    yield* land();
    yield* face(dir);
    yield* swing();
  }
  function* swing() {
    yield* until(() => sinceWand > 13, 20);
    sinceWand = 0;
    yield* tap("KeyZ");
  }
  function* duckWand(dir) {
    yield* land();
    yield* face(dir);
    down("ArrowDown");
    yield* wait(3);
    yield* swing();
    up("ArrowDown");
    yield* wait(3);
  }
  // Make a block in front if there isn't one, then jump on top of it.
  function* climb(dir) {
    yield* land();
    yield* pause();
    const target = col() + dir;
    // A passing enemy can block the wand, so try again until the brick is there.
    for (let i = 0; i < 6 && tile(target, row()) === 0; i++) yield* wand(dir);
    down("ArrowUp");
    down(ARROW[dir]);
    yield* wait(3);
    up("ArrowUp");
    yield* moveTo(target * TILE + 7, 60);
  }
  function* bridge(dir) {
    for (let i = 0; i < 6 && tile(col() + dir, row() + 1) === 0; i++) yield* duckWand(dir);
    yield* go(col() + dir);
  }
  function* hop() {
    yield* land();
    yield* pause();
    yield* tap("ArrowUp");
    yield* wait(4);
    yield* land();
    yield* wait(3);
  }

  // Use the wand at the top of a jump, one row higher than standing.
  function* airWand(dir) {
    yield* land();
    yield* pause();
    yield* face(dir);
    yield* until(() => sinceWand > 8, 20);
    down("ArrowUp");
    yield* wait(6);
    up("ArrowUp");
    yield* swing();
    yield* land();
  }
  // Climb a zigzag: "RLR" means up to the right, the left, then the right.
  function* zigzag(path) {
    for (const c of path) yield* climb(c === "R" ? 1 : -1);
  }
  function* fireball(dir) {
    yield* land();
    yield* face(dir);
    yield* tap("KeyX");
    yield* wait(16);
  }
  // Let an enemy drift into line, then turn and shoot it.
  function* shootDown(type, limit = 400) {
    yield* land();
    for (let i = 0; i < limit && foe(type) && demo.game.fire > 0; i++) {
      const p = me();
      const target = demo.game.enemies.find(
        (e) => e.type === type && e.alive && e.y < p.y + 17 && e.y + e.h > p.y + 11 && Math.abs(e.x - p.x) < 220,
      );
      if (target) {
        const before = demo.game.enemies.length;
        yield* fireball(target.x > p.x ? 1 : -1);
        yield* until(() => demo.game.enemies.length < before, 45);
        return;
      }
      yield;
    }
  }
  // Crack the block overhead, wait for the enemy to step on it, then break it.
  function* dropFrom(type, column) {
    yield* hop();
    yield* until(() => {
      const all = demo.game.enemies.filter((e) => e.type === type && e.alive && !e.falling);
      const middle = column * TILE + 16;
      return !all.length || all.some((e) => !e.windup && Math.abs(e.x + e.w / 2 + e.vx * 9 - middle) < 8);
    }, 700);
    yield* hop();
    yield* wait(20);
  }

  // One rehearsed move. "RU12" holds Right and Up for 12 frames (L R U D are the
  // arrows, Z the wand, X fire). ">3" walks three columns right. Then, with a
  // direction: "c" climbs a step, "b" crosses a gap, "z" uses the wand, "d" uses it
  // low, "a" uses it in mid-air and "f" shoots. "h" jumps on the spot.
  function* perform(move) {
    const raw = move.match(/^([LRUDZX]*)(\d+)$/);
    if (raw) {
      const KEYS = { L: ARROW[-1], R: ARROW[1], U: "ArrowUp", D: "ArrowDown", Z: "KeyZ", X: "KeyX" };
      const codes = [...raw[1]].map((c) => KEYS[c]);
      codes.forEach(down);
      yield* wait(+raw[2]);
      codes.forEach(up);
      return;
    }
    const dir = move.includes(">") ? 1 : -1;
    if (/^[<>]\d+$/.test(move)) {
      const columns = +move.slice(1);
      yield* moveTo((col() + dir * columns) * TILE + 7, columns * 24 + 10);
    } else if (move === "h") yield* hop();
    else yield* { c: climb, b: bridge, z: wand, d: duckWand, a: airWand, f: fireball }[move[0]](dir);
  }

  // Watches the room and describes what just happened.
  function narrator() {
    const NAMES = { walker: "snail", kiln: "kiln", beetle: "beetle", ghost: "ghost", flyer: "moth", spark: "spark" };
    const before = new Map();
    let found = demo.game.found;
    let key = demo.game.hasKey;
    let comets = demo.game.comets;
    let cloak = demo.game.cloak;
    const note = (e) => before.set(e, { hits: e.hits, wary: e.wary, fire: e.fire, falling: e.falling, chant: e.chant });
    demo.game.enemies.forEach(note);
    return () => {
      const g = demo.game;
      for (const [e, was] of before) {
        if (e.faded) {
          before.delete(e);
          continue;
        }
        const how = was.falling ? "Dropped" : "Fireball hit";
        if (!e.alive) {
          say(e.boss ? "The Eclipse King falls, and the door opens!" : e.type === "clone" ? (was.hits > 1 ? "Comet! One shot, and the shadow is gone." : `${how} it! That's three. It's gone.`) : was.falling ? `Dropped a ${NAMES[e.type]}.` : `Shot a ${NAMES[e.type]}.`);
          before.delete(e);
          continue;
        }
        if (e.type === "clone") {
          if (e.boss && e.hits < was.hits) say(`${how} the king! ${e.hits} to go.${e.hits <= 3 && was.hits > 3 ? " It's angry now, and it called up a shadow." : ""}`);
          else if (e.hits < was.hits) say(`${how}${was.falling ? " it" : ""}! ${["", "One more.", "Two more."][e.hits]}`);
          else if (e.chant > 0 && !was.chant) say("The king is calling for help.");
          else if (e.wary > was.wary) say("It dodged.");
          else if (e.fire < was.fire) say("It's shooting back.");
        }
        note(e);
      }
      for (const e of g.enemies) if (!before.has(e) && e.alive) note(e);
      if (g.found > found) say(`Secret ${g.found} of ${g.total}.`);
      if (g.hasKey && !key) say("Got the key. Now for the door.");
      if (g.freeze > 0 && !(g.wasFreeze > 0)) say("A clock! Everything stops for ten seconds.");
      g.wasFreeze = g.freeze;
      if (g.comets > comets) say("A comet breaks every block in its path.");
      if (g.cloak > cloak) say("Invisible! Ten seconds before they can see me again.");
      found = g.found;
      key = g.hasKey;
      comets = g.comets;
      cloak = g.cloak;
    };
  }

  // Play back a list of moves, stopping early once `over` is true.
  function* playMoves(moves, over = () => false) {
    const narrate = narrator();
    for (const move of moves.split(" ").filter(Boolean)) {
      for (const _ of perform(move)) {
        yield;
        narrate();
        if (over()) break;
      }
      if (over()) break;
    }
    letGo();
    sinceWand = 99;
    yield* land();
    demo.idle = true;
  }
  // Walk along a row, clearing any orange blocks left in the way.
  function* clearTo(target) {
    for (let i = 0; i < 40 && col() !== target; i++) {
      const dir = Math.sign(target - col());
      if (tile(col() + dir, row()) === 1) yield* wand(dir);
      yield* go(col() + dir);
    }
    yield* go(target);
  }
  // The same, but above a floor with holes in it: fill each hole on the way.
  function* walkOver(target) {
    for (let i = 0; i < 40 && col() !== target; i++) {
      const dir = Math.sign(target - col());
      if (tile(col() + dir, row()) === 1) yield* wand(dir);
      yield* bridge(dir);
    }
  }
  // The columns of tunnel roof that a snail walks along.
  function patrol(e) {
    const at = foeCol(e);
    if (Math.floor((e.y + e.h - 1) / TILE) !== 8) return [];
    const spots = [at];
    for (const dir of [1, -1]) {
      for (let x = at + dir; tile(x, 9) === 1 && tile(x, 8) === 0; x += dir) spots.push(x);
    }
    return spots.filter((x) => tile(x, 9) === 1);
  }
  // Open the ceiling over a column from underneath.
  function* openAbove(column) {
    yield* clearTo(column);
    for (let i = 0; i < 4 && tile(column, row() - 1) === 1; i++) yield* hop();
  }

  // --- rooms --------------------------------------------------------------
  const ROOMS = [
    function* room1() {
      say("Room 1. Building stairs with the wand.");
      yield* wait(40);
      yield* climb(1);
      yield* climb(1);
      yield* climb(1);
      yield* go(6);
      yield* climb(1);
      yield* climb(1);
      say("Secret 1: this empty spot hides a bag. Make a block, then break it.");
      yield* wait(20);
      yield* wand(1);
      yield* wand(1);
      yield* wait(15);
      yield* go(10);
      say("Ducking to build a bridge, down and forward.");
      yield* bridge(1);
      yield* bridge(1);
      yield* bridge(1);
      say("Grabbing the key on the way up.");
      yield* climb(1);
      say("Secret 2: this wall brick cracks, then opens.");
      yield* wait(20);
      yield* wand(1);
      yield* wait(20);
      yield* wand(1);
      yield* wait(20);
      yield* go(15);
      yield* wait(15);
      yield* go(13);
      say("Down to the door.");
      yield* duckWand(-1);
      yield* go(12);
      yield* go(13);
    },
    function* room2() {
      say("Room 2. Zigzagging up to a suspicious wall.");
      yield* wait(30);
      yield* climb(1);
      yield* climb(-1);
      yield* climb(1);
      yield* climb(-1);
      say("Secret 1: another loose brick.");
      yield* wand(-1);
      yield* wait(20);
      yield* wand(-1);
      yield* wait(20);
      yield* go(0);
      yield* wait(10);
      yield* go(1);
      say("Breaking into the vault for the key.");
      yield* climb(1);
      yield* wand(1);
      yield* go(4);
      yield* hop();
      yield* go(9);
      say("Bridging to that lonely block.");
      yield* bridge(1);
      yield* bridge(1);
      say("Secret 2: a bag was inside it.");
      yield* wand(1);
      yield* wait(20);
      yield* bridge(1);
      yield* wait(10);
      say("Dropping to the door.");
      yield* go(13);
    },
    function* room3() {
      say("Room 3. Climbing to the beetle's ledge, and watching the sparks.");
      yield* wait(20);
      yield* climb(1);
      yield* climb(-1);
      yield* climb(1);
      yield* go(3);
      yield* climb(1);
      yield* climb(-1);
      yield* climb(1);
      yield* until(() => !foe("beetle") || (foeCol(foe("beetle")) >= 8 && foe("beetle").vx > 0));
      yield* climb(1);
      yield* go(6);
      yield* face(1);
      say("Waiting for the beetle to see me...");
      yield* until(() => foe("beetle").charging);
      say("Here it comes. Jump!");
      yield* until(() => foe("beetle").x - (me().x + me().w) < 26);
      yield* tap("ArrowUp");
      yield* until(() => foe("beetle").dazed, 200);
      yield* land();
      yield* go(6);
      say("It's dazed, so I'll break the block under it.");
      yield* duckWand(-1);
      yield* until(() => !foe("beetle"), 120);
      say("Secret 1: another bag in empty air.");
      yield* wand(1);
      yield* wand(1);
      yield* wait(10);
      yield* go(9);
      say("Down for the key.");
      yield* go(10);
      yield* climb(1);
      yield* climb(1);
      yield* climb(1);
      yield* climb(1);
      say("Secret 2: a loose brick at the top of the stairs.");
      yield* wand(1);
      yield* wait(10);
      yield* wand(1);
      yield* wait(10);
      yield* go(15);
      yield* go(13);
      say("Dropping behind the door.");
      yield* wand(1);
      yield* go(14);
      yield* go(13);
    },
    function* room4() {
      say("Room 4. A snail is walking overhead, so I'll crack the block above me.");
      yield* wait(30);
      yield* go(4);
      yield* hop();
      say("Waiting for it to step on the cracked block...");
      const middle = 4 * TILE + 16;
      yield* until(() => {
        const s = foe("walker");
        return !s || Math.abs(s.x + s.w / 2 + s.vx * 9 - middle) < 5;
      }, 900);
      yield* hop();
      say("Got it. The fall finishes it off.");
      yield* wait(40);
      yield* go(9);
      say("Climbing up to face the kiln.");
      yield* climb(1);
      yield* climb(-1);
      yield* climb(-1);
      yield* climb(1);
      yield* climb(-1);
      yield* climb(1);
      yield* face(-1);
      say("Waiting for the kiln to see me...");
      yield* until(() => demo.game.embers.length > 0, 900);
      say("Fireball! Ducking under it.");
      down("ArrowDown");
      yield* until(() => demo.game.embers.length === 0, 300);
      up("ArrowDown");
      yield* wait(4);
      say("Going underneath it now.");
      yield* go(8);
      yield* wand(1);
      yield* go(9);
      yield* wand(-1);
      yield* go(8);
      yield* go(6);
      yield* hop();
      say("One more hit when it's right above me.");
      yield* until(() => {
        const k = foe("kiln");
        return !k || (foeCol(k) === 6 && k.windup === 0);
      }, 900);
      yield* hop();
      yield* wait(30);
      say("Secret 1: the bag was inside that block.");
      yield* hop();
      yield* go(5);
      say("Patching the hole, then up to the left wall.");
      yield* bridge(-1);
      yield* go(2);
      yield* climb(-1);
      yield* climb(1);
      yield* climb(-1);
      yield* climb(1);
      yield* duckWand(-1);
      yield* go(1);
      say("Secret 2: the last loose brick.");
      yield* wand(-1);
      yield* wait(15);
      yield* wand(-1);
      yield* wait(15);
      yield* go(0);
      yield* wait(10);
      say("Now the key and the door.");
      yield* go(3);
      yield* duckWand(1);
      yield* go(4);
      yield* go(9);
      yield* wand(1);
      yield* go(11);
      yield* hop();
      yield* go(13);
    },
    function* room5() {
      say("Room 5. Secret 1: a loose brick in the floor.");
      yield* go(6);
      yield* duckWand(1);
      yield* duckWand(1);
      yield* go(7);
      yield* climb(1);
      say("Climbing the gap between two snails.");
      yield* zigzag("LRLR");
      yield* face(1);
      say("When the snail comes close, I'll take away its block.");
      yield* until(() => demo.game.enemies.some((e) => e.type === "walker" && e.vx < 0 && foeCol(e) === 9), 900);
      yield* duckWand(1);
      yield* bridge(-1);
      say("Secret 2: hit the block under the kiln.");
      yield* dropFrom("kiln", 7);
      yield* hop();
      say("Up through the hole I just made.");
      yield* climb(1);
      yield* hop();
      yield* hop();
      yield* zigzag("LL");
      yield* go(5);
      yield* climb(-1);
      say("Secret 3: a fire jar sleeping in empty air.");
      yield* wand(-1);
      yield* wand(-1);
      yield* goTo(116);
      yield* go(4);
      yield* go(6);
      yield* bridge(1);
      yield* bridge(1);
      yield* go(10);
      yield* go(13);
      yield* climb(1);
      say("Secret 4: the right-hand wall.");
      yield* wand(1);
      yield* wand(1);
      yield* go(15);
      yield* go(13);
      say("Down for the key and the door.");
      yield* duckWand(-1);
      yield* go(12);
      yield* go(11);
      yield* hop();
      yield* go(13);
    },
    function* room6() {
      say("Room 6. A tower, out of the beetle's reach.");
      yield* zigzag("RLRR");
      yield* bridge(1);
      yield* bridge(1);
      yield* bridge(1);
      say("Secret 1: empty air in the middle of the room.");
      yield* wand(1);
      yield* wand(1);
      yield* bridge(1);
      say("Up to the key.");
      yield* zigzag("LLLLL");
      yield* go(1);
      say("A long bridge across the top.");
      yield* go(2);
      while (col() < 14) yield* bridge(1);
      say("Secret 2: the far wall.");
      yield* wand(1);
      yield* wand(1);
      yield* go(15);
      yield* go(14);
      say("Straight down to the door.");
      yield* duckWand(-1);
      yield* go(13);
    },
    function* room7() {
      say("Room 7. Ghosts are slow, so I'll lure them into the corner first.");
      yield* go(2);
      yield* hop();
      yield* go(1);
      yield* until(() => demo.game.enemies.filter((e) => e.type === "ghost").some((e) => me().y - e.y < 66), 900);
      say("Now slip out underneath, and climb faster than they can float.");
      yield* go(10);
      yield* zigzag("LRLRLRLRL");
      yield* bridge(-1);
      say("Secret 1: a loose brick in the ceiling.");
      yield* hop();
      yield* hop();
      yield* hop();
      say("Dropping past them, through the key.");
      yield* go(10);
      yield* go(11);
      yield* go(10);
      say("Secret 2: inside the block in the middle.");
      yield* wand(-1);
      yield* go(6);
      yield* zigzag("RL");
      yield* bridge(1);
      yield* hop();
      yield* hop();
      yield* hop();
      say("Down, and out through the door.");
      yield* go(8);
      yield* go(13);
    },
    function* room8() {
      say("Room 8. Without the key, I can walk right past the door.");
      yield* go(14);
      say("Secret 1: a loose brick, hit in mid-air.");
      yield* airWand(1);
      yield* airWand(1);
      yield* climb(1);
      yield* go(14);
      yield* go(2);
      say("Into the maze through the orange blocks.");
      yield* climb(1);
      yield* hop();
      yield* hop();
      yield* airWand(1);
      yield* zigzag("RL");
      yield* bridge(1);
      yield* hop();
      yield* hop();
      yield* climb(-1);
      say("Secret 2: out through the left side, and one more brick.");
      yield* airWand(-1);
      yield* climb(-1);
      yield* bridge(-1);
      yield* airWand(-1);
      yield* airWand(-1);
      yield* climb(-1);
      yield* go(1);
      yield* go(3);
      say("Carving up to the key.");
      if (tile(4, 5) !== 0) yield* airWand(1);
      yield* climb(1);
      yield* hop();
      yield* hop();
      yield* climb(-1);
      yield* hop();
      yield* go(4);
      say("Secret 3: under the kiln.");
      yield* go(9);
      yield* dropFrom("kiln", 9);
      yield* hop();
      yield* go(11);
      say("Got a fire jar. Back out the way I came.");
      yield* go(12);
      yield* go(5);
      yield* duckWand(-1);
      yield* go(4);
      yield* wand(-1);
      yield* go(3);
      yield* wand(1);
      yield* go(4);
      yield* go(13);
    },
    function* room9() {
      say("Room 9. Fire jar first, then the wall beside it.");
      yield* hop();
      yield* airWand(-1);
      yield* airWand(-1);
      yield* climb(-1);
      yield* go(1);
      say("Those nests keep making sparks, so keep moving.");
      yield* go(4);
      yield* zigzag("RRRR");
      yield* bridge(-1);
      say("Secret 2: the block under the beetle.");
      yield* dropFrom("beetle", 7);
      yield* hop();
      say("Key, then door.");
      yield* go(9);
      yield* go(11);
      yield* hop();
      yield* go(13);
    },
    function* room10() {
      say("Room 10. My own shadow is guarding the door.");
      yield* playMoves(FIGHT, () => !foe("clone"));
      yield* wait(70);
      if (row() < 10) {
        // Back down into the tunnel, through a hole from the fight.
        const holes = [...Array(14).keys()].map((x) => x + 1).filter((x) => tile(x, 9) === 0);
        yield* clearTo(holes.sort((a, b) => Math.abs(a - col()) - Math.abs(b - col()))[0]);
        yield* wait(20);
      }
      say("Secret 1: the end of the tunnel.");
      yield* clearTo(14);
      yield* wand(1);
      yield* wand(1);
      yield* go(15);
      yield* go(14);
      if (foe("walker")) say("Dropping the snails from down here.");
      for (let i = 0; i < 4 && foe("walker"); i++) {
        const spots = demo.game.enemies.filter((e) => e.type === "walker").flatMap(patrol);
        if (!spots.length) break;
        const spot = spots.sort((a, b) => Math.abs(a - col()) - Math.abs(b - col()))[0];
        yield* clearTo(spot);
        yield* dropFrom("walker", spot);
      }
      say("Up through the floor.");
      yield* openAbove(9);
      yield* openAbove(8);
      yield* zigzag("RR");
      yield* walkOver(8);
      say("Secret 2: the block under the kiln.");
      yield* dropFrom("kiln", 8);
      yield* hop();
      say("Up to the key, collecting fire jars on the way.");
      yield* walkOver(4);
      yield* zigzag("LLL");
      yield* hop();
      say("Bridging back across to the door.");
      while (col() < 10) yield* bridge(1);
      yield* zigzag("RLR");
      yield* go(12);
      yield* go(14);
    },
    function* room11() {
      say("Room 11. Secret 1: a jewel in the air by the start.");
      yield* climb(1);
      yield* wand(-1);
      yield* wand(-1);
      yield* goTo(52);
      yield* go(4);
      yield* zigzag("RRR");
      say("Secret 2: more empty air.");
      yield* wand(1);
      say("That block shields me while I shoot the ghost.");
      yield* shootDown("ghost");
      say("Now the kiln, while its back is turned.");
      yield* until(() => !foe("kiln") || (foe("kiln").vx > 0 && foeCol(foe("kiln")) <= 13), 400);
      yield* wand(1);
      yield* fireball(1);
      yield* wait(20);
      yield* bridge(1);
      yield* bridge(1);
      yield* bridge(1);
      yield* bridge(1);
      yield* go(13);
      yield* climb(1);
      say("Secret 3: the right-hand wall.");
      yield* wand(1);
      yield* wand(1);
      yield* go(15);
      yield* go(14);
      say("Up to the key.");
      yield* zigzag("LR");
      yield* hop();
      yield* hop();
      yield* climb(-1);
      while (tile(13, 2) !== 0) yield* hop();
      yield* climb(1);
      yield* hop();
      say("And down to the door.");
      yield* go(13);
      yield* go(12);
      yield* go(11);
      yield* duckWand(1);
      yield* go(12);
      yield* go(13);
    },
    function* room12() {
      say("Room 12. Luring both ghosts to the left.");
      yield* wait(70);
      say("Under them, grabbing an extra life, then two fireballs.");
      yield* go(14);
      yield* shootDown("ghost");
      yield* shootDown("ghost");
      say("Secret 1: the floor.");
      yield* go(9);
      yield* duckWand(-1);
      yield* duckWand(-1);
      yield* go(8);
      yield* climb(1);
      yield* zigzag("RL");
      yield* bridge(1);
      say("Secret 2: the block under the beetle.");
      yield* dropFrom("beetle", 10);
      yield* hop();
      say("Up the outside to the top.");
      yield* zigzag("RRLRL");
      say("Breaking the block under the kiln.");
      yield* face(-1);
      yield* until(() => !foe("kiln") || (tile(10, 3) !== 0 && Math.abs(foe("kiln").x + foe("kiln").w / 2 - 336) < 10), 900);
      if (foe("kiln")) yield* wand(-1);
      yield* zigzag("LL");
      say("Secret 3: the ceiling.");
      yield* hop();
      yield* hop();
      yield* hop();
      say("Through the key, and home.");
      yield* go(7);
      yield* go(6);
      yield* go(4);
      yield* go(7);
      yield* bridge(1);
      yield* go(9);
      if (tile(10, 10) !== 0) yield* wand(1);
      yield* go(13);
    },
  ];

  function* route(room) {
    const { intro, moves } = routes[room + 1];
    say(`Room ${room + 1}. ${intro}`);
    yield* playMoves(moves);
  }

  return demo;
}
