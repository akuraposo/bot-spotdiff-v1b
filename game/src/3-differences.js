// The difference catalogue: every alteration the right panel can apply.
// x/y are panel-local coordinates (panel is 604x512); r is the click radius.
// Kinds mix vanishing, recolouring, shifting, counting and pattern swaps so
// no single scanning trick finds them all.
export const DIFFS = {
  moon:    { x: 500, y: 96,  r: 40, label: 'the moon changed phase' },
  star:    { x: 452, y: 62,  r: 30, label: 'a bright star vanished' },
  bottle:  { x: 138, y: 128, r: 34, label: 'a potion changed colour' },
  book:    { x: 238, y: 158, r: 34, label: 'a book is missing' },
  clock:   { x: 352, y: 112,  r: 42, label: 'the clock tells another time' },
  picture: { x: 66,  y: 92,  r: 40, label: 'the portrait symbol swapped' },
  flask:   { x: 240, y: 322, r: 42, label: 'the flask drained lower' },
  candle:  { x: 414, y: 316, r: 36, label: 'a candle went out' },
  globe:   { x: 96,  y: 348, r: 44, label: 'a continent changed colour' },
  flower:  { x: 548, y: 358, r: 38, label: 'a bloom opened / closed' },
  key:     { x: 398, y: 212, r: 32, label: 'the brass key is gone' },
  stack:   { x: 486, y: 448, r: 42, label: 'the book stack grew' },
  rug:     { x: 196, y: 466, r: 40, label: 'the rug diamond changed' },
  cat:     { x: 330, y: 452, r: 48, label: 'the cat lost a stripe' },
};

// Nearest unfound difference to a panel-local point, or null.
export function diffAt(room, found, px, py) {
  let best = null, bestD = Infinity;
  for (const key of room.diffs) {
    if (found.has(key)) continue;
    const d = DIFFS[key];
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r + 16 && dist < bestD) { best = key; bestD = dist; }
  }
  return best;
}

// Which quadrant (for hints) a difference lives in.
export function quadrantOf(key) {
  const d = DIFFS[key];
  return { x: d.x < 302 ? 0 : 302, y: d.y < 256 ? 0 : 256, w: 302, h: 256 };
}
