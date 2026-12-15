// Every thirty seconds the harbour bell tolls and one hiding zone
// flashes on both panels — a heartbeat of relief inside the pressure,
// and one more named system the forecast can count down to.

export const BELL_TOLL_EVERY_SECONDS = 30;

export function secondsToBellToll(state) {
  return Math.max(1, Math.ceil(BELL_TOLL_EVERY_SECONDS - (state.bellClock || 0)));
}

export function bellTollFlashesOneZone(state) {
  const unfound = state.differences.filter((d) => !d.found);
  if (!unfound.length) return false;
  const target = unfound[Math.floor(state.elapsed / BELL_TOLL_EVERY_SECONDS) % unfound.length];
  state.hintTarget = target;
  state.hintUntil = state.elapsed + 2.5;
  state.message = `The bell tolls: something changed around ${target.label}.`;
  return true;
}
