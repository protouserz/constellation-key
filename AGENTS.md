# Developer guide

How Constellation Key is put together, and how to add rooms, enemies and items. It is written for people and for AI coding tools, many of which read `AGENTS.md` by themselves. For how to play, see [README.md](README.md).

## Quick start

There is nothing to install or build to play it: it is plain JavaScript modules drawing on a canvas.

```bash
python3 -m http.server 8765
```

Open <http://localhost:8765>. Edit a file, then reload the page. Opening `index.html` straight from disk doesn't work, because browsers block modules there.

## Files

| File | What it holds |
| --- | --- |
| `js/levels.js` | Every room: name, hint, time, secrets and map. **Start here to add rooms.** |
| `js/game.js` | The game: loading rooms, movement, wand, enemies, items, saving, menus, drawing order, input |
| `js/art.js` | All sprites, written as rows of letters, and the functions that draw them |
| `js/audio.js` | Sound effects |
| `js/music.js` | The songs, and which rooms use which |
| `js/controls.js` | The controls, their standard keys and the rules for changing them |
| `js/demo.js` | The self-playing demo: its moves for every room |
| `index.html`, `demo.html`, `css/style.css` | The two pages and their look |
| `Dockerfile`, `nginx.conf` | Hosting |
| `eslint.config.js` | Lint rules, for `npm run lint` |

## Add a room

Add an entry **at the end** of `LEVELS` in `js/levels.js`. That is all a room needs. This one is complete and can be finished:

```js
{
  name: "Quiet Ledge",
  hint: "Climb to the key. Something is hidden under it.",
  time: 120,
  secrets: [[0, 10], [9, 8]],
  map: [
    "################",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#.......FK.....#",
    "#.......===....#",
    "#..............#",
    "#P.....W.....D.#",
    "################",
  ],
},
```

Inserting a room in the middle, or reordering rooms, shifts everything after it. That breaks the demo and moves players' saved games to a different room.

### Map letters

| Letter | Meaning | Letter | Meaning |
| --- | --- | --- | --- |
| `#` | Cement: can't be broken | `W` | Snail (called `walker` in the code) |
| `=` | Orange stone: can be broken | `E` | Kiln: spits embers on sight |
| `.` | Empty | `R` | Beetle: charges on sight |
| `P` | Start | `S` | Spark: bounces around |
| `K` | Key | `G` | Ghost: drifts through orange stone |
| `D` | Door | `Y` | Moth (`flyer`) |
| `F` | Fire jar | `N` | Nest: makes sparks, can't be destroyed |
| `J` | Jewel | `C` | Clone: takes three hits |
| `B` | Bell: calls a fairy | `<` `>` `^` `v` | Statue firing that way: solid, can't be destroyed |
| `L` | Extra life | `h` `f` `b` `l` `t` | Hidden jewel, fire jar, bell, life or clock in empty air |
| `V` | Invisibility potion | `M` | Comet: a 3-damage fireball |
| `T` | Clock: freezes every enemy for 10 seconds | `t` | Hidden clock in empty air |
| `Q` | Eclipse King: the boss, takes six hits | | |

### Rules

- Rooms are from 16 x 12 to 32 x 24, and every row must be the same length. The screen resizes by itself.
- Put a border of `#` (or statues) around the room.
- Include exactly one `P`, one `K` and one `D`. **The game doesn't check this**, or warn about letters it doesn't know: those become empty space.
- Use `Q` once at most. The door stays sealed until the king falls. It hunts the hero as a clone does, so give it a way out of wherever it starts.
- `time` is in seconds. Each second left at the door is worth 10 points.
- `hint` shows on one line at the top for a few seconds, so keep it short.

### Secrets

`secrets` lists `[column, row]`, counted from 0 at the top left. Each is a money bag, unless you add a third value: `[7, 6, "potion"]`, `[12, 5, "comet"]` or `[4, 8, "clock"]`.

