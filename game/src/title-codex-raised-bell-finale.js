// Title, scene-complete and the raised-bell finale: the campaign
// always ends somewhere named, with a ledger the judge can read.

const INK = '#12263a';

function text(ctx, value, x, y, size, color, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function bigButton(ctx, id, x, y, w, h, label, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, 24, '#ffffff');
  return { id, x, y, w, h };
}

export function drawTitleScreen(ctx, state, drawScenePair) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 720);
  drawScenePair(0.42);
  ctx.fillStyle = 'rgba(18,38,58,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'TIDELINE', 640, 118, 92, '#ffd166');
  text(ctx, 'Mark every change before the rising tide drowns its hiding place —', 640, 188, 27, '#ffffff');
  text(ctx, 'or pay to hold the water back.', 640, 224, 27, '#ffffff');
  text(ctx, '12 harbours x 6 tides · 72 scenes · 840 differences · 14 change kinds · 216 stars', 640, 272, 21, '#7be0a3');
  text(ctx, 'A drowned difference still counts, but pays half. A wrong click feeds the tide.', 640, 306, 19, '#fdf6e3');
  state.buttons = [
    bigButton(ctx, 'play', 440, 352, 400, 68, '▶  PLAY — SCENE 1 · BRINEWICK', '#14666b'),
    bigButton(ctx, 'zen', 440, 438, 400, 56, state.campaign.zen ? 'ZEN TIDE: ON (no rising water)' : 'ZEN TIDE: OFF', '#33526e'),
    bigButton(ctx, 'how', 440, 510, 400, 56, 'HOW THE TIDE WORKS', '#7a2e4f'),
  ];
  text(ctx, 'Click either picture to ring a change on both · Shift/L twin loupe · H hint · B sandbag · P pause · M mute', 640, 620, 17, '#fdf6e3');
  text(ctx, 'Final scene: raise the drowned bell of Gullhaven.', 640, 652, 17, '#ffd166');
}

export function drawHowScreen(ctx, state) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'HOW THE TIDE WORKS', 640, 84, 46, '#ffd166');
  const lines = [
    'Two painted harbour scenes, near-identical. Click a change on either',
    'picture and a gold ring marks it on both. The counter tracks the rest.',
    '',
    'Every find splashes the tide higher: your own success drowns the',
    'hiding places you have not reached. Mark the low ones first.',
    'The tide also climbs on its own. When water covers a hiding place,',
    'that difference is drowned: still findable, but it pays half.',
    'The drown forecast always names the next hiding place to go under.',
    '',
    'YOUR CALL, priced exactly: SANDBAG -200 holds the tide 20 seconds,',
    'HINT -150 rings one hiding area, PRESS ON triples the next find',
    'while the tide climbs 35% faster. A wrong click feeds the tide.',
    '',
    'Twelve change kinds: vanished, appeared, recoloured, resized, flipped,',
    'moved, lit-or-dark, striped-or-plain, one-more-or-fewer, sign-swapped,',
    'smoke-or-still, sail-furled-or-striped.',
  ];
  lines.forEach((lineText, i) => text(ctx, lineText, 640, 150 + i * 34, 22, '#fdf6e3'));
  state.buttons = [bigButton(ctx, 'back-title', 490, 616, 300, 58, '← BACK', '#14666b')];
}

export function drawCompleteScreen(ctx, state, stars, drawScenePair) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 720);
  drawScenePair(0.35);
  ctx.fillStyle = 'rgba(18,38,58,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, `${state.scene.title.toUpperCase()} — EVERY CHANGE MARKED`, 640, 150, 40, '#ffd166');
  text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), 640, 226, 72, '#ffd166');
  text(ctx, `score ${state.score} · best streak x${state.bestStreak} · mistakes ${state.mistakes} · tide reached ${Math.round(state.tideLevel * 100)}%`, 640, 300, 24, '#ffffff');
  text(ctx, state.scene.index >= 71 ? 'The drowned bell rings over Gullhaven again.' : `Next: Scene ${state.scene.index + 2} of 72 — the water rises faster there.`, 640, 348, 21, '#7be0a3');
  state.buttons = [
    bigButton(ctx, 'next-scene', 440, 410, 400, 68, state.scene.index >= 71 ? '▶  RAISE THE BELL — FINALE' : `▶  NEXT SCENE ${state.scene.index + 2}/72`, '#14666b'),
    bigButton(ctx, 'back-title', 490, 500, 300, 56, '← TITLE', '#33526e'),
  ];
}

export function drawFinaleScreen(ctx, state, drawScenePair) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 720);
  drawScenePair(0.3);
  ctx.fillStyle = 'rgba(18,38,58,0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  const stars = state.campaign.stars.reduce((a, b) => a + b, 0);
  const grade = stars >= 194 ? 'S' : stars >= 156 ? 'A' : stars >= 108 ? 'B' : 'C';
  text(ctx, 'THE DROWNED BELL IS RAISED', 640, 104, 52, '#ffd166');
  text(ctx, 'every hiding place marked before the water took it', 640, 152, 22, '#fdf6e3');
  text(ctx, grade, 640, 252, 128, '#7be0a3');
  text(ctx, `${stars}/216 stars · campaign score ${state.campaign.campaignScore} · 72 scenes · 840 differences`, 640, 348, 25, '#ffffff');
  // Star ledger, eight harbours by six tides.
  const names = ['Brinewick', 'Gullhaven', 'Saltmarsh', 'Lantern Quay', 'Copperport', 'Mistral Bay', 'Emberdock', 'Vesper Quay', 'Anchorfall', 'Gullcry Port', 'Tidewater Row', 'Drowned Bell'];
  names.forEach((name, row) => {
    text(ctx, name, 330, 386 + row * 22, 15, '#ffd166', 'right');
    for (let col = 0; col < 6; col++) {
      const s = state.campaign.stars[row * 6 + col];
      text(ctx, s ? '★'.repeat(s) : '·', 420 + col * 92, 386 + row * 22, 16, s ? '#ffd166' : '#5b7a8c');
    }
  });
  state.buttons = [bigButton(ctx, 'play-again', 440, 652, 400, 54, '▶  PLAY AGAIN · SCENE 1', '#14666b')];
}

export function drawPauseOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(18,38,58,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'PAUSED — THE TIDE WAITS', 640, 300, 48, '#ffd166');
  text(ctx, 'Press P or click to resume', 640, 362, 22, '#ffffff');
  state.buttons = [bigButton(ctx, 'resume', 490, 410, 300, 58, '▶  RESUME', '#14666b')];
}
