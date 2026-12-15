// The twin loupe: hold Shift or L and both panels magnify together,
// so a drowned detail can be studied through the water on both sides.

export function drawTwinLoupe(ctx, state, drawPanelAt, mouse) {
  if (!mouse || !mouse.inside) return;
  const zoom = 1.9;
  const radius = 86;
  for (const panel of [state.panelRects.left, state.panelRects.right]) {
    const cx = panel.x + mouse.localX * panel.scale;
    const cy = panel.y + mouse.localY * panel.scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
    drawPanelAt(panel);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#22304a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TWIN LOUPE 1.9x — BOTH PANELS', 640, 532);
}
