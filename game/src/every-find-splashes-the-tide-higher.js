// The reactive heart of TIDELINE: every difference you mark splashes
// the tide higher, so your own finds drown the hiding places you have
// not reached yet. Mark the low ones first — or watch your success
// flood the quay. The keeper throws one free sandbag at 75% tide.

export const FIND_SPLASH_TIDE_RISE = 0.025;
export const KEEPER_RESCUE_TIDE = 0.75;
export const KEEPER_RESCUE_SECONDS = 12;

export function everyFindSplashesTheTideHigher(state) {
  state.tideLevel = Math.min(1, state.tideLevel + FIND_SPLASH_TIDE_RISE);
  return state.tideLevel;
}

export function keeperThrowsFreeSandbag(state) {
  if (state.keeperRescueUsed || state.tideLevel < KEEPER_RESCUE_TIDE) return false;
  state.keeperRescueUsed = true;
  state.tideHeldUntil = Math.max(state.tideHeldUntil, state.elapsed + KEEPER_RESCUE_SECONDS);
  state.message = `${state.scene.harbour.keeper} throws a free sandbag: tide held ${KEEPER_RESCUE_SECONDS}s.`;
  return true;
}

export function keeperIntentSentence(state) {
  return state.keeperRescueUsed
    ? `${state.scene.harbour.keeper}'s free sandbag is spent.`
    : `${state.scene.harbour.keeper} intent: free sandbag at 75% tide.`;
}
