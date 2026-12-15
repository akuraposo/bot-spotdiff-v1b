// The Alchemist's Twin Study — game state, HUD, markers and screens.
// Two near-identical painted panels; click either one to ring a difference
// on both. Six rooms, 5 -> 9 differences, hints, combos and a ticking clock.
import { ROOMS, PANEL } from './1-rooms.js';
import { drawPanel } from './2-draw-study.js';
import { DIFFS, diffAt, quadrantOf } from './3-differences.js';
import { attachInput } from './4-input.js';
import { sfx, toggleMute } from './5-audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  roomIdx: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  timeLeft: ROOMS[0].time, hints: 3, hintKey: null, hintUntil: 0, hintCooldownUntil: 0,
  mistakes: 0, totalFound: 0, screen: 'play', paused: false,
  cursor: { x: 302, y: 256, show: false },
  particles: [], floaters: [], wrongMarks: [], shakeUntil: 0,
  message: 'Click a difference on either painting!', messageUntil: 0,
  roomStars: [], startedAt: performance.now(), lastTickSecond: -1,
};
const room = () => ROOMS[game.roomIdx];
const left = () => room().diffs.length - game.found.size;

function say(msg, secs = 3) { game.message = msg; game.messageUntil = performance.now() / 1000 + secs; statusEl.textContent = msg; }

function loadRoom(idx, keepScore = true) {
  game.roomIdx = idx;
  game.found = new Set();
  game.combo = 0; game.hints = 3; game.hintKey = null;
  game.timeLeft = room().time;
  game.screen = 'play'; game.paused = false;
  game.particles = []; game.wrongMarks = []; game.floaters = [];
  if (!keepScore) { game.score = 0; game.mistakes = 0; game.totalFound = 0; game.roomStars = []; game.bestCombo = 0; }
  say(`${room().name} — find ${room().diffs.length} differences!`, 4);
}

function burst(px, py) {
  for (const ox of [PANEL.leftX, PANEL.rightX]) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 60 + Math.random() * 150;
      game.particles.push({
        x: ox + px, y: PANEL.y + py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.75, max: 0.75, hue: [45, 160, 330, 200][i % 4],
      });
    }
  }
}

game.mark = (px, py) => {
  if (game.screen !== 'play' || game.paused) return;
  const key = diffAt(room(), game.found, px, py);
  const now = performance.now() / 1000;
  if (key) {
    game.found.add(key);
    game.totalFound++;
    game.combo++; game.bestCombo = Math.max(game.bestCombo, game.combo);
    const pts = 100 + (game.combo - 1) * 40 + Math.max(0, Math.floor(game.timeLeft / 10));
    game.score += pts;
    if (game.hintKey === key) game.hintKey = null;
    burst(DIFFS[key].x, DIFFS[key].y);
    game.floaters.push({ x: PANEL.leftX + DIFFS[key].x, y: PANEL.y + DIFFS[key].y - 34, text: `+${pts}`, life: 1.1 });
    game.floaters.push({ x: PANEL.rightX + DIFFS[key].x, y: PANEL.y + DIFFS[key].y - 34, text: `+${pts}`, life: 1.1 });
    sfx.found(game.combo);
    say(left() ? `Found — ${DIFFS[key].label}! ${left()} to go.` : `Found — ${DIFFS[key].label}!`, 2.6);
    if (left() === 0) roomCleared();
  } else {
    game.mistakes++;
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 50);
    game.shakeUntil = now + 0.32;
    game.wrongMarks.push({ px, py, life: 0.7 });
    sfx.wrong();
    say('Not there — −5 seconds, combo lost!', 2.2);
    if (game.timeLeft <= 0) timeUp();
  }
};

game.hint = () => {
  const now = performance.now() / 1000;
  if (game.screen !== 'play' || game.paused) return;
  if (game.hints <= 0) { say('No hints left in this room!', 2); return; }
  if (now < game.hintCooldownUntil) { say('Hint is recharging…', 1.6); return; }
  const unfound = room().diffs.filter((k) => !game.found.has(k));
  if (!unfound.length) return;
  game.hintKey = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = now + 3;
  game.hintCooldownUntil = now + 8;
  game.hints--;
  game.score = Math.max(0, game.score - 30);
  sfx.hint();
  say('The lantern glows over one quarter… (−30 pts)', 2.6);
};

