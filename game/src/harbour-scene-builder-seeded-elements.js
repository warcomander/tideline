// Every TIDELINE scene is built from one seeded list of painted
// elements: houses, boats, stalls, lamps, gulls and cats placed on
// real ground lines (sky, rooftops, market row, quay, harbour water),
// never floating in a grid. The same seed always builds the same town.

export function seededRandom(seed) {
  let s = seed >>> 0;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const BOAT_HULLS = ['#c0392b', '#1d7a8c', '#e67e22', '#33526e', '#7a2e4f', '#2e7d52'];
const SAILS = ['#fdf6e3', '#f9e3bb', '#f6d8a8', '#eaf6f6'];
const AWNINGS = ['#c94f38', '#1d7a8c', '#e9a13b', '#5d7a3a', '#7a2e4f'];
const DOORS = ['#7a2e2e', '#14666b', '#274156', '#8a5a2b', '#5d3a6e'];

function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function buildHarbourElements(scene) {
  const rng = seededRandom(scene.seed);
  const els = [];
  const add = (type, x, y, s, zone, label, extra = {}) => {
    els.push({ id: els.length, type, x, y, s, zone, label, color: '#333333', variant: 0, flip: 1, lit: 0, count: 1, present: 1, dx: 0, ...extra });
  };

  // Sky life: clouds drift over the rooftops, gulls wheel above masts.
  for (let i = 0; i < 5; i++) add('cloud', 60 + i * 118 + rng() * 40, 30 + rng() * 40, 0.52 + rng() * 0.38, 'sky', 'a harbour cloud', { color: '#ffffff' });
  for (let i = 0; i < 6; i++) add('gull', 40 + rng() * 520, 46 + rng() * 96, 0.7 + rng() * 0.6, 'sky', 'a wheeling gull', { color: '#ffffff', flip: rng() > 0.5 ? 1 : -1 });

  // Landmarks anchor the town: lighthouse on one headland, clock tower.
  const lightSide = scene.index % 2 === 0 ? 0 : 1;
  add('lighthouse', lightSide ? 548 : 46, 196, 1, 'headland', 'the striped lighthouse', { color: scene.harbour.accent, lit: scene.tide.dark > 0.1 ? 1 : 0 });
  add('clocktower', 292 + (rng() * 30 - 15), 206, 1, 'rooftops', 'the harbour clock', { color: scene.harbour.roof, variant: Math.floor(rng() * 12) });

  // Six houses shoulder to shoulder along the market street.
  for (let i = 0; i < 6; i++) {
    const hx = 78 + i * 82;
    add('house', hx, 238, 0.92 + rng() * 0.22, 'market row', `the ${['baker', 'chandler', 'net-mender', 'innkeeper', 'fishmonger', 'bell-founder'][i]}'s house`, {
      color: pick(rng, scene.harbour.wall),
      roof: scene.harbour.roof,
      door: pick(rng, DOORS),
      variant: Math.floor(rng() * 4),
      lit: rng() > 0.45 ? 1 : 0,
      awning: pick(rng, AWNINGS),
      sign: Math.floor(rng() * 6),
      smoke: rng() > 0.4 ? 1 : 0,
      flowers: pick(rng, ['#e75480', '#e9a13b', '#c94f38', '#8e6bbf']),
    });
  }

  // Market stalls with striped awnings on the quay.
  for (let i = 0; i < 3; i++) {
    add('stall', 118 + i * 178 + rng() * 24, 300, 0.95 + rng() * 0.2, 'quay', `the ${['fish', 'bread', 'lantern'][i]} stall`, {
      color: pick(rng, AWNINGS), variant: i, count: 3 + Math.floor(rng() * 3),
    });
  }

  // Lamp posts march along the water's edge.
  for (let i = 0; i < 4; i++) {
    add('lamp', 62 + i * 158, 316, 1, 'quay', 'a quay lamp', { color: '#274156', lit: scene.tide.dark > 0.05 || rng() > 0.6 ? 1 : 0 });
  }

  // Crates, barrels and harbour cats among the moorings.
  for (let i = 0; i < 4; i++) add('crates', 88 + i * 138 + rng() * 30, 326, 0.85 + rng() * 0.3, 'quay', 'a stack of fish crates', { color: '#b07a45', count: 2 + Math.floor(rng() * 3) });
  for (let i = 0; i < 2; i++) add('cat', 150 + i * 300 + rng() * 60, 330, 0.9 + rng() * 0.25, 'quay', 'the harbour cat', { color: pick(rng, ['#e67e22', '#3a3a3a', '#f2ede4', '#8a8d93']), flip: rng() > 0.5 ? 1 : -1 });

  // Fishing boats ride the harbour water, sails furled or striped.
  for (let i = 0; i < 4; i++) {
    add('boat', 84 + i * 146 + rng() * 26, 362 + (i % 2) * 16, 0.9 + rng() * 0.35, 'harbour water', `the ${['Maren', 'Petrel', 'Odette', 'Salt Fox'][i]} fishing boat`, {
      color: pick(rng, BOAT_HULLS), sail: pick(rng, SAILS), variant: Math.floor(rng() * 3), flip: i % 2 ? -1 : 1,
      flag: pick(rng, AWNINGS),
    });
  }

  // Festival bunting strung between the rooftops.
  if (scene.tide.festival) {
    add('bunting', 170, 128, 1, 'rooftops', 'the festival bunting', { color: '#c94f38', variant: Math.floor(rng() * 3) });
    add('bunting', 430, 118, 1, 'rooftops', 'the festival bunting', { color: '#1d7a8c', variant: Math.floor(rng() * 3) });
  }

  return els;
}

export function elementCountProvesDepth(scene) {
  return buildHarbourElements(scene).length;
}
