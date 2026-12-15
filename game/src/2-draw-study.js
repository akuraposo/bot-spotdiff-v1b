// Paints one panel of the twin study: a dense, warm vector interior.
// `altered` is the set of difference keys this panel applies (empty for the
// left/original panel, the room's diffs for the right panel). Everything is
// deterministic: a seeded generator is reset per panel so both sides match
// exactly except where an alteration says otherwise.
import { PANEL } from './1-rooms.js';

const W = PANEL.w, H = PANEL.h;
function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function star4(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, rad = i % 2 ? r * 0.32 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function bottle(c, x, base, w, h, liquid, shape) {
  c.fillStyle = 'rgba(220,240,255,0.20)';
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6;
  c.beginPath();
  if (shape === 0) { c.roundRect(x - w / 2, base - h, w, h, 5); }
  else if (shape === 1) { c.arc(x, base - w / 2, w / 2, 0, 7); c.rect(x - 4, base - h, 8, h - w / 2); }
  else { c.moveTo(x - w / 2, base); c.lineTo(x - 4, base - h); c.lineTo(x + 4, base - h); c.lineTo(x + w / 2, base); c.closePath(); }
  c.fill(); c.stroke();
  c.save(); c.clip();
  c.fillStyle = liquid; c.fillRect(x - w / 2, base - h * 0.52, w, h * 0.52);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - w / 2 + 3, base - h + 4, 4, h - 8);
  c.restore();
  c.fillStyle = '#b98a52'; c.fillRect(x - 4, base - h - 6, 8, 7);
}
const BOOK_COLOURS = ['#a63d40', '#2e6f6a', '#31518c', '#c98a2d', '#6b4470', '#4d7c3a', '#8c4a2f', '#3a6ea5'];
function bookRow(c, x, base, n, rand, skipIndex = -1) {
  let bx = x;
  for (let i = 0; i < n; i++) {
    const w = 13 + rand() * 7, h = 34 + rand() * 12;
    if (i !== skipIndex) {
      c.fillStyle = BOOK_COLOURS[(i * 3 + 1) % BOOK_COLOURS.length];
      rr(c, bx, base - h, w, h, 2); c.fill();
      c.fillStyle = 'rgba(255,230,170,0.85)';
      c.fillRect(bx + 2, base - h + 6, w - 4, 2.4); c.fillRect(bx + 2, base - 9, w - 4, 2.4);
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(bx + w - 3, base - h, 3, h);
    }
    bx += w + 2.5;
  }
  return bx;
}