game.toggleMute = () => say(toggleMute() ? 'Sound off (M)' : 'Sound on (M)', 1.6);
game.togglePause = () => { if (game.screen === 'play') { game.paused = !game.paused; say(game.paused ? 'Paused' : 'Resumed', 1.5); } };
game.restartRoom = () => { loadRoom(game.roomIdx); say('Room restarted — fresh eyes!', 2.4); };
game.next = () => {
  if (game.screen === 'clear') {
    if (game.roomIdx + 1 < ROOMS.length) loadRoom(game.roomIdx + 1);
    else { game.screen = 'done'; sfx.win(); }
  } else if (game.screen === 'done' || game.screen === 'timeup') loadRoom(game.screen === 'done' ? 0 : game.roomIdx, game.screen !== 'done');
};

function roomCleared() {
  const frac = game.timeLeft / room().time;
  const stars = frac > 0.45 && game.mistakes === 0 ? 3 : frac > 0.2 ? 2 : 1;
  game.roomStars[game.roomIdx] = Math.max(game.roomStars[game.roomIdx] || 0, stars);
  game.score += Math.floor(game.timeLeft) * 5;
  game.screen = 'clear';
  sfx.clear();
  say('Room complete!', 4);
}
function timeUp() { game.screen = 'timeup'; sfx.lose(); say('Time up! The paintings blur…', 4); }

const BUTTONS = [
  { id: 'hint', x: 936, y: 642, w: 150, h: 54 },
  { id: 'pause', x: 1098, y: 642, w: 76, h: 54 },
  { id: 'restart', x: 1184, y: 642, w: 76, h: 54 },
];
game.clickUi = (sx, sy) => {
  if (game.screen === 'clear' || game.screen === 'done' || game.screen === 'timeup') {
    if (sx > 490 && sx < 790 && sy > 470 && sy < 540) game.next();
    return;
  }
  for (const b of BUTTONS) {
    if (sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h) {
      if (b.id === 'hint') game.hint();
      else if (b.id === 'pause') game.togglePause();
      else game.restartRoom();
    }
  }
};

