// TIDELINE: mark every change before the rising tide drowns its
// hiding place — or pay to hold the water back. Twelve harbours, six
// tides, sixty painted scenes, 840 differences, nine change
// kinds, 216 stars, and a drowned bell to raise at scene seventy-two.
// Every find splashes the tide higher: mark the low hiding places
// first, before your own success drowns them.

import { newCampaignState, startScene, tideSpeedForScene } from './campaign-state-and-scene-setup.js';
import { drawBackdrop, drawFoundRings, drawTownElements } from './painted-town-panel-renderer.js';
import { differenceIsDrowned, drawRisingTide } from './rising-tide-drowns-hiding-places.js';
import { drawHudDashboard } from './hud-dashboard-all-edges.js';
import { drawCompleteScreen, drawFinaleScreen, drawHowScreen, drawPauseOverlay, drawTitleScreen } from './title-codex-raised-bell-finale.js';
import { hintRingsOneHidingPlace, pressOnTriplesNextFind, sandbagHoldsTheTide, YOUR_CALL_PRICES } from './your-call-sandbag-hint-press-on.js';
import { scoreAFind, starsForScene, wrongClickFeedsTheTide } from './combo-streak-splash-and-score.js';
import { drawTwinLoupe } from './twin-loupe-underwater-zoom.js';
import { buttonAtPoint, nearestDifference, panelLocalPoint } from './keyboard-mouse-touch-clicks.js';
import { bellForSceneComplete, buzzForWrongClick, chimeForDryFind, ensureHarbourAudio, splashForDrownedFind } from './webaudio-bell-splash-chime.js';
import { shotStateFor } from './deterministic-shot-states-for-screenshots.js';
import { everyFindSplashesTheTideHigher, keeperThrowsFreeSandbag } from './every-find-splashes-the-tide-higher.js';
import { DRIFT_EVERY_SECONDS, driftDrownedDifference } from './drowned-differences-drift-and-surface.js';
import { BELL_TOLL_EVERY_SECONDS, bellTollFlashesOneZone } from './bell-toll-flashes-one-hiding-zone.js';

const canvas = document.getElementById('tideline');
const ctx = canvas.getContext('2d');
const campaign = newCampaignState();
let state = startScene(campaign, 0);
state.screen = 'title';
let mouse = { inside: false, localX: 0, localY: 0 };
let loupeHeld = false;
let lastTime = performance.now();

const PANELS = {
  left: { x: 14, y: 118, w: 600, h: 400, scale: 1 },
  right: { x: 666, y: 118, w: 600, h: 400, scale: 1 },
};
state.panelRects = PANELS;

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const shotState = shotStateFor(campaign, shot);
  if (shotState) {
    state = shotState;
    state.panelRects = PANELS;
    if (!state.screen) state.screen = 'play';
    if (shot !== 'finale') state.screen = 'play';
  }
}

function drawPanel(panel, elements, time) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 16);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  drawBackdrop(ctx, state.scene, 600, 400, time);
  drawTownElements(ctx, elements, time);
  if (state.scene.tide.rain) drawRain(time);
  drawRisingTide(ctx, state.tideLevel, 600, 400, time, state.elapsed < state.tideHeldUntil);
  drawFoundRings(ctx, state.differences, time);
  if (state.hintTarget && state.elapsed < state.hintUntil) {
    ctx.beginPath();
    ctx.ellipse(state.hintTarget.x, state.hintTarget.y - 14, 58, 46, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#e75480';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawParticles();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 16);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawRain(time) {
  ctx.strokeStyle = 'rgba(220,240,250,0.55)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 60; i++) {
    const rx = ((i * 61 + Math.floor(time * 0.25)) % 620) - 10;
    const ry = ((i * 97 + Math.floor(time * 0.45)) % 400);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 15);
    ctx.stroke();
  }
}

function drawParticles() {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / 0.8);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function burst(x, y, color) {
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    state.particles.push({ x, y, vx: Math.cos(a) * (40 + (i % 5) * 16), vy: Math.sin(a) * 60 - 30, r: 2.6 + (i % 3), color, age: 0 });
  }
}