- On an outer wall `#`: that one brick becomes breakable, in two hits.
- On orange stone `=`: break the stone.
- On empty space `.`: the player makes a block there, then breaks it.

The game stops with a message in the browser console if a secret is somewhere impossible: on another letter, sealed in on all four sides, or listed twice.

### Designing for the hero

- A jump climbs one tile. To go higher, players build steps with the wand.
- They can build in any empty space, so a gap or a high ledge is never a barrier. Only cement is.
- Snails, kilns, beetles and clones fall when the block under them is broken, and the fall hurts them.
- Statue fire flies at head height sideways, so ducking or a block avoids it.
- Don't rely on the player arriving with fireballs. They keep whatever they had left, which may be none.

### Try your room without playing the ones before it

In the browser console on the game page, make a saved game for that room, then reload and choose **Continue**. `room` counts from 0, so room 17 is `16`:

```js
localStorage.setItem("constellation-key-save", JSON.stringify({ room: 16, score: 0, lives: 3, fairies: 0, fire: 0, comets: 0 }));
```

This replaces your own saved game in that browser. Play the room to the door at least once, and collect every secret, before sharing it.

## The demo

`demo.html` plays the game by pressing the standard keys. `demo.html?from=13` starts at room 13. New rooms are left out until you give the demo moves for them, so **adding a room at the end never breaks it**.

It replays exactly the same way each time, because enemy randomness is fixed for each room. The other side of that is that small changes can throw it off: moving a tile in an old room, changing the speed of the hero or an enemy, or adding a new `Math.random()` call during play.

**After changing `game.js` or an existing room, check the demo.** Let it run through the rooms you affected, then look at these in the console:

```js
__demo.deaths; // should be 0
__demo.log; // each room cleared, with secrets found and the total
```

### Add your room to the demo

In `js/demo.js`:

1. Add moves to `ROUTES`, under the room number (counted from 1).
2. Add a number to the end of `SEEDS`. Any will do; if an enemy keeps getting in the way, try another.
3. Add the fireballs the hero arrives with to the end of `CARRIED`, and the comets to the end of `CARRIED_COMETS`. They are only used when the demo starts at that room.

`SEEDS` sets how many rooms the demo plays, so don't skip a room. For the example room above, with `1` added to `SEEDS` and `0` to `CARRIED`:

```js
17: {
  intro: "A quiet one.",
  moves: "z> z< 20 z< 20 <1 >1 c> b> b> b> c> c> >2 <1 d> >1 f> >4",
},
```

| Move | Meaning |
| --- | --- |
| `>3` `<3` | Walk three columns right or left |
| `c>` `c<` | Climb one step, making the block if there isn't one |
| `b>` `b<` | Cross to the next column, filling the floor if it is missing |
| `z>` `z<` | Use the wand |
| `d>` `d<` | Use the wand while ducking: down and forward |
| `a>` `a<` | Use the wand at the top of a jump |
| `f>` `f<` | Shoot |
| `h` | Jump on the spot |
| `20` | Wait 20 frames |
| `RU12` | Hold keys for 12 frames: `L` `R` `U` `D` are the arrows, `Z` the wand, `X` fire |

### Lines the demo depends on

`demo.html` loads `game.js` as text and edits a few exact lines. If one changes, the demo stops with `Demo: game.js no longer contains ...` in the console. Update `instrument()` in `js/demo.js` to match. It looks for:

- `localStorage.setItem("constellation-key-high"`
- `  roomIndex = index;` in `loadRoom()`
- `  loadRoom(0);` followed by `  state = STATE.PLAY;` in `startGame()`
- `LEVELS.length - 1` in `update()`
- `function update() {`

`game.js` also has a `DEMO` flag, which keeps the demo away from saved games and custom keys.

## Add an enemy

