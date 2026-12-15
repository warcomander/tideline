// The painted town: layered sky, hills, rooftops, market street, quay
// and harbour water, every element drawn with outline, shadow and a
// lit window or two. Scenes worth studying, differences hidden by
// design inside a real place — not icons floating on shelves.

const INK = '#22304a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function shape(ctx, fill, strokeWidth = 2.4) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = strokeWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill, strokeWidth = 2.2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  shape(ctx, fill, strokeWidth);
}

function line(ctx, x1, y1, x2, y2, color, width = 2.4) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function drawBackdrop(ctx, scene, w, h, time) {
  const [top, mid, low] = scene.tide.sky;
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, top);
  sky.addColorStop(0.55, mid);
  sky.addColorStop(1, low);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun or moon with a soft halo, placed by the tide of day.
  const sunX = w * 0.78;
  const sunY = h * scene.tide.sunY;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 74);
  halo.addColorStop(0, scene.tide.dark > 0.2 ? 'rgba(244,241,222,0.55)' : 'rgba(255,243,176,0.75)');
  halo.addColorStop(1, 'rgba(255,243,176,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 80, sunY - 80, 160, 160);
  ellipse(ctx, sunX, sunY, 21, 21, scene.tide.sun, 2.6);
  if (scene.tide.dark > 0.2) {
    ellipse(ctx, sunX - 8, sunY - 5, 4, 4, '#ddd8c4', 0.8);
    ellipse(ctx, sunX + 6, sunY + 7, 3, 3, '#ddd8c4', 0.8);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 46; i++) {
      const sx = ((i * 137) % 590) + 5;
      const sy = ((i * 89) % 150) + 6;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(time * 0.001 + i));
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }

  // Distant headland hills behind the rooftops.
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.quadraticCurveTo(90, 138, 190, 188);
  ctx.quadraticCurveTo(300, 128, 420, 184);
  ctx.quadraticCurveTo(520, 142, 600, 196);
  ctx.lineTo(600, 252);
  ctx.lineTo(0, 252);
  ctx.closePath();
  shape(ctx, scene.tide.dark > 0.2 ? '#2c4a5e' : '#7fb069', 2.2);
  ctx.beginPath();
  ctx.moveTo(0, 232);
  ctx.quadraticCurveTo(160, 178, 330, 220);
  ctx.quadraticCurveTo(470, 186, 600, 226);
  ctx.lineTo(600, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  shape(ctx, scene.tide.dark > 0.2 ? '#23404f' : '#5d9455', 2);

  // Market street and stone quay.
  ctx.fillStyle = scene.tide.dark > 0.2 ? '#4a4238' : '#d9b98a';
  ctx.fillRect(0, 250, w, 88);
  ctx.strokeStyle = 'rgba(34,48,74,0.25)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) line(ctx, i * 72 - 20, 338, i * 72 + 26, 252, 'rgba(34,48,74,0.22)', 1.6);
  line(ctx, 0, 296, w, 296, 'rgba(34,48,74,0.28)', 1.8);
  ctx.fillStyle = scene.tide.dark > 0.2 ? '#3d3830' : '#c9a876';
  ctx.fillRect(0, 330, w, 10);
  line(ctx, 0, 330, w, 330, INK, 2.6);

  // Harbour water with moving light streaks.
  const sea = ctx.createLinearGradient(0, 338, 0, h);
  sea.addColorStop(0, scene.tide.dark > 0.2 ? '#1d4e5f' : '#2a9d8f');
  sea.addColorStop(1, scene.tide.dark > 0.2 ? '#123240' : '#1d7a8c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, w, h - 340);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const wy = 350 + (i % 4) * 13;
    const wx = ((i * 83 + Math.sin(time * 0.0012 + i) * 7) % 560) + 12;
    line(ctx, wx, wy, wx + 24 + (i % 3) * 9, wy, 'rgba(255,255,255,0.45)', 2);
  }
}

function drawCloud(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  ellipse(ctx, 0, 0, 30, 15, el.color, 2);
  ellipse(ctx, -20, 5, 20, 11, el.color, 2);
  ellipse(ctx, 21, 5, 22, 12, el.color, 2);
  ctx.restore();
}