// ---------- drawing ----------
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(str, x, y, size, colour, align = 'center', weight = 'bold', font = 'Georgia, serif') {
  c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = colour; c.fillText(str, x, y);
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function drawHud(now) {
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#241631'); g.addColorStop(1, '#150d20');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  // title block
  text('THE ALCHEMIST’S', 26, 28, 25, '#ffd98a', 'left');
  text('TWIN STUDY', 26, 60, 31, '#fff3d6', 'left');
  text(room().name, 26, 86, 16, '#cbb8e8', 'left', 'normal');
  // big counter pill
  const pulse = 1 + Math.sin(now * 3) * 0.012;
  c.save(); c.translate(640, 46); c.scale(pulse, pulse);
  rr(-252, -38, 504, 76, 38); c.fillStyle = '#3a2150'; c.fill();
  c.strokeStyle = '#e3b95c'; c.lineWidth = 3.5; rr(-252, -38, 504, 76, 38); c.stroke();
  text(`${left()} LEFT`, -128, 2, 52, '#ffd166');
  text('·', 0, 0, 44, '#cbb8e8');
  text(`${game.found.size} FOUND`, 138, 2, 40, '#8fe3c0');
  c.restore();
  // timer + score
  const low = game.timeLeft <= 30 && game.screen === 'play';
  text(`⏱ ${fmtTime(game.timeLeft)}`, 1254, 30, 36, low && Math.sin(now * 8) > 0 ? '#ff7a7a' : '#fff3d6', 'right');
  text(`SCORE ${game.score.toLocaleString()}`, 1254, 66, 22, '#ffd98a', 'right');
  if (game.combo >= 2) text(`🔥 COMBO ×${game.combo}`, 1254, 90, 17, '#ffb454', 'right');
  // time bar
  const frac = Math.max(0, game.timeLeft / room().time);
  rr(22, 96, 1236, 7, 3.5); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  rr(22, 96, 1236 * frac, 7, 3.5); c.fillStyle = low ? '#ff6b6b' : '#57c98a'; c.fill();
}

function drawMarkers(now) {
  for (const key of game.found) {
    const d = DIFFS[key];
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      const x = ox + d.x, y = PANEL.y + d.y, r = Math.max(26, d.r * 0.82);
      c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 9; c.stroke();
      c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#ffd166'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.8;
      c.setLineDash([7, 9]); c.lineDashOffset = -now * 26; c.stroke(); c.setLineDash([]);
      // check badge
      c.beginPath(); c.arc(x + r * 0.78, y - r * 0.78, 13, 0, 7); c.fillStyle = '#2fae72'; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + r * 0.78 - 6, y - r * 0.78);
      c.lineTo(x + r * 0.78 - 1.5, y - r * 0.78 + 5);
      c.lineTo(x + r * 0.78 + 6.5, y - r * 0.78 - 5);
      c.stroke();
    }
  }
  // hint quadrant glow
  if (game.hintKey && now < game.hintUntil) {
    const q = quadrantOf(game.hintKey);
    const a = 0.16 + 0.12 * Math.sin(now * 7);
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      rr(ox + q.x + 6, PANEL.y + q.y + 6, q.w - 12, q.h - 12, 16);
      c.fillStyle = `rgba(255,209,102,${a})`; c.fill();
      c.strokeStyle = 'rgba(255,209,102,0.95)'; c.lineWidth = 4; c.setLineDash([14, 10]);
      c.lineDashOffset = -now * 40; c.stroke(); c.setLineDash([]);
    }
    text('🏮 HINT', PANEL.leftX + q.x + q.w / 2, PANEL.y + q.y + 30, 24, '#ffe9a3');
    text('🏮 HINT', PANEL.rightX + q.x + q.w / 2, PANEL.y + q.y + 30, 24, '#ffe9a3');
  }
  // wrong marks
  for (const m of game.wrongMarks) {
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      const x = ox + m.px, y = PANEL.y + m.py, s = 17;
      c.strokeStyle = `rgba(255,90,90,${Math.min(1, m.life * 1.8)})`; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.stroke();
      c.beginPath(); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
    }
  }
  // keyboard / hover crosshair on both panels
  if (game.cursor.show && game.screen === 'play') {
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      const x = ox + game.cursor.x, y = PANEL.y + game.cursor.y;
      c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke();
      c.beginPath();
      c.moveTo(x - 26, y); c.lineTo(x - 9, y); c.moveTo(x + 9, y); c.lineTo(x + 26, y);
      c.moveTo(x, y - 26); c.lineTo(x, y - 9); c.moveTo(x, y + 9); c.lineTo(x, y + 26);
      c.stroke();
      c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fillStyle = '#ffd166'; c.fill();
    }
  }
}

