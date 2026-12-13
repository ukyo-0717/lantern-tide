import { DAY_START_MINUTES, MAX_CASTS, MINUTES_PER_CAST, RED_LINE_SECONDS, SLACK_ESCAPE_SECONDS } from './config.js';
import { makeRng } from './rng.js';
import { BAITS, SPOTS, UPGRADES } from './spots.js';
import { fishValue, SPECIES } from './species.js';

/** Build the deterministic state and rules for one Lantern Tide run. */
export function createGame(seed) {
  const random = makeRng(seed);
  const game = {
    seed, day: 1, coins: 48, casts: MAX_CASTS, castNo: 0, spot: 0, bait: 0, totalCaught: 0,
    screen: 'title', phase: 'idle', creel: [], log: {}, gear: [0, 0, 0, 0, 0],
    fish: null, catchData: null, tension: 0, stamina: 1, progress: 0, aim: 0,
    power: 0.62, running: false, reeling: false, events: '', soundOn: true,
    timer: 0, slack: 0, snap: 0, surge: 0, newFish: false,
  };

  game.clock = () => {
    const minutes = (DAY_START_MINUTES + Math.min(12, game.castNo * MINUTES_PER_CAST / 60) * 60) % 1440;
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  };
  game.period = () => {
    const progress = Math.min(1, game.castNo / MAX_CASTS);
    return progress < 0.34 ? 'dusk' : progress < 0.76 ? 'night' : 'dawn';
  };

  game.cast = () => {
    if (game.casts <= 0 || game.phase !== 'idle') return false;
    game.casts -= 1;
    game.castNo += 1;
    game.phase = 'flying';
    game.timer = 0;
    game.progress = 0;
    game.events = 'CAST';
    return true;
  };

  game.chooseFish = () => {
    const spotName = SPOTS[game.spot].name;
    const baitName = BAITS[game.bait];
    const period = game.period();
    let pool = SPECIES.filter((fish) => fish.spots.includes(spotName) && fish.times.includes(period));
    if (pool.length === 0) pool = SPECIES.filter((fish) => fish.spots.includes(spotName));
    const attracted = pool.filter((fish) => random() < 0.25 + fish.rarity * 0.1 + (fish.baits.includes(baitName) ? 0.3 : 0) + game.gear[3] * 0.035);
    return attracted[Math.floor(random() * attracted.length)] || pool[0] || SPECIES[0];
  };

  game.hook = () => {
    if (game.phase === 'nibble') {
      game.phase = 'spooked';
      game.timer = 0;
      game.events = 'Too early — it spooked';
      return false;
    }
    if (game.phase !== 'bite') return false;
    game.fish = game.chooseFish();
    game.catchData = {
      species: game.fish,
      length: Math.round(game.fish.min + random() * (game.fish.max - game.fish.min)),
      weight: +(game.fish.weight * (0.65 + random() * 0.8)).toFixed(2),
    };
    game.phase = 'fight';
    game.tension = 0.25;
    game.stamina = 1;
    game.progress = 0;
    game.timer = 0;
    game.surge = 2.3;
    game.events = 'HOOKED';
    return true;
  };

  function advanceBite(dt) {
    game.timer += dt;
    if (game.phase === 'flying' && game.timer > 0.42) {
      game.phase = 'waiting'; game.timer = 0; game.wait = 2.1 + random() * 2.4;
    } else if (game.phase === 'waiting' && game.timer > game.wait) {
      game.phase = 'nibble'; game.timer = 0; game.events = '…';
    } else if (game.phase === 'nibble' && game.timer > 1.4) {
      game.phase = 'bite'; game.timer = 0; game.events = 'BITE!';
    } else if (game.phase === 'bite' && game.timer > 1.6) {
      game.phase = 'idle'; game.timer = 0; game.events = 'Bait stolen';
    } else if (game.phase === 'spooked' && game.timer > 1.2) {
      game.phase = 'idle'; game.timer = 0; game.events = '';
    }
  }

  function advanceFight(dt) {
    game.surge -= dt;
    if (game.surge <= 0) {
      game.running = !game.running;
      game.surge = game.running ? 1.1 + random() * 1.2 : 1.7 + random() * 1.6;
    }
    if (game.reeling) {
      game.tension += dt * (game.running ? 0.5 : 0.18);
      if (!game.running) game.progress += dt * (0.34 + game.gear[0] * 0.04);
    } else {
      game.tension -= dt * 0.48;
      if (game.tension < 0.04 && game.progress < 0.45) game.slack += dt;
      else game.slack = 0;
    }
    game.tension = Math.max(0, Math.min(1.2, game.tension));
    game.stamina = Math.max(0, game.stamina - (game.reeling && !game.running ? dt * 0.12 : -dt * 0.04));
    const safeLimit = 1.1 + game.gear[1] * 0.1;
    if (game.tension > safeLimit) {
      game.snap += dt;
      if (game.snap > RED_LINE_SECONDS) {
        game.phase = 'idle'; game.events = 'SNAP!'; return;
      }
    } else game.snap = 0;
    if (game.slack > SLACK_ESCAPE_SECONDS) { game.phase = 'idle'; game.events = 'It got away…'; return; }
    if (game.progress >= 1) {
      game.phase = 'landed'; game.events = 'Landed!';
      game.newFish = !game.log[game.fish.name];
      game.catchData.value = fishValue(game.catchData);
      game.timer = 0;
    }
  }

  game.tick = (dt) => {
    if (['flying', 'waiting', 'nibble', 'bite', 'spooked'].includes(game.phase)) advanceBite(dt);
    if (game.phase === 'fight') advanceFight(dt);
    if (game.phase === 'landed') {
      game.timer += dt;
      if (game.timer > 0.8) {
        game.phase = 'card';
        const caught = game.catchData;
        game.creel.push(caught);
        game.totalCaught += 1;
        game.log[caught.species.name] = Math.max(game.log[caught.species.name] || 0, caught.length);
        game.events = `${game.newFish ? 'NEW! ' : ''}${caught.species.name}`;
      }
    }
    if (game.casts === 0 && game.phase === 'idle') {
      game.screen = 'summary'; game.phase = 'idle'; game.events = 'Day’s Worth';
    }
  };

  game.sell = () => {
    const value = game.creel.reduce((total, caught) => total + fishValue(caught), 0);
    game.coins += value;
    game.creel = [];
    game.events = 'SOLD';
    return value;
  };

  game.buy = (index) => {
    const level = game.gear[index];
    const price = UPGRADES[index]?.prices[level];
    if (price === undefined || game.coins < price) return false;
    game.coins -= price;
    game.gear[index] += 1;
    game.events = 'UPGRADE';
    return true;
  };

  game.nextDay = () => {
    game.day += 1; game.casts = MAX_CASTS; game.castNo = 0;
    game.screen = 'play'; game.phase = 'idle'; game.events = '';
  };
  return game;
}
