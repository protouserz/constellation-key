// Which keys do what, and how they are named on screen.

export const ACTIONS = {
  left: "MOVE LEFT",
  right: "MOVE RIGHT",
  jump: "JUMP",
  duck: "DUCK",
  wand: "WAND",
  fire: "FIREBALL",
  pause: "PAUSE",
  mute: "MUTE",
};

const DEFAULT_KEYS = {
  left: ["ArrowLeft", "KeyA"],
  right: ["ArrowRight", "KeyD"],
  jump: ["ArrowUp", "KeyW", "Space"],
  duck: ["ArrowDown", "KeyS"],
  wand: ["KeyZ", "KeyJ"],
  fire: ["KeyX", "KeyK"],
  pause: ["KeyP"],
  mute: ["KeyM"],
};

export const defaultKeys = () => structuredClone(DEFAULT_KEYS);

// Keys the menus or the browser need for themselves.
const RESERVED = /^(Escape|Enter|NumpadEnter|Tab|CapsLock|ContextMenu|F\d+|(Meta|Control|Alt)(Left|Right))$/;
export const canBind = (code) => Boolean(code) && !RESERVED.test(code);

// Saved keys are only used if every action has one and no key is shared.
export function validKeys(saved) {
  const lists = Object.keys(ACTIONS).map((action) => saved?.[action]);
  if (!lists.every((list) => Array.isArray(list) && list.length && list.every((c) => typeof c === "string" && canBind(c)))) return false;
  const all = lists.flat();
  return new Set(all).size === all.length;
}

// Gives an action a single new key. If that was another action's only key, the
// two swap, so nothing is ever left without one. Returns the action that swapped.
export function rebind(keys, action, code) {
  const old = keys[action][0];
  let swapped = null;
  for (const other of Object.keys(ACTIONS)) {
    if (other === action || !keys[other].includes(code)) continue;
    keys[other] = keys[other].filter((c) => c !== code);
    if (!keys[other].length) {
      keys[other] = [old];
      swapped = other;
    }
  }
  keys[action] = [code];
  return swapped;
}

// Keys are stored by position, so ask the browser what is printed on them.
let layout = null;
export const layoutReady = Promise.resolve(globalThis.navigator?.keyboard?.getLayoutMap?.())
  .then((map) => (layout = map ?? null))
  .catch(() => {});

const NAMES = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", ShiftLeft: "L SHIFT", ShiftRight: "R SHIFT", Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/" };

export function keyName(code) {
  const printed = layout?.get(code);
  if (printed?.trim()) return printed.toUpperCase();
  return NAMES[code] ?? code.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "NUM ").toUpperCase();
}

export const keyNames = (codes) => codes.map(keyName).join(" / ");
