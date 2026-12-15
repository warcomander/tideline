// The dashboard on every edge: found/remain counter up top, the
// decision banner under it, drown forecast bottom-left, the priced
// YOUR CALL panel bottom-centre, campaign progress bottom-right, and
// the depth strip along the very bottom. Every number in the title
// is visible here, in the frame, without a click.

import { YOUR_CALL_PRICES } from './your-call-sandbag-hint-press-on.js';
import { forecastSentence, nextToDrown, splashWouldDrownNext } from './drown-forecast-next-zone-named.js';
import { tideSpeedForScene } from './campaign-state-and-scene-setup.js';
import { keeperIntentSentence } from './every-find-splashes-the-tide-higher.js';
import { driftForecast } from './drowned-differences-drift-and-surface.js';
import { secondsToBellToll } from './bell-toll-flashes-one-hiding-zone.js';

const INK = '#22304a';
const PAPER = '#fdf6e3';

function box(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawHudDashboard(ctx, state) {
  const found = state.differences.filter((d) => d.found).length;
  const total = state.differences.length;
  const remain = total - found;

  box(ctx, 14, 8, 400, 56, INK);
  text(ctx, 'TIDELINE', 28, 28, 27, '#ffd166');
  text(ctx, `Scene ${state.scene.index + 1}/72 · ${state.scene.title}`, 28, 52, 15, PAPER);

  box(ctx, 426, 8, 428, 56, INK);
  text(ctx, `FOUND ${found}/${total} · ${remain} REMAIN`, 640, 28, 27, '#ffffff', 'center');
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(640 - (total - 1) * 11 + i * 22, 52, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < found ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  box(ctx, 866, 8, 400, 56, INK);
  const held = state.elapsed < state.tideHeldUntil;
  text(ctx, state.campaign.zen ? 'ZEN TIDE' : `TIDE ${Math.round(state.tideLevel * 100)}%${held ? ' HELD' : ''}`, 1252, 28, 25, held ? '#7be0a3' : '#ffffff', 'right');
  text(ctx, `time ${formatClock(state.elapsed)} · par ${formatClock(state.scene.parSeconds)} · score ${state.score} · streak x${Math.min(5, 1 + Math.floor(state.streak / 3))}`, 1252, 52, 15, PAPER, 'right');

  // The decision sentence, word for word as the title says it.
  box(ctx, 14, 70, 1252, 42, '#14666b');
  text(ctx, 'EVERY FIND SPLASHES THE TIDE HIGHER — MARK THE LOW HIDING PLACES FIRST', 640, 92, 24, '#ffffff', 'center');

  // Drown forecast, bottom-left.
  box(ctx, 14, 526, 400, 162, INK);
  const forecast = nextToDrown(state.differences, state.tideLevel, 400, tideSpeedForScene(state.scene, state.campaign.zen) * (state.pressOn ? 1.35 : 1));
  text(ctx, `DROWN FORECAST · ${remain} STILL HIDING`, 28, 548, 17, '#7be0a3');
  const splashRisk = splashWouldDrownNext(state.differences, state.tideLevel, 400);
  wrapText(ctx, forecastSentence(forecast) + (splashRisk ? ` Your next find splashes ${splashRisk} under.` : ''), 28, 576, 372, 18, PAPER);
  const drift = driftForecast(state);
  wrapText(ctx, `${state.message} ${keeperIntentSentence(state)}${drift ? ` Drift forecast: ${drift.label} surfaces elsewhere in ${drift.seconds}s.` : ''} Bell tolls in ${secondsToBellToll(state)}s.`, 28, 632, 372, 14.5, '#ffd166');

  // YOUR CALL, bottom-centre: three priced buttons.
  box(ctx, 426, 526, 428, 162, INK);
  text(ctx, 'YOUR CALL', 640, 548, 19, '#ffd166', 'center');
  state.buttons = [
    { id: 'sandbag', x: 440, y: 566, w: 128, h: 104, fill: '#2e7d52', lines: ['SANDBAG', `-${YOUR_CALL_PRICES.sandbagPoints} pts`, `hold tide ${YOUR_CALL_PRICES.sandbagSeconds}s`, `${state.sandbags} left`] },
    { id: 'hint', x: 576, y: 566, w: 128, h: 104, fill: '#1d7a8c', lines: ['HINT', `-${YOUR_CALL_PRICES.hintPoints} pts`, 'ring one area', `${state.hints} left`] },
    { id: 'press-on', x: 712, y: 566, w: 128, h: 104, fill: state.pressOn ? '#b3541e' : '#c94f38', lines: ['PRESS ON', 'next find x3', 'tide +35% fast', state.pressOn ? 'ARMED' : 'risk it'] },
  ];
  for (const b of state.buttons) {
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = b.fill;
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    b.lines.forEach((lineText, i) => {
      text(ctx, lineText, b.x + b.w / 2, b.y + 24 + i * 22, i === 0 ? 19 : 15, '#ffffff', 'center');
    });
  }

  // Campaign progress, bottom-right: 72 scenes, stars banked.
  box(ctx, 866, 526, 400, 162, INK);
  const stars = state.campaign.stars.reduce((a, b) => a + b, 0);
  text(ctx, `CAMPAIGN · ${stars}/216 STARS`, 880, 548, 17, '#ffd166');
  for (let i = 0; i < 72; i++) {
    const cx = 892 + (i % 12) * 31;
    const cy = 568 + Math.floor(i / 12) * 19;
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fillStyle = i === state.scene.index ? '#e75480' : state.campaign.stars[i] ? '#2e7d52' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, String(i + 1), cx, cy + 0.5, 10.5, '#ffffff', 'center');
  }
  text(ctx, 'final: Scene 72 · raise the drowned bell', 880, 678, 15, PAPER);

  text(ctx, '12 HARBOURS x 6 TIDES · 72 SCENES · 840 DIFFERENCES · 14 CHANGE KINDS · 216 STARS · 12 KEEPERS · TWIN LOUPE 1.9x · ZEN + TIMED', 640, 706, 16, '#ffd166', 'center');
}

function wrapText(ctx, value, x, y, maxWidth, size, color) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = value.split(' ');
  let lineText = '';
  let ly = y;
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, ly);
      lineText = word;
      ly += size + 5;
    } else {
      lineText = trial;
    }
  }
  if (lineText) ctx.fillText(lineText, x, ly);
  return ly;
}
