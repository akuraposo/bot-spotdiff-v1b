// Room definitions for The Alchemist's Twin Study.
// Each room is one hand-drawn vector interior, painted twice side by side.
// `diffs` lists the alteration keys (see 3-differences.js) that the right
// panel applies; the count grows 5 -> 9 across the campaign.
export const PANEL = { w: 604, h: 512, y: 106, leftX: 22, rightX: 654 };

export const ROOMS = [
  {
    id: 'study', name: '1 · The Alchemist’s Study', time: 150,
    wall: ['#4a2c3d', '#2e1a28'], floor: '#5b3a26', trim: '#c9973f', accent: '#ffb454',
    sky: ['#1d2a52', '#0d1430'], sign: '✦ POTIONS & PROOFS ✦',
    diffs: ['moon', 'bottle', 'clock', 'flower', 'cat'],
  },
  {
    id: 'greenhouse', name: '2 · The Glass Greenhouse', time: 160,
    wall: ['#1f4638', '#122b22'], floor: '#4c3626', trim: '#8fd0a8', accent: '#ffd166',
    sky: ['#274b63', '#10222e'], sign: '✿ NIGHT BLOOMS ✿',
    diffs: ['moon', 'book', 'flask', 'flower', 'key', 'stack'],
  },
  {
    id: 'observatory', name: '3 · The Observatory', time: 170,
    wall: ['#2c2a55', '#191737'], floor: '#3d2c4e', trim: '#9db4ff', accent: '#ffe9a3',
    sky: ['#141c4d', '#070b26'], sign: '☾ STAR CHARTS ☽',
    diffs: ['star', 'bottle', 'clock', 'picture', 'globe', 'cat', 'key'],
  },
  {
    id: 'kitchen', name: '4 · The Potion Kitchen', time: 180,
    wall: ['#5a3220', '#38200f'], floor: '#66402a', trim: '#e0a458', accent: '#ffcf87',
    sky: ['#33244d', '#170f2b'], sign: '♨ BREW · SIMMER · TASTE ♨',
    diffs: ['moon', 'book', 'flask', 'candle', 'flower', 'stack', 'rug'],
  },
  {
    id: 'library', name: '5 · The Twin Library', time: 200,
    wall: ['#3d2b4f', '#241735'], floor: '#54382a', trim: '#d4a24e', accent: '#ffd98a',
    sky: ['#1d2a52', '#0d1430'], sign: '❦ QUIET, PLEASE ❦',
    diffs: ['moon', 'bottle', 'book', 'clock', 'flask', 'globe', 'cat', 'flower'],
  },
  {
    id: 'clocktower', name: '6 · The Clock Tower', time: 210,
    wall: ['#333d4d', '#1d242f'], floor: '#4a3626', trim: '#c8b280', accent: '#ffe2a8',
    sky: ['#1a2b4d', '#0a1226'], sign: '◷ MIND THE BELLS ◷',
    diffs: ['star', 'bottle', 'clock', 'picture', 'candle', 'key', 'stack', 'rug', 'cat'],
  },
];
