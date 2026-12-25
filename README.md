# Constellation Key

A browser puzzle-platformer inspired by **Solomon's Key**. Play as a wizard who creates and destroys stone to reach each room's key, then the open door.

## Play

```bash
python3 -m http.server 8765
```

Open [http://localhost:8765](http://localhost:8765). To watch the game play itself, open [demo.html](http://localhost:8765/demo.html), or `demo.html?from=13` to start at a later room.

Want to add rooms or change the game? See the [developer guide](AGENTS.md).

## Start screen

- **Start game** begins at room 1. If you have a saved game further on, it asks before replacing it.
- **Continue** picks up at the start of the last room you reached. The game saves by itself, in your browser, each time you enter a room or lose a life. After a game over you can continue from the same room with three lives, but your score goes back to zero.
- **Settings** changes the key for any control and turns the sound on or off. Choose a control, then press its new key. The new key replaces all of that control's old ones.

Pausing also opens a menu, with Settings and a way back to the start screen.

## Controls

These are the standard keys. You can change them in Settings.

| Action | Keys |
| --- | --- |
| Move | Arrow keys or A / D |
| Jump | Up, W, or Space |
| Duck | Down or S |
| Wand (create / destroy stone) | Z or J |
| Fireball | X or K |
| Pause | P or Esc |
| Mute music and sound | M |
| Menus | Up / Down, then Enter, or click |

Standing, the wand affects the space in front of you. Ducking, it affects the space below and in front, so you can extend a ledge as you walk. Jump into orange stone twice to break it. Gray cement cannot be changed, apart from secret bricks.

## Secrets

Every room hides money bags worth 2,000 points each, and some hide a potion or a comet instead. Some are inside orange stone. Some are in empty air: make a block there, then break it. Others are behind an outer wall brick. Ordinary walls never break, but a secret brick cracks on the first hit, from the wand or a jump from below, and opens on the second.

- **Invisibility potion:** for 10 seconds enemies can't see you. Kilns, beetles and clones stop attacking on sight, and hunters head for the last place they saw you. Touching one still costs a life, and statues keep firing.
- **Comet:** a fireball that does 3 damage. One is enough for a clone, and it can go through up to three ordinary enemies. It is fired before your ordinary fireballs.

## Bigger rooms

Rooms 13 to 16 grow from 20 x 15 up to 32 x 24 tiles, twice the usual width and height. The screen grows to show the whole room.

## Enemies

Fireballs defeat most enemies. Snails, kilns and beetles walk on blocks, so breaking the block under one makes it fall, and the fall defeats it.

- **Kiln:** when it sees you ahead on its row, it stops, glows and spits an ember. Duck under it, or put a block in the way.
- **Beetle:** when it sees you ahead on its row, it paws the ground and charges until it reaches a wall or an edge. Jump it, or put a block in the way.
- **Statue** (rooms 13 to 16): a stone head that fires sideways, up or down on a steady beat. Its mouth glows just before each shot. Nothing destroys it, but a block stops its fireballs, and you can duck under the sideways ones. It is solid, so you can stand on it.
- **Clone** (room 10, then rooms 13 to 16, with two at once in 15 and 16): your own shadow. It can do everything you can: jump, duck, build and break blocks, and shoot. It carries two fireballs, which slowly refill, and likes to break into a tunnel a few tiles away and fire along it. It jumps or blocks your fireballs, leaps off a block you try to break, and mends cracked blocks before crossing them. After a dodge it needs about a second before it can dodge again, so bait it, then strike. It takes three hits, from fireballs, falls or a mix. After each hit it is dazed for a moment and can't hurt you.

## Goal

In every room, collect the key, then enter the door before the timer runs out. Touching a demon costs a life. Fire jars store limited fireballs. Bells call fairies; ten fairies grant an extra life.
