// Scoring: a dry find pays full with combo, a drowned find pays half
// with a splash, a wrong click feeds the tide and breaks the streak.

import { YOUR_CALL_PRICES } from './your-call-sandbag-hint-press-on.js';

export function scoreAFind(state, difference, drowned) {
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const combo = Math.min(5, 1 + Math.floor(state.streak / 3));
  let points = 100 * combo;
  if (drowned) points = Math.round(points / 2);
  if (state.pressOn) {
    points *= YOUR_CALL_PRICES.pressOnMultiplier;
    state.pressOn = false;
  }
  state.score += points;
  state.message = drowned
    ? `Drowned find, half pay: +${points} around ${difference.label}.`
    : `Found it: +${points} — ${difference.label} (${difference.kind}).`;
  return points;
}

export function wrongClickFeedsTheTide(state) {
  state.streak = 0;
  state.mistakes += 1;
  state.tideLevel = Math.min(1, state.tideLevel + YOUR_CALL_PRICES.wrongClickTideJump);
  state.message = 'Wrong click: the tide jumps higher and the streak breaks.';
}

export function starsForScene(state) {
  const total = state.differences.length;
  const found = state.differences.filter((d) => d.found).length;
  if (found < total) return 0;
  if (state.mistakes === 0 && state.tideLevel < 0.55) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}
