// A drowned difference does not sit still: the harbour current carries
// it to a new hiding place every fifteen seconds, and the drift
// forecast names where it will surface next. The hunt becomes a
// spatial race — mark it before the current takes it somewhere else.

import { differenceIsDrowned } from './rising-tide-drowns-hiding-places.js';
import { applyKindToElement } from './fourteen-change-kinds-fair-mutations.js';
import { seededRandom } from './harbour-scene-builder-seeded-elements.js';

export const DRIFT_EVERY_SECONDS = 15;

export function driftCandidate(state) {
  return state.differences.find(
    (d) => !d.found && differenceIsDrowned(d, state.tideLevel, 400),
  ) || null;
}

export function driftForecast(state) {
  const candidate = driftCandidate(state);
  if (!candidate) return null;
  const seconds = Math.max(1, Math.ceil(DRIFT_EVERY_SECONDS - (state.driftClock || 0)));
  return { label: candidate.label, zone: candidate.zone, seconds };
}

export function driftDrownedDifference(state) {
  const candidate = driftCandidate(state);
  if (!candidate) return false;
  const rng = seededRandom(state.scene.seed + Math.floor(state.elapsed) * 131 + candidate.id * 17);
  const taken = new Set(state.differences.map((d) => d.elementId));
  const hosts = state.elements.filter(
    (e) => !taken.has(e.id) && (e.zone === 'quay' || e.zone === 'harbour water' || e.zone === 'market row'),
  );
  if (!hosts.length) return false;
  const host = hosts[Math.floor(rng() * hosts.length) % hosts.length];
  candidate.elementId = host.id;
  candidate.zone = host.zone;
  candidate.label = host.label;
  candidate.x = host.x;
  candidate.y = host.y;
  candidate.mutated = applyKindToElement(host, candidate.kind, rng);
  state.rightElements = state.elements.map((el) => {
    const diff = state.differences.find((d) => d.elementId === el.id);
    return diff ? diff.mutated : el;
  });
  state.message = `The current carried a drowned difference to ${host.label}.`;
  return true;
}