export function drawPanel(c, ox, oy, room, altered, t) {
  const rand = rng(1234567);
  const alt = (k) => altered.has(k);
  c.save();
  c.translate(ox, oy);
  c.beginPath(); c.roundRect(0, 0, W, H, 14); c.clip();

  // --- wall, wallpaper motif, floor ---
  const wall = c.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, room.wall[0]); wall.addColorStop(1, room.wall[1]);
  c.fillStyle = wall; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,220,160,0.07)';
  for (let y = 26; y < 400; y += 44) for (let x = 22 + ((y / 44) % 2) * 22; x < W; x += 44) star4(c, x, y, 5, 'rgba(255,220,160,0.07)');
  c.fillStyle = room.floor; c.fillRect(0, 402, W, H - 402);
  c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 2;
  for (let x = -40; x < W + 40; x += 62) { c.beginPath(); c.moveTo(x, 402); c.lineTo(x - 26, H); c.stroke(); }
  c.beginPath(); c.moveTo(0, 402); c.lineTo(W, 402); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.30)'; c.fillRect(0, 392, W, 10);
  c.fillStyle = room.trim; c.fillRect(0, 390, W, 3);

  // room signature backdrop
  if (room.id === 'greenhouse') {
    c.strokeStyle = 'rgba(190,255,220,0.20)'; c.lineWidth = 3;
    for (let x = 0; x <= W; x += 100) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 60, 402); c.stroke(); }
    c.beginPath(); c.moveTo(0, 120); c.lineTo(W, 60); c.stroke();
    c.beginPath(); c.moveTo(0, 280); c.lineTo(W, 220); c.stroke();
  } else if (room.id === 'clocktower') {
    for (const [gx, gy, gr, sp] of [[150, 300, 44, 1], [452, 268, 34, -1], [70, 250, 26, 1]]) {
      c.save(); c.translate(gx, gy); c.rotate(t * 0.05 * sp);
      c.fillStyle = 'rgba(200,178,128,0.30)';
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-5, -gr - 8, 10, 14); }
      circ(c, 0, 0, gr, 'rgba(200,178,128,0.30)'); circ(c, 0, 0, gr * 0.45, room.wall[1]);
      c.restore();
    }
  } else if (room.id === 'library') {
    c.fillStyle = 'rgba(0,0,0,0.20)'; c.fillRect(0, 40, 26, 362); c.fillRect(W - 26, 40, 26, 362);
    for (let y = 90; y < 390; y += 62) { bookRow(c, 2, y, 2, rand); bookRow(c, W - 24, y, 2, rand); }
  } else if (room.id === 'observatory') {
    c.strokeStyle = 'rgba(170,190,255,0.35)'; c.lineWidth = 1.4;
    const pts = [[60, 250], [120, 220], [180, 258], [250, 226], [320, 262]];
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    pts.forEach(([x, y]) => star4(c, x, y, 6, 'rgba(220,230,255,0.8)'));
  } else if (room.id === 'kitchen') {
    for (const hx of [150, 205, 355]) {
      c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(hx, 0); c.lineTo(hx, 44); c.stroke();
      c.fillStyle = '#5d8a4a';
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(hx + (i % 3 - 1) * 9, 56 + Math.floor(i / 3) * 16, 7, 13, (i % 3 - 1) * 0.5, 0, 7); c.fill(); }
    }
  }

  // --- string lights ---
  c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(W / 2, 44, W, 6); c.stroke();
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, x = u * W, y = 6 + 38 * 2 * u * (1 - u) * 1.9;
    const glow = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
    circ(c, x, y + 7, 9, `rgba(255,190,90,${0.20 * glow})`);
    circ(c, x, y + 7, 4, i % 3 ? '#ffd98a' : '#ff9d7a');
  }

  // --- sign ---
  c.fillStyle = '#3a2417'; rr(c, 150, 40, 214, 30, 6); c.fill();
  c.strokeStyle = room.trim; c.lineWidth = 2; rr(c, 150, 40, 214, 30, 6); c.stroke();
  c.fillStyle = '#ffe3ae'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(room.sign, 257, 56);

  // --- portrait (picture diff) ---
  c.fillStyle = '#6e4a22'; rr(c, 28, 50, 76, 88, 6); c.fill();
  c.fillStyle = '#241a3d'; rr(c, 36, 58, 60, 72, 4); c.fill();
  c.strokeStyle = room.trim; c.lineWidth = 2; rr(c, 36, 58, 60, 72, 4); c.stroke();
  for (let i = 0; i < 8; i++) circ(c, 42 + rand() * 48, 64 + rand() * 60, 1.6, 'rgba(255,255,255,0.8)');
  if (alt('picture')) {
    circ(c, 66, 92, 17, '#f4e3b2'); circ(c, 76, 86, 14, '#241a3d');
  } else star4(c, 66, 92, 21, '#ffd166');

  // --- shelves: bottles + books (bottle/book diffs) ---
  for (const sy of [164, 226]) {
    c.fillStyle = '#4a2f1c'; c.fillRect(110, sy, 204, 9);
    c.fillStyle = '#6b452a'; c.fillRect(110, sy, 204, 3);
    c.fillStyle = '#33200f';
    c.beginPath(); c.moveTo(122, sy + 9); c.lineTo(122, sy + 24); c.lineTo(140, sy + 9); c.fill();
    c.beginPath(); c.moveTo(302, sy + 9); c.lineTo(302, sy + 24); c.lineTo(284, sy + 9); c.fill();
  }
  bottle(c, 138, 164, 30, 56, alt('bottle') ? '#e04fa0' : '#1fb6a6', 1);
  bottle(c, 172, 164, 22, 44, '#7a4fd0', 0);
  bottle(c, 196, 164, 20, 38, '#e08a2e', 2);
  bookRow(c, 214, 164, 6, rand, alt('book') ? 1 : -1);
  bottle(c, 132, 226, 24, 40, '#3a86d8', 0);
  bottle(c, 160, 226, 26, 48, '#57b24a', 1);
  bookRow(c, 182, 226, 5, rand);
  bottle(c, 292, 226, 22, 36, '#d84a4a', 2);
  // scrolls + hourglass on lower shelf end
  c.fillStyle = '#e8d5a8'; rr(c, 262, 214, 26, 9, 4); c.fill(); rr(c, 266, 204, 22, 9, 4); c.fill();

  // --- wall clock (clock diff) ---
  circ(c, 352, 112, 40, '#5a3d20'); circ(c, 352, 112, 34, '#f2e4c4');
  c.strokeStyle = '#8a6a35'; c.lineWidth = 2; c.beginPath(); c.arc(352, 112, 34, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = '#5a4630'; c.lineWidth = i % 3 ? 1.6 : 3;
    c.beginPath();
    c.moveTo(352 + Math.cos(a) * 28, 112 + Math.sin(a) * 28);
    c.lineTo(352 + Math.cos(a) * 32, 112 + Math.sin(a) * 32); c.stroke();
  }
  const [hh, mm] = alt('clock') ? [4.6, 35] : [10.17, 10];
  const ha = (hh / 12) * Math.PI * 2 - Math.PI / 2, ma = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#33241a'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(352, 112); c.lineTo(352 + Math.cos(ha) * 18, 112 + Math.sin(ha) * 18); c.stroke();
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(352, 112); c.lineTo(352 + Math.cos(ma) * 27, 112 + Math.sin(ma) * 27); c.stroke();
  circ(c, 352, 112, 4, '#a63d40');
  // pendulum
  const pa = Math.sin(t * 1.6) * 0.28;
  c.strokeStyle = '#c9973f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(352, 152); c.lineTo(352 + Math.sin(pa) * 34, 152 + Math.cos(pa) * 34); c.stroke();
  circ(c, 352 + Math.sin(pa) * 34, 152 + Math.cos(pa) * 34, 8, '#e3b95c');

  // --- arched window, moon + stars (moon/star diffs) ---
  c.save();
  c.beginPath();
  c.moveTo(428, 216); c.lineTo(428, 92); c.arc(500, 92, 72, Math.PI, 0); c.lineTo(572, 216); c.closePath();
  c.clip();
  const sky = c.createLinearGradient(0, 20, 0, 216);
  sky.addColorStop(0, room.sky[0]); sky.addColorStop(1, room.sky[1]);
  c.fillStyle = sky; c.fillRect(420, 10, 160, 216);
  for (let i = 0; i < 42; i++) circ(c, 432 + rand() * 136, 30 + rand() * 175, rand() * 1.8 + 0.6, 'rgba(255,255,255,0.85)');
  if (!alt('star')) star4(c, 452, 62, 13, '#fff3c4');
  circ(c, 500, 96, 34, 'rgba(255,240,190,0.18)');
  circ(c, 500, 96, 25, '#f7ead0');
  circ(c, 491, 88, 5, 'rgba(190,170,140,0.55)'); circ(c, 510, 106, 4, 'rgba(190,170,140,0.5)');
  if (alt('moon')) circ(c, 516, 88, 22, room.sky[0]);
  c.fillStyle = 'rgba(10,14,34,0.85)';
  c.beginPath(); c.moveTo(420, 216); c.quadraticCurveTo(470, 176, 520, 200); c.quadraticCurveTo(552, 214, 580, 202); c.lineTo(580, 216); c.fill();
  c.restore();
  c.strokeStyle = '#5a3d20'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(428, 216); c.lineTo(428, 92); c.arc(500, 92, 72, Math.PI, 0); c.lineTo(572, 216); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(500, 22); c.lineTo(500, 216); c.stroke();
  c.beginPath(); c.moveTo(428, 140); c.lineTo(572, 140); c.stroke();
  c.fillStyle = '#6b452a'; c.fillRect(418, 214, 164, 10);
  // tiny plant on the sill
  c.fillStyle = '#a65a38'; c.beginPath(); c.moveTo(442, 214); c.lineTo(462, 214); c.lineTo(458, 196); c.lineTo(446, 196); c.fill();
  c.strokeStyle = '#4d8a4a'; c.lineWidth = 3;
  for (const dx of [-8, 0, 8]) { c.beginPath(); c.moveTo(452, 198); c.quadraticCurveTo(452 + dx, 182, 452 + dx * 1.6, 172); c.stroke(); }

  // --- brass key on hook (key diff) ---
  circ(c, 398, 182, 5, '#8a6a35');
  if (!alt('key')) {
    c.strokeStyle = '#e3b95c'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(398, 198, 10, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(398, 208); c.lineTo(398, 234); c.stroke();
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(398, 226); c.lineTo(410, 226); c.stroke();
    c.beginPath(); c.moveTo(398, 234); c.lineTo(408, 234); c.stroke();
  }

  // --- moon-phase tapestry + wall sconce (pure decor, identical twins) ---
  c.fillStyle = '#2c2150'; rr(c, 128, 252, 128, 84, 8); c.fill();
  c.strokeStyle = room.trim; c.lineWidth = 2.4; rr(c, 128, 252, 128, 84, 8); c.stroke();
  c.fillStyle = '#6b452a'; c.fillRect(122, 246, 140, 7);
  for (let i = 0; i < 5; i++) {
    const mx = 152 + i * 21, my = 284;
    circ(c, mx, my, 8.5, '#f4e3b2');
    if (i !== 2) circ(c, mx + (i < 2 ? 5 - i * 2 : -(i - 2) * 3), my - 1, 7.5, '#2c2150');
  }
  c.fillStyle = '#cbb8e8'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center';
  c.fillText('· phases ·', 192, 318);
  for (const fx of [140, 244]) { c.fillStyle = '#8a5a1e'; c.fillRect(fx, 336, 3, 14); }
  // sconce with a steady flame, left wall
  c.fillStyle = '#8a6a35'; c.fillRect(60, 252, 7, 34);
  c.beginPath(); c.ellipse(63, 252, 15, 6, 0, 0, 7); c.fill();
  circ(c, 63, 236, 22, 'rgba(255,180,80,0.18)');
  c.fillStyle = '#ffb454';
  c.beginPath(); c.ellipse(63 + Math.sin(t * 7) * 1.4, 238, 6, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#fff0c0';
  c.beginPath(); c.ellipse(63, 242, 3, 6.5, 0, 0, 7); c.fill();

  // --- rug (rug diff) ---
  c.beginPath(); c.ellipse(302, 466, 238, 42, 0, 0, 7); c.fillStyle = '#6e2f3a'; c.fill();
  c.beginPath(); c.ellipse(302, 466, 218, 35, 0, 0, 7); c.fillStyle = '#84394a'; c.fill();
  c.beginPath(); c.ellipse(302, 466, 190, 28, 0, 0, 7); c.strokeStyle = 'rgba(255,220,170,0.5)'; c.lineWidth = 2; c.stroke();
  for (const dx of [196, 302, 408]) {
    c.save(); c.translate(dx, 466); c.rotate(Math.PI / 4);
    c.fillStyle = dx === 196 && alt('rug') ? '#1fb6a6' : '#e3b95c';
    c.fillRect(-11, -11, 22, 22);
    c.fillStyle = '#84394a'; c.fillRect(-5.5, -5.5, 11, 11);
    c.restore();
  }

  // --- globe (globe diff) ---
  c.fillStyle = '#4a2f1c'; c.fillRect(92, 386, 8, 52);
  c.beginPath(); c.ellipse(96, 442, 34, 8, 0, 0, 7); c.fill();
  c.save(); c.translate(96, 348); c.rotate(-0.32);
  circ(c, 0, 0, 40, '#2c5f8a');
  c.fillStyle = alt('globe') ? '#e08a2e' : '#57a85a';
  c.beginPath(); c.ellipse(-14, -12, 17, 11, 0.5, 0, 7); c.fill();
  c.beginPath(); c.ellipse(16, 14, 13, 9, -0.4, 0, 7); c.fill();
  c.beginPath(); c.ellipse(20, -18, 9, 7, 0.3, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.4;
  for (const ry of [-22, 0, 22]) { c.beginPath(); c.ellipse(0, ry, 39, 9, 0, 0, 7); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, 15, 40, 0, 0, 7); c.stroke();
  c.restore();
  c.strokeStyle = '#c9973f'; c.lineWidth = 3;
  c.beginPath(); c.arc(96, 348, 45, -0.6, 2.2); c.stroke();

  // --- table with flask, teapot, candle (flask/candle diffs) ---
  c.fillStyle = 'rgba(0,0,0,0.30)'; c.beginPath(); c.ellipse(310, 478, 150, 14, 0, 0, 7); c.fill();
  c.fillStyle = '#4a2f1c';
  c.fillRect(206, 364, 14, 108); c.fillRect(400, 364, 14, 108);
  c.fillStyle = '#6b452a'; rr(c, 188, 350, 244, 16, 4); c.fill();
  c.fillStyle = '#7d5533'; rr(c, 188, 350, 244, 6, 3); c.fill();
  c.fillStyle = '#54382a'; c.fillRect(206, 430, 208, 9);
  bookRow(c, 226, 430, 4, rand);
  // open spell book
  c.fillStyle = '#f0e2c0';
  c.beginPath(); c.moveTo(306, 350); c.quadraticCurveTo(330, 338, 356, 348); c.lineTo(356, 330); c.quadraticCurveTo(330, 320, 306, 332); c.fill();
  c.beginPath(); c.moveTo(306, 350); c.quadraticCurveTo(284, 338, 260, 348); c.lineTo(260, 330); c.quadraticCurveTo(284, 320, 306, 332); c.fill();
  c.strokeStyle = 'rgba(90,60,40,0.7)'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(268, 334 + i * 5); c.quadraticCurveTo(286, 328 + i * 5, 300, 336 + i * 5); c.stroke();
    c.beginPath(); c.moveTo(314, 336 + i * 5); c.quadraticCurveTo(330, 328 + i * 5, 348, 334 + i * 5); c.stroke();
  }
  star4(c, 330, 332, 6, '#a63d40');
  // flask
  const fx = 240, fb = 350;
  c.beginPath(); c.arc(fx, fb - 26, 27, 0, 7);
  c.fillStyle = 'rgba(220,240,255,0.16)'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = 'rgba(220,240,255,0.16)'; c.fillRect(fx - 7, fb - 78, 14, 30);
  c.strokeRect(fx - 7, fb - 78, 14, 30);
  c.save(); c.beginPath(); c.arc(fx, fb - 26, 25, 0, 7); c.clip();
  const level = alt('flask') ? fb - 22 : fb - 40;
  c.fillStyle = alt('flask') ? '#e08a2e' : '#1fb6a6';
  c.fillRect(fx - 27, level, 54, fb - level);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 7; i++) {
    const bx = fx - 16 + ((i * 11) % 32);
    const by = fb - 6 - ((t * 14 + i * 13) % Math.max(8, fb - level - 8));
    circ(c, bx, by, 2.4, 'rgba(255,255,255,0.75)');
  }
  c.restore();
  circ(c, fx - 10, fb - 40, 5, 'rgba(255,255,255,0.5)');
  // teapot + cup
  c.fillStyle = '#31518c'; c.beginPath(); c.ellipse(378, 334, 22, 16, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(358, 330); c.lineTo(342, 318); c.lineTo(356, 340); c.fill();
  c.strokeStyle = '#31518c'; c.lineWidth = 5;
  c.beginPath(); c.arc(400, 332, 10, -1.2, 1.2); c.stroke();
  circ(c, 378, 316, 5, '#e3b95c');
  c.fillStyle = '#e8eef4'; rr(c, 196, 338, 20, 12, 3); c.fill();
  c.fillStyle = '#6b4226'; c.fillRect(198, 340, 16, 4);
  // candle
  const cxp = 414;
  c.fillStyle = '#8a6a35'; c.beginPath(); c.ellipse(cxp, 350, 15, 5, 0, 0, 7); c.fill();
  c.fillStyle = '#f2e4c4'; rr(c, cxp - 7, 316, 14, 34, 3); c.fill();
  c.fillStyle = '#e0cda2'; rr(c, cxp - 7, 316, 5, 34, 3); c.fill();
  if (!alt('candle')) {
    const fl = Math.sin(t * 9) * 2.2;
    circ(c, cxp, 302, 26, 'rgba(255,180,80,0.20)');
    c.fillStyle = '#ffb454';
    c.beginPath(); c.ellipse(cxp + fl * 0.4, 304, 6.5, 13 + fl, fl * 0.04, 0, 7); c.fill();
    c.fillStyle = '#fff0c0';
    c.beginPath(); c.ellipse(cxp + fl * 0.4, 308, 3.2, 7, 0, 0, 7); c.fill();
  } else {
    c.strokeStyle = 'rgba(200,200,210,0.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cxp, 314);
    c.quadraticCurveTo(cxp + 7, 300, cxp - 3, 288 + Math.sin(t * 2) * 2); c.stroke();
  }
  c.fillStyle = '#33241a'; c.fillRect(cxp - 1, 310, 2, 7);

  // --- potted plant (flower diff) ---
  c.fillStyle = '#a65a38';
  c.beginPath(); c.moveTo(522, 448); c.lineTo(574, 448); c.lineTo(566, 402); c.lineTo(530, 402); c.fill();
  c.fillStyle = '#bc6a42'; c.fillRect(526, 394, 44, 12);
  c.strokeStyle = '#3f7a44'; c.lineWidth = 4; c.lineCap = 'round';
  for (const [dx, dy] of [[-26, -46], [-10, -66], [8, -72], [26, -50], [0, -40]]) {
    c.beginPath(); c.moveTo(548, 398); c.quadraticCurveTo(548 + dx * 0.5, 398 + dy * 0.6, 548 + dx, 398 + dy); c.stroke();
    c.fillStyle = '#57a85a';
    c.beginPath(); c.ellipse(548 + dx, 398 + dy, 13, 7, dx * 0.03, 0, 7); c.fill();
  }
  if (!alt('flower')) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      c.fillStyle = '#ef7fae';
      c.beginPath(); c.ellipse(548 + Math.cos(a) * 11, 356 + Math.sin(a) * 11, 9, 6, a, 0, 7); c.fill();
    }
    circ(c, 548, 356, 7, '#ffd166');
  } else {
    c.fillStyle = '#7ab648';
    c.beginPath(); c.ellipse(548, 360, 7, 12, 0, 0, 7); c.fill();
  }

  // --- floor book stack (stack diff) ---
  const stackN = alt('stack') ? 4 : 3;
  const stackCols = ['#31518c', '#a63d40', '#2e6f6a', '#c98a2d'];
  for (let i = 0; i < stackN; i++) {
    const w = 84 - i * 7, y = 476 - (i + 1) * 17;
    c.fillStyle = stackCols[i]; rr(c, 486 - w / 2 + (i % 2) * 5 - 2, y, w, 16, 3); c.fill();
    c.fillStyle = '#f0e2c0'; c.fillRect(486 - w / 2 + (i % 2) * 5 + 3, y + 3, w - 12, 10);
    c.fillStyle = 'rgba(255,230,170,0.9)'; c.fillRect(486 - w / 2 + (i % 2) * 5 - 2, y + 3, 5, 10);
  }
  // spectacles on the stack
  c.strokeStyle = '#e3b95c'; c.lineWidth = 2.2;
  c.beginPath(); c.arc(472, 476 - stackN * 17 - 4, 8, 0, 7); c.stroke();
  c.beginPath(); c.arc(492, 476 - stackN * 17 - 4, 8, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(480, 476 - stackN * 17 - 4); c.lineTo(484, 476 - stackN * 17 - 4); c.stroke();

  // --- sleeping cat (cat diff) ---
  const breathe = Math.sin(t * 1.8) * 1.6;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(330, 478, 74, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#e08a4a';
  c.beginPath(); c.ellipse(330, 456 + breathe * 0.3, 62, 27 + breathe, 0, 0, 7); c.fill();
  circ(c, 272, 448 + breathe * 0.3, 25, '#e89555');
  c.fillStyle = '#e08a4a';
  c.beginPath(); c.moveTo(254, 432); c.lineTo(258, 412); c.lineTo(272, 428); c.fill();
  c.beginPath(); c.moveTo(278, 426); c.lineTo(292, 410); c.lineTo(294, 432); c.fill();
  c.fillStyle = '#f4b8c1';
  c.beginPath(); c.moveTo(259, 428); c.lineTo(261, 418); c.lineTo(268, 427); c.fill();
  c.beginPath(); c.moveTo(284, 424); c.lineTo(290, 416); c.lineTo(291, 429); c.fill();
  // closed happy eyes + nose + whiskers
  c.strokeStyle = '#5a3420'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.arc(262, 448, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.beginPath(); c.arc(284, 448, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = '#d86a7a'; c.beginPath(); c.moveTo(269, 456); c.lineTo(277, 456); c.lineTo(273, 461); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(273 + s * 12, 456 + i * 3);
    c.lineTo(273 + s * 34, 452 + i * 5); c.stroke();
  }
  // back stripes (one vanishes when altered)
  c.strokeStyle = '#b45f28'; c.lineWidth = 6;
  const stripes = alt('cat') ? [318, 356] : [312, 334, 356];
  for (const sx of stripes) {
    c.beginPath(); c.moveTo(sx, 434 + breathe * 0.3);
    c.quadraticCurveTo(sx + 5, 452, sx, 468); c.stroke();
  }
  // tail curled around, striped tip
  c.strokeStyle = '#e08a4a'; c.lineWidth = 13;
  c.beginPath(); c.arc(352, 458, 48, 0.25, 1.65); c.stroke();
  c.strokeStyle = '#b45f28'; c.lineWidth = 13;
  c.beginPath(); c.arc(352, 458, 48, 1.32, 1.62); c.stroke();
  // front paws
  c.fillStyle = '#f0a05e';
  c.beginPath(); c.ellipse(292, 476, 17, 8, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(322, 478, 17, 8, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = 'bold 17px Georgia, serif'; c.textAlign = 'left';
  const zz = (t * 0.35) % 1;
  c.globalAlpha = 1 - zz;
  c.fillText('z', 300 + zz * 14, 424 - zz * 26);
  c.globalAlpha = 1;

  // --- room signature foreground ---
  if (room.id === 'observatory') {
    c.save(); c.translate(452, 330); c.rotate(-0.62);
    c.fillStyle = '#c9973f'; rr(c, -14, -92, 28, 104, 8); c.fill();
    c.fillStyle = '#8a6a35'; rr(c, -17, -98, 34, 16, 5); c.fill();
    c.fillStyle = '#31518c'; rr(c, -10, 8, 20, 26, 5); c.fill();
    c.restore();
    c.strokeStyle = '#5a4630'; c.lineWidth = 6; c.lineCap = 'round';
    for (const dx of [-30, 0, 34]) { c.beginPath(); c.moveTo(452, 338); c.lineTo(452 + dx, 404); c.stroke(); }
  } else if (room.id === 'kitchen') {
    c.fillStyle = '#2e2a33'; c.beginPath(); c.ellipse(120, 452, 44, 34, 0, 0, 7); c.fill();
    c.fillStyle = '#57b24a'; c.beginPath(); c.ellipse(120, 430, 38, 11, 0, 0, 7); c.fill();
    for (let i = 0; i < 5; i++) circ(c, 96 + i * 13, 428 - ((t * 10 + i * 7) % 9), 3.4, 'rgba(190,255,180,0.85)');
    c.strokeStyle = '#2e2a33'; c.lineWidth = 6;
    c.beginPath(); c.arc(120, 438, 46, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.fillStyle = '#ff9d4a';
    for (const dx of [-22, 0, 22]) {
      c.beginPath(); c.ellipse(120 + dx, 490, 9, 13 + Math.sin(t * 8 + dx) * 3, 0, 0, 7); c.fill();
    }
  } else if (room.id === 'greenhouse') {
    for (const px of [52, 150, 452]) {
      c.fillStyle = '#8a5a38'; c.beginPath();
      c.moveTo(px - 18, 472); c.lineTo(px + 18, 472); c.lineTo(px + 13, 442); c.lineTo(px - 13, 442); c.fill();
      c.fillStyle = '#4d9a52';
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.42;
        c.beginPath();
        c.ellipse(px + Math.cos(a) * 24, 442 + Math.sin(a) * 24, 16, 7, a, 0, 7); c.fill();
      }
    }
  } else if (room.id === 'study') {
    // owl on a perch, left of the window
    c.fillStyle = '#6b452a'; c.fillRect(392, 300, 6, 96);
    c.beginPath(); c.ellipse(395, 402, 26, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#7a5a8c'; c.beginPath(); c.ellipse(395, 272, 21, 27, 0, 0, 7); c.fill();
    c.fillStyle = '#a888bc'; c.beginPath(); c.ellipse(395, 282, 13, 17, 0, 0, 7); c.fill();
    circ(c, 387, 260, 8, '#fff'); circ(c, 403, 260, 8, '#fff');
    circ(c, 387, 260, 3.6, '#241a2e'); circ(c, 403, 260, 3.6, '#241a2e');
    c.fillStyle = '#e3a63c'; c.beginPath(); c.moveTo(390, 268); c.lineTo(400, 268); c.lineTo(395, 275); c.fill();
    c.fillStyle = '#7a5a8c';
    c.beginPath(); c.moveTo(378, 246); c.lineTo(384, 232); c.lineTo(390, 246); c.fill();
    c.beginPath(); c.moveTo(400, 246); c.lineTo(406, 232); c.lineTo(412, 246); c.fill();
  }

  // --- dust motes in candlelight ---
  for (let i = 0; i < 26; i++) {
    const mx = (i * 97 + t * 9) % W, my = (i * 61 + Math.sin(t + i) * 8 + 400) % 400;
    circ(c, mx, my, 1.7, 'rgba(255,225,170,0.35)');
  }
  // vignette
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  c.restore();

  // panel frame
  c.strokeStyle = room.trim; c.lineWidth = 4;
  c.beginPath(); c.roundRect(ox + 2, oy + 2, W - 4, H - 4, 13); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(ox - 3, oy - 3, W + 6, H + 6, 16); c.stroke();
}