function drawGull(ctx, el, time) {
  const flap = Math.sin(time * 0.006 + el.id * 1.7) * 5;
  ctx.save();
  ctx.translate(el.x + el.dx, el.y + Math.sin(time * 0.002 + el.id) * 3);
  ctx.scale(el.s * el.flip, el.s);
  ctx.beginPath();
  ctx.moveTo(-17, flap);
  ctx.quadraticCurveTo(-7, -7, 0, 0);
  ctx.quadraticCurveTo(8, -8, 18, flap - 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-17, flap);
  ctx.quadraticCurveTo(-7, -7, 0, 0);
  ctx.quadraticCurveTo(8, -8, 18, flap - 2);
  ctx.strokeStyle = el.color;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ellipse(ctx, 1, 1, 6.5, 3.6, el.color, 1.8);
  ctx.restore();
}

function drawLighthouse(ctx, el, time) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  if (el.lit) {
    const beam = ctx.createLinearGradient(0, -104, 150, -70);
    beam.addColorStop(0, 'rgba(255,240,170,0.55)');
    beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -106);
    ctx.lineTo(155, -128 + Math.sin(time * 0.0009) * 16);
    ctx.lineTo(155, -66 + Math.sin(time * 0.0009) * 16);
    ctx.closePath();
    ctx.fill();
  }
  // Rocky headland.
  ctx.beginPath();
  ctx.moveTo(-34, 58);
  ctx.lineTo(-16, 34);
  ctx.lineTo(18, 34);
  ctx.lineTo(36, 58);
  ctx.closePath();
  shape(ctx, '#6b7a8d');
  // Striped tower.
  for (let i = 0; i < 5; i++) {
    const y0 = 36 - i * 27;
    const w0 = 17 - i * 1.6;
    ctx.beginPath();
    ctx.moveTo(-w0, y0);
    ctx.lineTo(w0, y0);
    ctx.lineTo(w0 - 1.6, y0 - 27);
    ctx.lineTo(-w0 + 1.6, y0 - 27);
    ctx.closePath();
    shape(ctx, i % 2 ? '#fdf6e3' : el.color);
  }
  rr(ctx, -13, -116, 26, 20, 3);
  shape(ctx, el.lit ? '#ffe98a' : '#b8c9c4');
  ctx.beginPath();
  ctx.moveTo(-17, -116);
  ctx.lineTo(0, -136);
  ctx.lineTo(17, -116);
  ctx.closePath();
  shape(ctx, INK);
  rr(ctx, -5, 12, 10, 24, 4);
  shape(ctx, INK, 1.8);
  ctx.restore();
}

function drawClocktower(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  rr(ctx, -17, -58, 34, 104, 3);
  shape(ctx, '#f4ead2');
  ctx.beginPath();
  ctx.moveTo(-23, -58);
  ctx.lineTo(0, -96);
  ctx.lineTo(23, -58);
  ctx.closePath();
  shape(ctx, el.color);
  ellipse(ctx, 0, -38, 14.5, 14.5, el.lit ? '#ffe98a' : '#fdf6e3', 2.6);
  const hourAngle = (el.variant / 12) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 0, -38, Math.cos(hourAngle) * 8, -38 + Math.sin(hourAngle) * 8, INK, 3);
  line(ctx, 0, -38, 3, -48, INK, 2.2);
  rr(ctx, -7, 18, 14, 28, 6);
  shape(ctx, '#7a2e2e', 2);
  rr(ctx, -6, -14, 12, 16, 2);
  shape(ctx, el.lit ? '#ffd166' : '#8fb8c9', 2);
  ctx.restore();
}

const SIGN_GLYPHS = ['fish', 'loaf', 'anchor', 'bell', 'key', 'star'];

