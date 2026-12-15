// Campaign state: seventy-two scenes in order, stars banked per
// scene, the drowned bell waiting at scene seventy-two.

import { sceneAtIndex, sceneCountIsSeventyTwo } from './twelve-harbours-six-tides-seventy-two-scenes.js';
import { buildHarbourElements } from './harbour-scene-builder-seeded-elements.js';
import { chooseFairDifferences, rightPanelElements } from './fourteen-change-kinds-fair-mutations.js';

export function newCampaignState() {
  return {
    screen: 'title',
    sceneIndex: 0,
    stars: new Array(sceneCountIsSeventyTwo()).fill(0),
    campaignScore: 0,
    muted: false,
    zen: false,
  };
}

export function startScene(campaign, index) {
  const scene = sceneAtIndex(index);
  const elements = buildHarbourElements(scene);
  const differences = chooseFairDifferences(scene, elements);
  return {
    campaign,
    scene,
    elements,
    rightElements: rightPanelElements(elements, differences),
    differences,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hints: 3,
    sandbags: 2,
    pressOn: false,
    tideLevel: 0.06,
    tideHeldUntil: -1,
    elapsed: 0,
    hintTarget: null,
    hintUntil: -1,
    message: `${scene.harbour.keeper}: mark every change before the tide drowns its hiding place.`,
    keeperRescueUsed: false,
    driftClock: 0,
    bellClock: 0,
    finished: false,
    paused: false,
    particles: [],
    shake: 0,
  };
}

export function tideSpeedForScene(scene, zen) {
  if (zen) return 0;
  // The water reaches the market street a little after par time.
  return 0.94 / (scene.parSeconds * 1.25);
}
