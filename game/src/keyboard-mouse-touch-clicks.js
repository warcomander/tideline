// Input: click either panel to ring a change, priced buttons below,
// keyboard for hint, sandbag, press-on, loupe, pause and mute.

export function panelLocalPoint(state, clientX, clientY, canvasRect) {
  const x = ((clientX - canvasRect.left) / canvasRect.width) * 1280;
  const y = ((clientY - canvasRect.top) / canvasRect.height) * 720;
  for (const side of ['left', 'right']) {
    const p = state.panelRects[side];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      return { side, localX: (x - p.x) / p.scale, localY: (y - p.y) / p.scale, x, y };
    }
  }
  return { side: null, localX: 0, localY: 0, x, y };
}

export function buttonAtPoint(state, x, y) {
  return (state.buttons || []).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

export function nearestDifference(state, localX, localY) {
  let best = null;
  let bestDist = Infinity;
  for (const d of state.differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - localX, d.y - 14 - localY);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best && bestDist <= Math.max(40, best.radius + 8) ? best : null;
}
