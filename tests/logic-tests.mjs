// TIDELINE logic tests: campaign numbers, fair differences in every
// scene, tide drowning, forecast, priced calls and scoring.
import assert from 'node:assert/strict';
import { sceneAtIndex, sceneCountIsSeventyTwo, totalDifferencesAcrossCampaign, totalStarsAcrossCampaign } from '../game/src/twelve-harbours-six-tides-seventy-two-scenes.js';
import { buildHarbourElements } from '../game/src/harbour-scene-builder-seeded-elements.js';
import { CHANGE_KINDS, chooseFairDifferences, rightPanelElements } from '../game/src/fourteen-change-kinds-fair-mutations.js';
import { newCampaignState, startScene } from '../game/src/campaign-state-and-scene-setup.js';
import { differenceIsDrowned, tideWaterlineY } from '../game/src/rising-tide-drowns-hiding-places.js';
import { nextToDrown } from '../game/src/drown-forecast-next-zone-named.js';
import { hintRingsOneHidingPlace, pressOnTriplesNextFind, sandbagHoldsTheTide } from '../game/src/your-call-sandbag-hint-press-on.js';
import { scoreAFind, starsForScene, wrongClickFeedsTheTide } from '../game/src/combo-streak-splash-and-score.js';

assert.equal(sceneCountIsSeventyTwo(), 72);
assert.equal(totalDifferencesAcrossCampaign(), 840);
assert.equal(totalStarsAcrossCampaign(), 216);
assert.equal(CHANGE_KINDS.length, 14);

for (let i = 0; i < 72; i++) {
  const scene = sceneAtIndex(i);
  const elements = buildHarbourElements(scene);
  assert.ok(elements.length >= 30, `scene ${i} has a full town`);
  const again = buildHarbourElements(scene);
  assert.deepEqual(again, elements, `scene ${i} deterministic`);
  const diffs = chooseFairDifferences(scene, elements);
  assert.equal(diffs.length, scene.differences, `scene ${i} difference count`);
  assert.equal(new Set(diffs.map((d) => d.elementId)).size, diffs.length, `scene ${i} unique targets`);
  const zones = new Set(diffs.map((d) => d.zone));
  assert.ok(zones.size >= 4, `scene ${i} hunt crosses zones: ${[...zones]}`);
  const right = rightPanelElements(elements, diffs);
  assert.equal(right.length, elements.length);
  for (const d of diffs) {
    const mutated = right.find((e) => e.id === d.elementId);
    assert.notDeepEqual(mutated, elements.find((e) => e.id === d.elementId), `scene ${i} mutation visible`);
  }
}

const campaign = newCampaignState();
const state = startScene(campaign, 9);
assert.equal(state.differences.length, 8);
assert.ok(tideWaterlineY(0, 400) > tideWaterlineY(1, 400), 'tide climbs');
const low = { y: 360 };
assert.equal(differenceIsDrowned(low, 0.9, 400), true);
assert.equal(differenceIsDrowned({ y: 60 }, 0.9, 400), false);

const forecast = nextToDrown(state.differences, 0.2, 400, 0.01);
assert.ok(forecast.label.length > 3 && forecast.seconds >= 1, 'forecast names next to drown');

state.score = 1000;
assert.equal(sandbagHoldsTheTide(state), true);
assert.equal(state.score, 800);
assert.equal(hintRingsOneHidingPlace(state), true);
assert.equal(state.score, 650);
assert.ok(state.hintTarget);
pressOnTriplesNextFind(state);
const before = state.score;
scoreAFind(state, state.differences[0], false);
assert.ok(state.score - before >= 300, 'press-on triples');
assert.equal(state.pressOn, false);

const tideBefore = state.tideLevel;
wrongClickFeedsTheTide(state);
assert.ok(state.tideLevel > tideBefore && state.streak === 0, 'wrong click feeds tide');

state.differences.forEach((d) => { d.found = true; });
assert.ok(starsForScene(state) >= 1);

console.log('TIDELINE logic tests: all passed (72 scenes, 840 differences, 14 kinds, tide, forecast, priced calls)');