1. **`js/game.js`**
   - `loadRoom()`: give it an unused map letter.
   - `makeEnemy()`: set its size and speed.
   - Write its `moveX(e)` function and call it from `updateEnemies()`. Touching the hero and being hit by fireballs are already handled there.
   - If it walks on blocks, add it to `WALKERS` so it falls when they break. `moveWalker()` is the simplest one to copy.
2. **`js/art.js`**: add its colours to `PAL`, its frames to `ART` under the same name, and its animation speed to `ANIM`. If it walks, add it to `GROUNDED` too.
3. **`js/demo.js`**: add its name to `NAMES` in `narrator()`, for the captions.
4. Add the letter to the list at the top of `js/levels.js`, to the table above, and describe the enemy in `README.md`.

The Eclipse King isn't a separate enemy: it is a clone with `boss: true`, so it shares the clone's moves and dodges. It thinks for itself, though: `kingMind()` decides what to do next, and `kingStep()` finds the cheapest way to the hero through the blocks. To change how willing it is to build, break or jump down, change the costs there. `callMinions()` summons helpers, `woundBoss()` and `bossFalls()` hold what happens as it weakens, and its numbers are the `BOSS_` constants.

## Add an item

1. **`js/game.js`**: give it a letter in `loadRoom()`, and say what it does in `collectItem()`.
2. **`js/art.js`**: add its picture to `ITEMS`, under the same name.

An item can also be hidden by using its name as the third value of a secret.

## Other changes

- **Sprites** are rows of letters, each a colour from `PAL`, with `.` for see-through. One letter is a 2 x 2 pixel square, so a tile is 16 x 16 letters. The dark outline is added for you.
- **Music:** `ROOM_THEMES` in `js/music.js` gives each song four rooms, and the last of those songs plays for the rest, except the final room, which has its own song, `eclipse`. Every bar needs one chord and the same number of steps. The format is explained at the top of the file. Note names use sharps, such as `A#4`.
- **Controls:** add an action to both `ACTIONS` and `DEFAULT_KEYS` in `js/controls.js`, and it appears in Settings. Then read it in `updatePlayer()` with `on(keys, "name")` for a held key or `on(pressed, "name")` for a single press. Players' saved custom keys reset, because their list no longer matches. For phones, add a button with `data-action="name"` to `index.html`.
- **Menus** are all in `menu()` in `js/game.js`. Each row has a label and what it runs.
- **Saved data** is in the browser's `localStorage`: `constellation-key-save`, `constellation-key-settings`, `constellation-key-high` and `constellation-key-rooms`. The last one holds how many rooms are cleared, with the best time and the secrets found in each. Secrets are remembered by position, so moving one means players have to find it again.

## Good to know

- Speeds and timers count steps, and `loop()` in `js/game.js` runs 60 steps a second on every screen. Put anything that affects play in `update()`, never in `draw()`.
- Positions are in pixels, and a tile is 32. `tx` and `ty` mean tile columns and rows.
- Tags such as `?v=menu1` on imports and links make browsers fetch a new copy. When you change a file, change its tag everywhere it is used. `music.js` and the stylesheet are each used in two places.
- Keep all art, names, rooms and music original. The game is inspired by Solomon's Key, but nothing should be copied from it.

## Before you share a change

1. Run `npm run lint`. It needs Node, and downloads ESLint the first time.
2. Play the part you changed, with no errors in the browser console.
3. Check the demo, as described above.
4. Update `README.md` if players would notice the change, and this file if developers would.

## Hosting

The `Dockerfile` serves the files with nginx on port 80. To try it locally:

```bash
docker build -t constellation-key .
docker run --rm -p 8080:80 constellation-key
```

The live site runs on Coolify. Every push to `main` goes live by itself, usually within a minute or two, so check your change before pushing. GitHub tells Coolify about each push through a webhook, listed under **Settings > Webhooks** in the repository. If the site doesn't update, look there under **Recent Deliveries**, or choose **Redeploy** in Coolify. A new file outside `js/` and `css/` must also be added to the `COPY` line in the `Dockerfile`.
