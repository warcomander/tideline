// YOUR CALL: three priced answers to the rising water, every moment.
// Sandbag holds the tide, a hint rings one hiding place, pressing on
// triples the next find while the water climbs faster.

export const YOUR_CALL_PRICES = {
  sandbagPoints: 200,
  sandbagSeconds: 20,
  hintPoints: 150,
  pressOnMultiplier: 3,
  pressOnTideBoost: 1.35,
  wrongClickTideJump: 0.045,
};

export function sandbagHoldsTheTide(state) {
  if (state.score < YOUR_CALL_PRICES.sandbagPoints || state.sandbags <= 0) return false;
  state.score -= YOUR_CALL_PRICES.sandbagPoints;
  state.sandbags -= 1;
  state.tideHeldUntil = state.elapsed + YOUR_CALL_PRICES.sandbagSeconds;
  state.message = `Sandbags down: the tide holds for ${YOUR_CALL_PRICES.sandbagSeconds}s.`;
  return true;
}

export function hintRingsOneHidingPlace(state) {
  if (state.score < YOUR_CALL_PRICES.hintPoints || state.hints <= 0) return false;
  const target = state.differences.find((d) => !d.found);
  if (!target) return false;
  state.score -= YOUR_CALL_PRICES.hintPoints;
  state.hints -= 1;
  state.hintTarget = target;
  state.hintUntil = state.elapsed + 4;
  state.message = `Hint: something changed around ${target.label}.`;
  return true;
}

export function pressOnTriplesNextFind(state) {
  state.pressOn = true;
  state.message = 'Pressing on: next find pays x3, the tide climbs 35% faster.';
  return true;
}
