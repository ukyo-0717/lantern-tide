import { fishValue, SPECIES } from './species.js';

function sampleCatch(name, length, weight) {
  const species = SPECIES.find((fish) => fish.name === name);
  return { species, length, weight, value: fishValue({ species, length, weight }) };
}

/** Stage deterministic views by setting a plausible state from the same game data and rules. */
export function stageShot(name, game) {
  game.screen = name === 'shop' ? 'shop' : 'play';
  game.day = name === 'cover' ? 2 : 1;
  game.coins = name === 'shop' ? 286 : 132;
  game.castNo = name === 'cover' ? 5 : name === 'bite' ? 7 : 8;
  game.casts = name === 'cover' ? 3 : name === 'bite' ? 1 : 4;
  game.spot = name === 'cover' ? 2 : name === 'bite' ? 1 : 0;
  game.bait = name === 'cover' ? 2 : 0;
  game.creel = [sampleCatch('Reed Perch', 31, 0.45), sampleCatch('Silver Shiner', 19, 0.2)];
  game.log = { 'Reed Perch': 31, 'Silver Shiner': 19 };
  game.totalCaught = 2;

  if (name === 'cover') {
    game.phase = 'fight'; game.fish = SPECIES.find((fish) => fish.name === 'Moon Carp');
    game.catchData = sampleCatch('Moon Carp', 76, 2.1); game.tension = 0.66;
    game.progress = 0.56; game.running = false; game.hideMoon = true; game.events = 'FIGHT!';
  } else if (name === 'bite') {
    game.phase = 'bite'; game.approachingFish = SPECIES.find((fish) => fish.name === 'Pearl Trout');
    game.events = 'BITE!';
  } else if (name === 'catch') {
    game.phase = 'card'; game.fish = SPECIES.find((fish) => fish.name === 'Aurora Ray');
    game.catchData = sampleCatch('Aurora Ray', 132, 5.1); game.newFish = true;
    game.creel.push(game.catchData); game.log['Aurora Ray'] = 132; game.totalCaught = 3;
    game.events = 'NEW! Aurora Ray';
  } else if (name === 'shop') {
    game.screen = 'shop'; game.creel.push(sampleCatch('Moon Carp', 76, 2.1));
    game.gear = [1, 1, 0, 1, 0];
  }
  return game;
}