function drawSignGlyph(ctx, kind, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (kind === 'fish') {
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(14, -5); ctx.lineTo(14, 5); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-5, -1, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'loaf') {
    ctx.beginPath(); ctx.ellipse(0, 1, 10, 6, 0, Math.PI, 0); ctx.closePath(); ctx.stroke();
    line(ctx, -5, -3, -2, 1, color, 2); line(ctx, 1, -4, 4, 0, color, 2);
  } else if (kind === 'anchor') {
    line(ctx, 0, -8, 0, 8, color, 2.6); line(ctx, -6, -3, 6, -3, color, 2.4);
    ctx.beginPath(); ctx.arc(0, 3, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  } else if (kind === 'bell') {
    ctx.beginPath(); ctx.moveTo(-7, 7); ctx.quadraticCurveTo(-7, -6, 0, -8); ctx.quadraticCurveTo(7, -6, 7, 7); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 10, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'key') {
    ctx.beginPath(); ctx.arc(-6, 0, 5, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -1, 0, 12, 0, color, 2.6); line(ctx, 8, 0, 8, 5, color, 2.4); line(ctx, 12, 0, 12, 6, color, 2.4);
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 4.4 : 10;
      const px = Math.cos(a) * r; const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

function drawHouse(ctx, el, time) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  const w = 68;
  const h = 92 + (el.variant % 3) * 12;
  // Chimney smoke curls when the hearth is lit.
  if (el.smoke) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const drift = Math.sin(time * 0.0016 + i * 2 + el.id) * 3;
      ctx.beginPath();
      ctx.ellipse(20 + drift + i * 3, -h - 26 - i * 13, 6 + i * 2.4, 4.6 + i * 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  rr(ctx, 14, -h - 18, 13, 24, 2);
  shape(ctx, '#9c6644', 2);
  // Walls with a soft side shade.
  rr(ctx, -w / 2, -h, w, h + 14, 3);
  shape(ctx, el.color);
  ctx.fillStyle = 'rgba(34,48,74,0.10)';
  ctx.fillRect(w / 2 - 13, -h, 13, h + 14);
  // Roof with ridge tiles.
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 7, -h + 4);
  ctx.lineTo(0, -h - 30);
  ctx.lineTo(w / 2 + 7, -h + 4);
  ctx.closePath();
  shape(ctx, el.roof);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    line(ctx, -w / 2 + i * 4, -h + 2 - i * 6, w / 2 - i * 4, -h + 2 - i * 6, 'rgba(255,255,255,0.30)', 1.5);
  }
  // Windows: two up, two down, some lamplit, flower boxes below.
  const winY = [-h + 22, -h + 52];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const wx = col === 0 ? -24 : 10;
      const litWin = el.lit && (row + col + el.variant) % 2 === 0;
      rr(ctx, wx, winY[row], 15, 19, 2);
      shape(ctx, litWin ? '#ffd166' : '#a8d8e8', 2);
      line(ctx, wx + 7.5, winY[row], wx + 7.5, winY[row] + 19, INK, 1.4);
      line(ctx, wx, winY[row] + 9.5, wx + 15, winY[row] + 9.5, INK, 1.4);
      if (row === 1) {
        rr(ctx, wx - 2, winY[row] + 20, 19, 6, 2);
        shape(ctx, '#7a4a21', 1.6);
        for (let f = 0; f < 4; f++) ellipse(ctx, wx + 2 + f * 5, winY[row] + 19, 2.6, 2.6, el.flowers, 0.8);
      }
    }
  }
  // Shop awning, hanging sign and door.
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-30 + i * 10, -16);
    ctx.lineTo(-20 + i * 10, -16);
    ctx.lineTo(-17 + i * 10, -4);
    ctx.lineTo(-27 + i * 10, -4);
    ctx.closePath();
    shape(ctx, i % 2 ? '#fdf6e3' : el.awning, 1.5);
  }
  line(ctx, 30, -34, 42, -34, INK, 2.4);
  rr(ctx, 33, -34, 19, 19, 3);
  shape(ctx, '#fdf6e3', 2);
  ctx.save();
  ctx.translate(42.5, -24.5);
  ctx.scale(0.72, 0.72);
  drawSignGlyph(ctx, SIGN_GLYPHS[el.sign % 6], el.roof);
  ctx.restore();
  rr(ctx, -9, -2, 18, 16, 7);
  shape(ctx, el.door, 2);
  ellipse(ctx, 5, 6, 1.8, 1.8, '#ffd166', 0.8);
  ctx.restore();
}

