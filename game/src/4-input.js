// Pointer + keyboard input. Translates screen events into panel-local
// coordinates and game intents; the game logic lives in 6-main.js.
import { PANEL } from './1-rooms.js';

export function attachInput(canvas, game) {
  function toPanel(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (1280 / rect.width);
    const y = (ev.clientY - rect.top) * (720 / rect.height);
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      if (x >= ox && x <= ox + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
        return { px: x - ox, py: y - PANEL.y };
      }
    }
    return { px: null, py: null, sx: x, sy: y };
  }
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toPanel(ev);
    if (p.px !== null) game.mark(p.px, p.py);
    else game.clickUi(p.sx, p.sy);
  });
  canvas.addEventListener('pointermove', (ev) => {
    const p = toPanel(ev);
    if (p.px !== null) { game.cursor.x = p.px; game.cursor.y = p.py; game.cursor.show = true; }
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    const step = ev.shiftKey ? 42 : 18;
    if (k.startsWith('Arrow')) {
      ev.preventDefault();
      game.cursor.show = true;
      if (k === 'ArrowLeft') game.cursor.x -= step;
      if (k === 'ArrowRight') game.cursor.x += step;
      if (k === 'ArrowUp') game.cursor.y -= step;
      if (k === 'ArrowDown') game.cursor.y += step;
      game.cursor.x = Math.max(8, Math.min(PANEL.w - 8, game.cursor.x));
      game.cursor.y = Math.max(8, Math.min(PANEL.h - 8, game.cursor.y));
    } else if (k === 'Enter' || k === ' ') { ev.preventDefault(); game.mark(game.cursor.x, game.cursor.y); }
    else if (k === 'h' || k === 'H') game.hint();
    else if (k === 'p' || k === 'P' || k === 'Escape') game.togglePause();
    else if (k === 'r' || k === 'R') game.restartRoom();
    else if (k === 'n' || k === 'N') game.next();
    else if (k === 'm' || k === 'M') game.toggleMute();
  });
}
