// The rising tide is TIDELINE's clock: water climbs both panels and
// drowns hiding places from the harbour up. A drowned difference can
// still be marked, but it pays half and splashes — so every second
// asks: mark it now, or pay to hold the water back?

export function tideWaterlineY(tideLevel, panelHeight) {
  // tideLevel 0 = harbour water only; 1 = market street awash.
  return panelHeight - 58 - tideLevel * 118;
}

export function differenceIsDrowned(difference, tideLevel, panelHeight) {
  return difference.y - 14 > tideWaterlineY(tideLevel, panelHeight);
}

export function drawRisingTide(ctx, tideLevel, w, h, time, held) {
  const y = tideWaterlineY(tideLevel, h);
  const grad = ctx.createLinearGradient(0, y, 0, h);
  grad.addColorStop(0, held ? 'rgba(64,145,108,0.34)' : 'rgba(29,122,140,0.40)');
  grad.addColorStop(1, 'rgba(18,50,64,0.55)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= w; x += 24) {
    ctx.lineTo(x, y + Math.sin(time * 0.004 + x * 0.05) * 3);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  // Foam edge and rising bubbles sell the drowning.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 18) {
    const fy = y + Math.sin(time * 0.004 + x * 0.05) * 3;
    if (x === 0) ctx.moveTo(x, fy); else ctx.lineTo(x, fy);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 14; i++) {
    const bx = ((i * 97) % 580) + 10;
    const by = y + 14 + ((i * 53 + Math.floor(time * 0.02)) % Math.max(20, h - y - 18));
    ctx.beginPath();
    ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  if (held) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SANDBAGGED — TIDE HELD', 12, y - 10);
  }
}