function drawFooter(now) {
  // campaign progress
  text('CAMPAIGN', 26, 648, 15, '#cbb8e8', 'left');
  ROOMS.forEach((r, i) => {
    const x = 26 + i * 118, y = 664;
    const done = game.roomStars[i] > 0, cur = i === game.roomIdx;
    rr(x, y, 106, 40, 10);
    c.fillStyle = cur ? '#5a3678' : done ? '#274d3a' : 'rgba(255,255,255,0.07)'; c.fill();
    c.strokeStyle = cur ? '#ffd166' : 'rgba(255,255,255,0.25)'; c.lineWidth = cur ? 3 : 1.6;
    rr(x, y, 106, 40, 10); c.stroke();
    text(`${i + 1} ${done ? '★'.repeat(game.roomStars[i]) : r.diffs.length + ' diffs'}`, x + 53, y + 20, 16, cur ? '#fff3d6' : '#d8cdea');
  });
  // message line
  if (now < game.messageUntil || shot) {
    rr(240, 624, 680, 34, 17); c.fillStyle = 'rgba(58,33,80,0.92)'; c.fill();
    c.strokeStyle = 'rgba(227,185,92,0.7)'; c.lineWidth = 1.8; rr(240, 624, 680, 34, 17); c.stroke();
    text(game.message, 580, 642, 19, '#ffe9c4');
  }
  // buttons
  const hintReady = now >= game.hintCooldownUntil && game.hints > 0;
  const labels = [
    `🏮 HINT ×${game.hints}`, game.paused ? '▶' : '❚❚', '↻',
  ];
  BUTTONS.forEach((b, i) => {
    rr(b.x, b.y, b.w, b.h, 14);
    c.fillStyle = i === 0 ? (hintReady ? '#8a5a1e' : '#4a3a55') : '#3a2150'; c.fill();
    c.strokeStyle = i === 0 && hintReady ? '#ffd166' : 'rgba(255,255,255,0.35)'; c.lineWidth = 2.4;
    rr(b.x, b.y, b.w, b.h, 14); c.stroke();
    text(labels[i], b.x + b.w / 2, b.y + b.h / 2 + 1, i === 0 ? 23 : 26, '#fff3d6');
  });
  text('Click either painting · Arrows + Enter · H hint · P pause · R restart · M mute', 580, 713, 13.5, '#a58fc4', 'center', 'normal');
}

function overlayPanel(title, lines, button) {
  c.fillStyle = 'rgba(10,6,18,0.62)'; c.fillRect(0, 0, 1280, 720);
  rr(340, 168, 600, 392, 26); c.fillStyle = '#2c1a42'; c.fill();
  c.strokeStyle = '#e3b95c'; c.lineWidth = 4; rr(340, 168, 600, 392, 26); c.stroke();
  text(title, 640, 232, 46, '#ffd98a');
  lines.forEach((ln, i) => {
    const o = typeof ln === 'string' ? { text: ln } : ln;
    text(o.text, 640, 292 + i * 40, o.size || 25, o.colour || '#f3e9ff', 'center', o.weight || 'normal');
  });
  rr(490, 470, 300, 68, 34); c.fillStyle = '#8a5a1e'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(490, 470, 300, 68, 34); c.stroke();
  text(button, 640, 505, 27, '#fff3d6');
}

