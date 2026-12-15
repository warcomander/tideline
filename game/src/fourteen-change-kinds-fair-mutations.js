// Fourteen kinds of change hide in every TIDELINE scene. Each mutation is
// fair but not obvious: a window lit or dark, a flag recoloured, a
// sail striped, a cat gone from the quay. Targets spread across all
// five zones so the hunt crosses sky, rooftops, market, quay and water.

import { seededRandom } from './harbour-scene-builder-seeded-elements.js';

export const CHANGE_KINDS = [
  'vanished', 'appeared', 'recoloured', 'resized', 'flipped',
  'moved', 'lit-or-dark', 'striped-or-plain', 'one-more-or-fewer',
  'sign-swapped', 'smoke-or-still', 'sail-furled-or-striped',
  'awning-reversed', 'keeper-moved',
];

const RECOLOUR = {
  cloud: ['#f6d8e8', '#d8ecf6'],
  gull: ['#f2c14e', '#e88f6a'],
  lighthouse: ['#c0392b', '#14666b', '#e9a13b'],
  clocktower: ['#33526e', '#7a2e4f', '#5d7a3a'],
  house: ['#f9e3bb', '#f2b880', '#d8ecf6', '#f6d8e8'],
  stall: ['#c94f38', '#1d7a8c', '#e9a13b', '#7a2e4f'],
  lamp: ['#7a2e2e', '#14666b'],
  crates: ['#8a5a2b', '#5d7a3a'],
  cat: ['#e67e22', '#3a3a3a', '#f2ede4', '#8e6bbf'],
  boat: ['#c0392b', '#1d7a8c', '#e67e22', '#33526e'],
  bunting: ['#e9a13b', '#5d7a3a', '#8e6bbf'],
};

export function applyKindToElement(el, kind, rng) {
  const m = { ...el };
  switch (kind) {
    case 'vanished': m.present = 0; break;
    case 'appeared': m.present = 1; m.wasHidden = 1; break;
    case 'recoloured': {
      const options = (RECOLOUR[el.type] || ['#c0392b']).filter((c) => c !== el.color);
      m.color = options[Math.floor(rng() * options.length) % options.length];
      if (el.type === 'house') m.door = options[0];
      if (el.type === 'boat') m.flag = options[0];
      break;
    }
    case 'resized': m.s = el.s * (rng() > 0.5 ? 1.28 : 0.74); break;
    case 'flipped': m.flip = -el.flip; break;
    case 'moved': m.dx = (rng() > 0.5 ? 1 : -1) * (16 + rng() * 14); break;
    case 'lit-or-dark': m.lit = el.lit ? 0 : 1; if (el.type === 'house') m.smoke = el.smoke ? 0 : 1; break;
    case 'striped-or-plain': m.variant = (el.variant + 1 + Math.floor(rng() * 2)) % 4; break;
    case 'one-more-or-fewer': m.count = Math.max(1, el.count + (rng() > 0.5 ? 1 : -1)); if (el.type === 'house') m.sign = (el.sign + 1) % 6; break;
    case 'sign-swapped': if (el.type === 'house') m.sign = (el.sign + 2) % 6; else m.variant = (el.variant + 1) % 4; break;
    case 'smoke-or-still': if (el.type === 'house') m.smoke = el.smoke ? 0 : 1; else m.lit = el.lit ? 0 : 1; break;
    case 'sail-furled-or-striped': m.variant = el.variant === 1 ? 0 : 1; if (el.type === 'boat') m.flag = el.flag === '#c94f38' ? '#1d7a8c' : '#c94f38'; break;
    case 'awning-reversed': if (el.type === 'house') m.awning = el.awning === '#c94f38' ? '#1d7a8c' : '#c94f38'; else m.color = el.color === '#c94f38' ? '#1d7a8c' : '#c94f38'; break;
    case 'keeper-moved': m.dx = (el.dx || 0) + (rng() > 0.5 ? 26 : -26); break;
    default: m.variant = (el.variant + 1) % 4;
  }
  return m;
}

const KIND_FITS = {
  cloud: ['moved', 'resized', 'recoloured'],
  gull: ['vanished', 'flipped', 'moved', 'recoloured'],
  lighthouse: ['lit-or-dark', 'recoloured', 'striped-or-plain'],
  clocktower: ['striped-or-plain', 'recoloured', 'lit-or-dark'],
  house: ['lit-or-dark', 'recoloured', 'striped-or-plain', 'one-more-or-fewer', 'sign-swapped', 'smoke-or-still', 'awning-reversed'],
  stall: ['recoloured', 'striped-or-plain', 'one-more-or-fewer'],
  lamp: ['lit-or-dark', 'recoloured', 'vanished'],
  crates: ['one-more-or-fewer', 'resized', 'moved'],
  cat: ['vanished', 'flipped', 'recoloured', 'moved', 'keeper-moved'],
  boat: ['recoloured', 'striped-or-plain', 'flipped', 'resized', 'sail-furled-or-striped'],
  bunting: ['recoloured', 'striped-or-plain', 'vanished'],
};

export function chooseFairDifferences(scene, elements) {
  const rng = seededRandom(scene.seed ^ 0x5f3759df);
  const zones = ['sky', 'rooftops', 'market row', 'quay', 'harbour water', 'headland'];
  const shuffled = [...elements].sort(() => rng() - 0.5);
  const chosen = [];
  // One target per zone first, so no hunt stays in one corner.
  for (const zone of zones) {
    const candidate = shuffled.find((e) => e.zone === zone && !chosen.includes(e));
    if (candidate && chosen.length < scene.differences) chosen.push(candidate);
  }
  for (const candidate of shuffled) {
    if (chosen.length >= scene.differences) break;
    if (!chosen.includes(candidate)) chosen.push(candidate);
  }
  return chosen.map((el, i) => {
    const fits = KIND_FITS[el.type] || CHANGE_KINDS;
    const kind = fits[Math.floor(rng() * fits.length) % fits.length];
    return {
      id: i,
      elementId: el.id,
      kind,
      zone: el.zone,
      label: el.label,
      x: el.x,
      y: el.y,
      radius: el.type === 'house' || el.type === 'lighthouse' ? 44 : 34,
      mutated: applyKindToElement(el, kind, rng),
      found: false,
    };
  });
}

export function rightPanelElements(elements, differences) {
  const byId = new Map(differences.map((d) => [d.elementId, d.mutated]));
  return elements.map((el) => byId.get(el.id) || el);
}