function drawStall(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  line(ctx, -30, 0, -30, -44, '#7a4a21', 4);
  line(ctx, 30, 0, 30, -44, '#7a4a21', 4);
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-38 + i * 11, -58);
    ctx.lineTo(-27 + i * 11, -58);
    ctx.lineTo(-24 + i * 11, -42);
    ctx.lineTo(-35 + i * 11, -42);
    ctx.closePath();
    shape(ctx, i % 2 ? '#fdf6e3' : el.color, 1.6);
  }
  rr(ctx, -34, -20, 68, 20, 3);
  shape(ctx, '#b07a45', 2.2);
  const goods = ['#8fb8c9', '#e9a13b', '#ffd166'][el.variant % 3];
  for (let i = 0; i < el.count + 2; i++) {
    ellipse(ctx, -26 + i * 10.5, -24 - (i % 2) * 4, 5.4, 4.4, i % 3 ? goods : '#c94f38', 1.5);
  }
  ctx.restore();
}

function drawLamp(ctx, el, time) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  if (el.lit) {
    const glow = ctx.createRadialGradient(0, -56, 2, 0, -56, 34);
    glow.addColorStop(0, 'rgba(255,217,102,0.65)');
    glow.addColorStop(1, 'rgba(255,217,102,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-36, -92, 72, 72);
  }
  line(ctx, 0, 0, 0, -48, el.color, 4.4);
  ctx.beginPath();
  ctx.moveTo(-9, -48);
  ctx.lineTo(9, -48);
  ctx.lineTo(6, -66);
  ctx.lineTo(-6, -66);
  ctx.closePath();
  shape(ctx, el.lit ? '#ffe98a' : '#b8c9c4', 2.2);
  ctx.beginPath();
  ctx.moveTo(-12, -66);
  ctx.lineTo(0, -76);
  ctx.lineTo(12, -66);
  ctx.closePath();
  shape(ctx, el.color, 2);
  ellipse(ctx, 0, 1, 9, 3.4, el.color, 1.8);
  ctx.restore();
}

function drawCrates(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  for (let i = 0; i < el.count; i++) {
    const cx = (i % 2) * 24 - 14;
    const cy = -Math.floor(i / 2) * 21;
    rr(ctx, cx - 13, cy - 20, 26, 20, 2);
    shape(ctx, el.color, 2.2);
    line(ctx, cx - 13, cy - 20, cx + 13, cy, 'rgba(34,48,74,0.45)', 1.8);
    line(ctx, cx + 13, cy - 20, cx - 13, cy, 'rgba(34,48,74,0.45)', 1.8);
  }
  ellipse(ctx, 22, -4, 10, 12, '#9c6644', 2);
  line(ctx, 13, -10, 31, -10, INK, 1.8);
  line(ctx, 13, 2, 31, 2, INK, 1.8);
  ctx.restore();
}

function drawCat(ctx, el, time) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s * el.flip, el.s);
  const tail = Math.sin(time * 0.003 + el.id) * 4;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-26, -16 + tail, -22, -28 + tail);
  ctx.strokeStyle = el.color;
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, 0, -9, 17, 10, el.color, 2.2);
  ellipse(ctx, 15, -17, 9.5, 8.5, el.color, 2.2);
  ctx.beginPath();
  ctx.moveTo(8, -23); ctx.lineTo(10, -32); ctx.lineTo(15, -25); ctx.closePath();
  shape(ctx, el.color, 1.8);
  ctx.beginPath();
  ctx.moveTo(17, -25); ctx.lineTo(22, -32); ctx.lineTo(23, -22); ctx.closePath();
  shape(ctx, el.color, 1.8);
  ellipse(ctx, 12, -18, 1.6, 2.2, INK, 0.6);
  ellipse(ctx, 19, -18, 1.6, 2.2, INK, 0.6);
  line(ctx, -8, 0, -8, -6, INK, 3);
  line(ctx, 9, 0, 9, -6, INK, 3);
  ctx.restore();
}

