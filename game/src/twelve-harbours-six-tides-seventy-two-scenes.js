// TIDELINE campaign map: twelve named harbours, each visited under six
// tides of light and weather. Twelve times six is seventy-two scenes, and the
// sixtieth raises the drowned bell of Gullhaven.

export const HARBOURS = [
  { name: 'Brinewick', keeper: 'Keeper Odette', roof: '#c94f38', wall: ['#f6d8a8', '#f2b880', '#e88f6a', '#f9e3bb'], accent: '#1d7a8c' },
  { name: 'Gullhaven', keeper: 'Keeper Marisol', roof: '#33526e', wall: ['#f4ead2', '#e8d3ae', '#d9b98a', '#fbf3df'], accent: '#c0392b' },
  { name: 'Saltmarsh Row', keeper: 'Keeper Bram', roof: '#5d7a3a', wall: ['#f7e7c3', '#eccf9d', '#dfb47e', '#fdf0d5'], accent: '#7a4a21' },
  { name: 'Lantern Quay', keeper: 'Keeper Yuki', roof: '#7a2e4f', wall: ['#f9dfc9', '#f0bfa5', '#e39a83', '#fce9d8'], accent: '#14666b' },
  { name: 'Copperport', keeper: 'Keeper Ines', roof: '#8a5a2b', wall: ['#f3d9b0', '#e6bd8a', '#d69c66', '#fae8c8'], accent: '#274156' },
  { name: 'Mistral Bay', keeper: 'Keeper Tomas', roof: '#2e6f6a', wall: ['#fdf3d8', '#f5dfae', '#ecc98f', '#fff8e6'], accent: '#b3541e' },
  { name: 'Emberdock', keeper: 'Keeper Sana', roof: '#93392c', wall: ['#f8dcb4', '#f0c08c', '#e29a68', '#fbeccb'], accent: '#1f4e5f' },
  { name: 'Vesper Quay', keeper: 'Keeper Noor', roof: '#4a3a6e', wall: ['#f6e3d3', '#eec9ae', '#dfa982', '#fbeedd'], accent: '#1d7a8c' },
  { name: 'Anchorfall', keeper: 'Keeper Ruth', roof: '#6e3a2e', wall: ['#f3e0ba', '#e5c48e', '#d3a468', '#faecd0'], accent: '#274156' },
  { name: 'Gullcry Port', keeper: 'Keeper Elif', roof: '#2e5e4e', wall: ['#f8e8c8', '#f0d0a0', '#e0b47c', '#fdf2dc'], accent: '#93392c' },
  { name: 'Tidewater Row', keeper: 'Keeper Jonas', roof: '#5e2e3a', wall: ['#f6dfc0', '#ecc39a', '#dda878', '#fbeed6'], accent: '#14666b' },
  { name: 'The Drowned Bell', keeper: 'Keeper Odette', roof: '#24344d', wall: ['#efe3c8', '#dfc9a0', '#cdb088', '#f7eed6'], accent: '#c9a227' },
];

export const TIDES = [
  { name: 'First Light', sky: ['#ffe3a3', '#ffb27d', '#7fc4c9'], sun: '#fff3b0', sunY: 0.30, dark: 0.00, rain: 0, festival: 0 },
  { name: 'Market Noon', sky: ['#aee3f5', '#d8f3e3', '#fdf6d8'], sun: '#fffbe0', sunY: 0.16, dark: 0.00, rain: 0, festival: 0 },
  { name: 'Festival Dusk', sky: ['#ffd29d', '#ff9e7d', '#8e6bbf'], sun: '#ffe9a8', sunY: 0.42, dark: 0.08, rain: 0, festival: 1 },
  { name: 'Lantern Night', sky: ['#16264d', '#274156', '#3d6b7a'], sun: '#f4f1de', sunY: 0.20, dark: 0.42, rain: 0, festival: 0 },
  { name: 'Storm Tide', sky: ['#5b7a8c', '#7fa3ad', '#b8c9c4'], sun: '#e8e4d0', sunY: 0.24, dark: 0.18, rain: 1, festival: 0 },
  { name: 'Bell-Raising Dawn', sky: ['#ffe9b8', '#ffc98a', '#8fd0d4'], sun: '#fff6c9', sunY: 0.34, dark: 0.00, rain: 0, festival: 1 },
];

export function sceneCountIsSeventyTwo() {
  return HARBOURS.length * TIDES.length;
}

export function sceneAtIndex(index) {
  const harbour = HARBOURS[Math.floor(index / TIDES.length) % HARBOURS.length];
  const tide = TIDES[index % TIDES.length];
  const differences = 7 + Math.floor(index / 6); // 7 early, 14 at the bell
  return {
    index,
    harbour,
    tide,
    title: `${harbour.name} · ${tide.name}`,
    differences: Math.min(14, differences),
    parSeconds: 75 + Math.floor(index / 6) * 10,
    seed: 7919 * (index + 1) + 104729,
  };
}

export function totalDifferencesAcrossCampaign() {
  let total = 0;
  for (let i = 0; i < sceneCountIsSeventyTwo(); i++) total += sceneAtIndex(i).differences;
  return total;
}

export function totalStarsAcrossCampaign() {
  return sceneCountIsSeventyTwo() * 3;
}