function drawScenePair(dimAlpha, time = performance.now()) {
  drawPanel(PANELS.left, state.elements, time);
  drawPanel(PANELS.right, state.rightElements, time);
  if (dimAlpha) {
    ctx.fillStyle = `rgba(18,38,58,${dimAlpha})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function render(time) {
  ctx.fillStyle = '#12263a';
  ctx.fillRect(0, 0, 1280, 720);
  const shakeX = state.shake > 0 ? Math.sin(time * 0.09) * 5 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  if (state.screen === 'title') {
    drawTitleScreen(ctx, state, (dim) => drawScenePair(0, time));
  } else if (state.screen === 'how') {
    drawHowScreen(ctx, state);
  } else if (state.screen === 'complete') {
    drawCompleteScreen(ctx, state, starsForScene(state), () => drawScenePair(0, time));
  } else if (state.screen === 'finale') {
    drawFinaleScreen(ctx, state, () => drawScenePair(0, time));
  } else {
    drawHudDashboard(ctx, state);
    drawScenePair(0, time);
    const loupeMouse = state.forceLoupe || (loupeHeld ? mouse : null);
    if (loupeMouse && loupeMouse.inside) {
      drawTwinLoupe(ctx, state, (panel) => {
        drawPanel(panel, panel === PANELS.left ? state.elements : state.rightElements, time);
      }, loupeMouse);
    }
    if (state.paused) drawPauseOverlay(ctx, state);
  }
  ctx.restore();
}

function update(dt) {
  if (state.screen !== 'play' || state.paused || state.finished || shot) return;
  state.elapsed += dt;
  const held = state.elapsed < state.tideHeldUntil;
  if (!held) {
    const boost = state.pressOn ? YOUR_CALL_PRICES.pressOnTideBoost : 1;
    state.tideLevel = Math.min(1, state.tideLevel + tideSpeedForScene(state.scene, campaign.zen) * boost * dt);
    keeperThrowsFreeSandbag(state);
  }
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < 0.85);
  state.shake = Math.max(0, state.shake - dt * 2.4);
  state.driftClock += dt;
  if (state.driftClock >= DRIFT_EVERY_SECONDS) {
    state.driftClock = 0;
    driftDrownedDifference(state);
  }
  state.bellClock += dt;
  if (state.bellClock >= BELL_TOLL_EVERY_SECONDS) {
    state.bellClock = 0;
    bellTollFlashesOneZone(state);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function finishSceneIfComplete() {
  if (state.differences.some((d) => !d.found)) return;
  state.finished = true;
  const stars = starsForScene(state);
  campaign.stars[state.scene.index] = Math.max(campaign.stars[state.scene.index], stars);
  campaign.campaignScore += state.score;
  bellForSceneComplete();
  state.screen = state.scene.index >= 71 ? 'finale' : 'complete';
}

function handleButton(id) {
  ensureHarbourAudio(campaign.muted);
  if (id === 'play' || id === 'play-again') {
    state = startScene(campaign, 0);
    state.panelRects = PANELS;
    state.screen = 'play';
  } else if (id === 'zen') {
    campaign.zen = !campaign.zen;
  } else if (id === 'how') {
    state.screen = 'how';
  } else if (id === 'back-title') {
    state.screen = 'title';
  } else if (id === 'next-scene') {
    if (state.scene.index >= 71) {
      state.screen = 'finale';
    } else {
      state = startScene(campaign, state.scene.index + 1);
      state.panelRects = PANELS;
      state.screen = 'play';
    }
  } else if (id === 'resume') {
    state.paused = false;
  } else if (id === 'sandbag') {
    sandbagHoldsTheTide(state);
  } else if (id === 'hint') {
    hintRingsOneHidingPlace(state);
  } else if (id === 'press-on') {
    pressOnTriplesNextFind(state);
  }
}

canvas.addEventListener('pointerdown', (event) => {
  ensureHarbourAudio(campaign.muted);
  const point = panelLocalPoint(state, event.clientX, event.clientY, canvas.getBoundingClientRect());
  const button = buttonAtPoint(state, point.x, point.y);
  if (button && (state.screen !== 'play' || point.y > 520)) {
    handleButton(button.id);
    return;
  }
  if (state.screen !== 'play' || state.paused || state.finished) return;
  if (!point.side) return;
  const hit = nearestDifference(state, point.localX, point.localY);
  if (hit) {
    hit.found = true;
    const drowned = differenceIsDrowned(hit, state.tideLevel, 400);
    scoreAFind(state, hit, drowned);
    everyFindSplashesTheTideHigher(state);
    keeperThrowsFreeSandbag(state);
    burst(hit.x, hit.y - 14, drowned ? '#7fd4e8' : '#ffd166');
    if (drowned) splashForDrownedFind(); else chimeForDryFind(state.streak);
    finishSceneIfComplete();
  } else {
    wrongClickFeedsTheTide(state);
    state.shake = 1;
    buzzForWrongClick();
  }
});

canvas.addEventListener('pointermove', (event) => {
  const point = panelLocalPoint(state, event.clientX, event.clientY, canvas.getBoundingClientRect());
  mouse = { inside: Boolean(point.side), localX: point.localX, localY: point.localY };
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift' || key === 'l') loupeHeld = true;
  if (state.screen !== 'play') return;
  if (key === 'h') hintRingsOneHidingPlace(state);
  if (key === 'b') sandbagHoldsTheTide(state);
  if (key === 'x') pressOnTriplesNextFind(state);
  if (key === 'p' || key === 'escape') state.paused = !state.paused;
  if (key === 'm') campaign.muted = !campaign.muted;
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift' || key === 'l') loupeHeld = false;
});

// Test hook for the wintest: exposes state without changing play.
window.__tideline = {
  get state() { return state; },
  get campaign() { return campaign; },
};