function draw(now) {
  drawHud(now);
  const shake = now < game.shakeUntil ? Math.sin(now * 70) * 6 : 0;
  const altered = new Set(room().diffs);
  drawPanel(c, PANEL.leftX + shake, PANEL.y, room(), new Set(), now);
  drawPanel(c, PANEL.rightX - shake, PANEL.y, room(), altered, now);
  if (game.screen === 'play' && game.timeLeft <= 30) {
    const a = 0.10 + 0.08 * Math.sin(now * 6);
    const vg = c.createRadialGradient(640, 360, 320, 640, 360, 780);
    vg.addColorStop(0, 'rgba(255,40,40,0)'); vg.addColorStop(1, `rgba(255,40,40,${a})`);
    c.fillStyle = vg; c.fillRect(0, 0, 1280, 720);
  }
  drawMarkers(now);
  // particles + floaters
  for (const p of game.particles) {
    c.globalAlpha = Math.max(0, p.life / p.max);
    c.beginPath(); c.arc(p.x, p.y, 4.2, 0, 7);
    c.fillStyle = `hsl(${p.hue} 95% 68%)`; c.fill();
  }
  c.globalAlpha = 1;
  for (const f of game.floaters) text(f.text, f.x, f.y, 30, '#ffd166');
  drawFooter(now);
  if (game.paused && game.screen === 'play') overlayPanel('❚❚ PAUSED', ['The candle waits for you.'], 'Press P to resume');
  if (game.screen === 'clear') {
    const stars = '★'.repeat(game.roomStars[game.roomIdx] || 1) + '☆'.repeat(3 - (game.roomStars[game.roomIdx] || 1));
    overlayPanel('✦ ROOM COMPLETE ✦', [
      { text: stars, size: 52, colour: '#ffd166', weight: 'bold' },
      `All ${room().diffs.length} differences found · ${fmtTime(game.timeLeft)} to spare`,
      `Score ${game.score.toLocaleString()} · Best combo ×${game.bestCombo}`,
      game.roomIdx + 1 < ROOMS.length ? `Next: ${ROOMS[game.roomIdx + 1].name}` : 'The final door opens…',
    ], game.roomIdx + 1 < ROOMS.length ? 'NEXT ROOM ▸  (N)' : 'FINISH ▸  (N)');
  }
  if (game.screen === 'timeup') {
    overlayPanel('⏱ TIME UP', [
      { text: `${game.found.size} of ${room().diffs.length} found in ${room().name}` },
      { text: 'The twin paintings blur back together…' },
      { text: `Score ${game.score.toLocaleString()}` },
    ], 'TRY AGAIN ↻  (N)');
  }
  if (game.screen === 'done') {
    const totalStars = game.roomStars.reduce((a, b) => a + (b || 0), 0);
    overlayPanel('🏆 MASTER OF TWINS 🏆', [
      { text: '★'.repeat(Math.min(18, totalStars)), size: 30, colour: '#ffd166', weight: 'bold' },
      { text: `All 6 rooms solved · ${game.totalFound} differences spotted` },
      { text: `Final score ${game.score.toLocaleString()} · Best combo ×${game.bestCombo} · ${game.mistakes} mistakes` },
      { text: 'The alchemist bows. The cat never woke up.' },
    ], 'PLAY AGAIN ↻  (N)');
  }
}

// ---------- shot modes (deterministic screenshots) ----------
function setupShot() {
  if (!shot) return false;
  game.cursor.show = false;
  if (shot === 'cover') {
    loadRoom(4); game.found = new Set(room().diffs.slice(0, 3));
    game.score = 1450; game.combo = 3; game.timeLeft = 84; game.hints = 2;
    say('Found — the moon changed phase! 5 to go.', 99);
  } else if (shot === 'greenhouse') {
    loadRoom(1); game.found = new Set(room().diffs.slice(0, 2));
    game.score = 620; game.combo = 2; game.timeLeft = 118;
    say('Two found — the blooms are hiding more…', 99);
  } else if (shot === 'hint') {
    loadRoom(5); game.found = new Set(room().diffs.slice(0, 3));
    game.score = 1980; game.combo = 4; game.timeLeft = 96; game.hints = 1;
    game.hintKey = room().diffs[5]; game.hintUntil = 1e9;
    say('The lantern glows over one quarter…', 99);
  } else if (shot === 'done') {
    loadRoom(5); game.found = new Set(room().diffs);
    game.roomStars = [3, 3, 2, 3, 2, 3]; game.totalFound = 42;
    game.score = 9840; game.bestCombo = 9; game.mistakes = 4;
    game.screen = 'done'; game.timeLeft = 73; say('Campaign complete — every twin spotted!', 99);
  }
  game.messageUntil = 1e9;
  return true;
}
const frozen = setupShot();
if (!frozen) loadRoom(0, false);
attachInput(canvas, game);
window.__game = game; // playtest hook
window.__rooms = ROOMS;

let last = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
  const now = frozen ? 2.4 : ts / 1000;
  if (!frozen && game.screen === 'play' && !game.paused) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec !== game.lastTickSecond && sec > 0) { game.lastTickSecond = sec; sfx.tick(); }
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeUp(); }
  }
  if (!frozen) {
    for (const p of game.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt; }
    game.particles = game.particles.filter((p) => p.life > 0);
    for (const f of game.floaters) { f.y -= 42 * dt; f.life -= dt; }
    game.floaters = game.floaters.filter((f) => f.life > 0);
    for (const m of game.wrongMarks) m.life -= dt;
    game.wrongMarks = game.wrongMarks.filter((m) => m.life > 0);
  }
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