function drawBoat(ctx, el, time) {
  ctx.save();
  const bob = Math.sin(time * 0.0018 + el.id * 2.1) * 2.4;
  ctx.translate(el.x + el.dx, el.y + bob);
  ctx.scale(el.s * el.flip, el.s);
  ctx.rotate(Math.sin(time * 0.0014 + el.id) * 0.02);
  // Mast, striped sail and pennant flag.
  line(ctx, 0, -8, 0, -74, '#7a4a21', 3.6);
  ctx.beginPath();
  ctx.moveTo(3, -72);
  ctx.quadraticCurveTo(34, -46, 30, -14);
  ctx.lineTo(3, -14);
  ctx.closePath();
  shape(ctx, el.sail, 2.2);
  if (el.variant === 1) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = el.color;
    ctx.fillRect(2, -58, 34, 9);
    ctx.fillRect(2, -36, 34, 9);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(3, -72);
    ctx.quadraticCurveTo(34, -46, 30, -14);
    ctx.lineTo(3, -14);
    ctx.closePath();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-3, -66);
  ctx.quadraticCurveTo(-24, -44, -20, -14);
  ctx.lineTo(-3, -14);
  ctx.closePath();
  shape(ctx, el.variant === 2 ? el.flag : '#fdf6e3', 2);
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.lineTo(17, -69);
  ctx.lineTo(0, -63);
  ctx.closePath();
  shape(ctx, el.flag, 1.8);
  // Hull with painted stripe and portholes.
  ctx.beginPath();
  ctx.moveTo(-40, -12);
  ctx.lineTo(42, -12);
  ctx.quadraticCurveTo(34, 8, 16, 13);
  ctx.lineTo(-22, 13);
  ctx.quadraticCurveTo(-36, 6, -40, -12);
  ctx.closePath();
  shape(ctx, el.color, 2.6);
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(-37, -12, 76, 5);
  for (let i = 0; i < 3; i++) ellipse(ctx, -18 + i * 18, 2, 3.6, 3.6, '#ffd166', 1.4);
  ctx.restore();
}

function drawBunting(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.dx, el.y);
  ctx.scale(el.s, el.s);
  const cols = [el.color, '#e9a13b', '#fdf6e3', '#1d7a8c', '#e75480'];
  ctx.beginPath();
  ctx.moveTo(-120, -34);
  ctx.quadraticCurveTo(0, 26, 120, -34);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const px = -120 + t * 240;
    const py = -34 + Math.sin(t * Math.PI) * 30;
    ctx.beginPath();
    ctx.moveTo(px - 8, py);
    ctx.lineTo(px + 8, py);
    ctx.lineTo(px, py + 17);
    ctx.closePath();
    shape(ctx, cols[(i + el.variant) % cols.length], 1.5);
  }
  ctx.restore();
}

const PAINTERS = {
  cloud: drawCloud,
  gull: drawGull,
  lighthouse: drawLighthouse,
  clocktower: drawClocktower,
  house: drawHouse,
  stall: drawStall,
  lamp: drawLamp,
  crates: drawCrates,
  cat: drawCat,
  boat: drawBoat,
  bunting: drawBunting,
};

export function drawTownElements(ctx, elements, time) {
  const order = ['cloud', 'gull', 'bunting', 'house', 'clocktower', 'lighthouse', 'stall', 'lamp', 'crates', 'cat', 'boat'];
  for (const type of order) {
    for (const el of elements) {
      if (el.type === type && el.present) PAINTERS[type](ctx, el, time);
    }
  }
}

export function drawFoundRings(ctx, differences, time) {
  for (const d of differences) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(time * 0.005 + d.id) * 0.04;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y - 14, d.radius * pulse, d.radius * 0.82 * pulse, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(d.x, d.y - 14, d.radius * pulse, d.radius * 0.82 * pulse, 0, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ellipse(ctx, d.x + d.radius * 0.72, d.y - 14 - d.radius * 0.62, 11, 11, '#2e7d52', 2.2);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', d.x + d.radius * 0.72, d.y - 13 - d.radius * 0.62);
  }
}
