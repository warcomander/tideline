// Deterministic screenshot states: each shot is a real mid-game
// moment rendered by the game's own code — cover crisis, storm tide,
// twin loupe over drowned water, and the raised-bell finale ledger.

import { startScene } from './campaign-state-and-scene-setup.js';

function markFound(state, count) {
  const sorted = [...state.differences].sort((a, b) => a.y - b.y);
  sorted.filter((_, i) => i % 2 === 0).slice(0, count).forEach((d) => { d.found = true; });
}

export function shotStateFor(campaign, shot) {
  if (shot === 'cover') {
    // Scene 9: Festival Dusk at Gullhaven, tide already at the quay.
    campaign.stars = campaign.stars.map((_, i) => (i < 8 ? (i % 3 === 2 ? 2 : 3) : 0));
    const state = startScene(campaign, 8);
    markFound(state, 4);
    state.score = 1450;
    state.streak = 4;
    state.bestStreak = 4;
    state.elapsed = 52;
    state.tideLevel = 0.78;
    state.message = 'Keeper Marisol: mark it now, or sandbag and hold the water back.';
    return state;
  }
  if (shot === 'storm') {
    campaign.stars = campaign.stars.map((_, i) => (i < 28 ? (i % 4 === 3 ? 2 : 3) : 0));
    const state = startScene(campaign, 28);
    markFound(state, 5);
    state.score = 2100;
    state.streak = 6;
    state.bestStreak = 6;
    state.elapsed = 74;
    state.tideLevel = 0.58;
    state.pressOn = true;
    state.message = 'Pressing on through the storm: next find pays x3.';
    return state;
  }
  if (shot === 'loupe') {
    campaign.stars = campaign.stars.map((_, i) => (i < 15 ? (i % 3 === 2 ? 2 : 3) : 0));
    const state = startScene(campaign, 15);
    markFound(state, 3);
    state.score = 980;
    state.streak = 3;
    state.elapsed = 63;
    state.tideLevel = 0.52;
    state.tideHeldUntil = state.elapsed + 14;
    state.sandbags = 1;
    state.message = 'Sandbags down: the tide holds while the loupe studies both panels.';
    state.forceLoupe = { localX: 330, localY: 250, inside: true };
    return state;
  }
  if (shot === 'finale') {
    campaign.stars = campaign.stars.map((_, i) => (i % 7 === 3 ? 2 : 3));
    campaign.campaignScore = 68400;
    const state = startScene(campaign, 71);
    markFound(state, state.differences.length);
    state.screen = 'finale';
    return state;
  }
  return null;
}
