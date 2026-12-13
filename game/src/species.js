export const SPECIES = [
  {
    name: 'Reed Perch', shape: 'perch', color: '#d4b963', accent: '#664c31',
    min: 18, max: 38, weight: 0.2, rarity: 1,
    spots: ['Lantern Pier', 'Reed Cove'], times: ['dusk', 'night'], baits: ['Worm', 'Minnow'],
  },
  {
    name: 'Silver Shiner', shape: 'shiner', color: '#b5d8d8', accent: '#567a83',
    min: 10, max: 22, weight: 0.08, rarity: 1,
    spots: ['Lantern Pier', 'Reed Cove'], times: ['dusk', 'dawn'], baits: ['Worm', 'Glowbug'],
  },
  {
    name: 'Bluegill', shape: 'sunfish', color: '#6ca5a0', accent: '#d7b45f',
    min: 15, max: 30, weight: 0.16, rarity: 1,
    spots: ['Reed Cove', 'Moon Rocks'], times: ['dusk', 'dawn'], baits: ['Worm'],
  },
  {
    name: 'Mud Catfish', shape: 'catfish', color: '#87968a', accent: '#b1a889',
    min: 30, max: 70, weight: 0.5, rarity: 2,
    spots: ['Deep Channel', 'Reed Cove'], times: ['night'], baits: ['Minnow', 'Worm'],
  },
  {
    name: 'Glass Eel', shape: 'eel', color: '#82c9c0', accent: '#d8fff0',
    min: 26, max: 62, weight: 0.16, rarity: 2,
    spots: ['Deep Channel'], times: ['night', 'dawn'], baits: ['Minnow'],
  },
  {
    name: 'Moon Carp', shape: 'carp', color: '#d7c8a0', accent: '#889ac2',
    min: 42, max: 92, weight: 0.9, rarity: 3,
    spots: ['Deep Channel', 'Moon Rocks'], times: ['night'], baits: ['Glowbug', 'Minnow'],
  },
  {
    name: 'Lantern Koi', shape: 'koi', color: '#e68454', accent: '#f2d38b',
    min: 38, max: 76, weight: 0.7, rarity: 3,
    spots: ['Lantern Pier', 'Moon Rocks'], times: ['night'], baits: ['Glowbug'],
  },
  {
    name: 'Blackfin Bass', shape: 'bass', color: '#283f4b', accent: '#d18d5e',
    min: 32, max: 66, weight: 0.65, rarity: 2,
    spots: ['Deep Channel', 'Moon Rocks'], times: ['dusk', 'night'], baits: ['Minnow'],
  },
  {
    name: 'Pearl Trout', shape: 'trout', color: '#c7d9d2', accent: '#e49b9e',
    min: 25, max: 54, weight: 0.38, rarity: 2,
    spots: ['Reed Cove', 'Moon Rocks'], times: ['dawn'], baits: ['Glowbug', 'Worm'],
  },
  {
    name: 'Starry Sturgeon', shape: 'sturgeon', color: '#686d91', accent: '#f3d78c',
    min: 75, max: 145, weight: 2.6, rarity: 4,
    spots: ['Deep Channel'], times: ['night'], baits: ['Glowbug'],
  },
  {
    name: 'Tideglass Pike', shape: 'pike', color: '#7da08b', accent: '#e2c270',
    min: 60, max: 120, weight: 1.8, rarity: 4,
    spots: ['Moon Rocks', 'Deep Channel'], times: ['dusk', 'night'], baits: ['Minnow'],
  },
  {
    name: 'Aurora Ray', shape: 'ray', color: '#7bcac2', accent: '#e8c4f5',
    min: 90, max: 180, weight: 3.8, rarity: 5,
    spots: ['Moon Rocks'], times: ['night'], baits: ['Glowbug'],
  },
];

export function fishValue(catchData) {
  const rarity = catchData.species?.rarity ?? catchData.rarity ?? 1;
  return Math.round(catchData.length * 0.42 + catchData.weight * 7 + rarity * 4);
}
