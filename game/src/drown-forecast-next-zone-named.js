// The drown forecast names the next hiding place the tide will take,
// and in how many seconds — every loss is foreseeable, never a ambush.

import { differenceIsDrowned, tideWaterlineY } from './rising-tide-drowns-hiding-places.js';

export function nextToDrown(differences, tideLevel, panelHeight, tidePerSecond) {
  const waterY = tideWaterlineY(tideLevel, panelHeight);
  const unfound = differences.filter((d) => !d.found);
  const dry = unfound
    .filter((d) => !differenceIsDrowned(d, tideLevel, panelHeight))
    .sort((a, b) => b.y - a.y);
  const drowned = unfound.filter((d) => differenceIsDrowned(d, tideLevel, panelHeight));
  if (!dry.length) {
    return { label: 'every hiding place left is under water', zone: 'harbour water', seconds: 0, drownedCount: drowned.length };
  }
  const next = dry[0];
  const pixelsToWater = waterY - (next.y - 14);
  const pixelsPerSecond = Math.max(0.2, tidePerSecond * 118);
  return {
    label: next.label,
    zone: next.zone,
    seconds: Math.max(1, Math.round(pixelsToWater / pixelsPerSecond)),
    drownedCount: drowned.length,
  };
}

export function splashWouldDrownNext(differences, tideLevel, panelHeight) {
  const afterSplash = tideWaterlineY(Math.min(1, tideLevel + 0.025), panelHeight);
  const atRisk = differences
    .filter((d) => !d.found && d.y - 14 <= tideWaterlineY(tideLevel, panelHeight) && d.y - 14 > afterSplash)
    .sort((a, b) => b.y - a.y)[0];
  return atRisk ? atRisk.label : null;
}

export function forecastSentence(forecast) {
  if (forecast.seconds === 0) return `The tide has taken the rest: ${forecast.drownedCount} still hiding under water, paying half.`;
  return `Next to drown: ${forecast.label} (${forecast.zone}) in ${forecast.seconds}s.`;
}
