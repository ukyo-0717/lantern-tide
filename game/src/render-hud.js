import { HEIGHT, WIDTH, MAX_CASTS } from './config.js';
import { BAITS, SPOTS, UPGRADES } from './spots.js';
import { fishValue, SPECIES } from './species.js';
import { drawFish } from './render-fish.js';

const COLORS = { text: '#f4ead6', muted: '#b8c7c6', gold: '#ffdc9b', panel: 'rgba(13,27,39,.92)' };

export function drawHud(ctx, game) {
  if (['shop', 'summary', 'log'].includes(game.screen)) return;
  drawTopBar(ctx, game);
  if (game.phase === 'fight') drawTensionPanel(ctx, game);
  if (['waiting', 'nibble', 'bite'].includes(game.phase)) drawBitePanel(ctx, game);
  if (['idle', 'spooked'].includes(game.phase)) drawControls(ctx, game);
  else if (game.phase !== 'title') drawPhaseHint(ctx, game);
  if (game.phase === 'card') drawCatchCard(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game);
}

function drawTopBar(ctx, game) {
  panel(ctx, 24, 16, 1232, 95, 18, 'rgba(13,26,39,.87)');
  text(ctx, `DAY ${game.day}  ·  ${game.clock()}  ${game.period().toUpperCase()}`, 46, 43, 18, COLORS.gold);
  text(ctx, `${game.coins} COINS`, 46, 78, 22, '#ffe7a9');
  text(ctx, `CATCHES  ${game.creel.length}`, 380, 45, 21);
  text(ctx, `CREEL VALUE  ${creelValue(game)}c`, 380, 78, 18, '#c9e5d3');
  text(ctx, `${SPOTS[game.spot].name}  ·  ${BAITS[game.bait]}`, 796, 43, 18);
  text(ctx, `Rod ${game.gear[0]}  Line ${game.gear[1]}  Lure ${game.gear[2]}  Lamp ${game.gear[3]}  Creel ${game.gear[4]}`, 796, 73, 14, COLORS.muted);
  text(ctx, `SOUND ${game.soundOn ? 'ON' : 'OFF'}  ·  M`, 1198, 96, 13, game.soundOn ? '#a8dfbb' : '#e4a49b', 'right');
  text(ctx, `CASTS ${game.casts}/${MAX_CASTS}`, 1195, 44, 15, COLORS.gold, 'right');
}

function drawTensionPanel(ctx, game) {
  panel(ctx, 868, 132, 356, 226, 18, COLORS.panel);
  const fightCue = `${game.fish?.name || 'BAY FISH'}  ·  ${game.running ? 'RUN — EASE OFF' : 'REST — REEL NOW'}`;
  text(ctx, fightCue, 1046, 164, 14, game.running ? '#ffc27c' : '#a9dfb8', 'center');
  text(ctx, `TENSION  ${Math.round(game.tension * 100)}%`, 892, 194, 15);
  meter(ctx, 892, 204, 310, 20, Math.min(1, game.tension), game.tension > 0.82 ? '#e8625b' : game.tension > 0.58 ? '#dfaa57' : '#79c394');
  text(ctx, 'LANDING PROGRESS', 892, 254, 14, COLORS.muted);
  meter(ctx, 892, 263, 310, 19, game.progress, '#8bd6c3');
  text(ctx, 'LINE STRENGTH', 892, 309, 14, COLORS.muted);
  meter(ctx, 892, 318, 310, 17, Math.max(0, 1 - game.tension / (1.1 + game.gear[1] * 0.1)), '#a8c0bd');
  text(ctx, 'HOLD SPACE / MOUSE TO REEL', 1047, 349, 12, COLORS.muted, 'center');
}

function drawBitePanel(ctx, game) {
  panel(ctx, 858, 133, 370, 77, 17, COLORS.panel);
  const message = game.phase === 'waiting' ? 'WATCH THE BOBBER' : game.phase === 'nibble' ? 'NIBBLE… WAIT FOR THE PLUNGE' : 'SET THE HOOK  ·  SPACE / CLICK';
  text(ctx, message, 1043, 179, game.phase === 'bite' ? 18 : 16, game.phase === 'bite' ? COLORS.gold : COLORS.text, 'center');
}

function drawControls(ctx, game) {
  drawHintBar(ctx, `POWER ${Math.round(game.power * 100)}%`,
    'CAST · hold Space / mouse, then release',
    'SPOT ← →   ·   BAIT ↑ ↓   ·   AIM A / D');
}

function drawPhaseHint(ctx, game) {
  let hint = 'Watch the water · cast again when the fish leaves';
  if (game.phase === 'fight') hint = 'Hold SPACE / mouse to reel · release when it runs';
  else if (game.phase === 'bite' || game.phase === 'nibble') hint = 'SPACE / click on ! — nibbles spook it';
  else if (game.phase === 'card') hint = 'ENTER continue   ·   C logbook   ·   S shop';
  else if (game.phase === 'waiting') hint = 'Watch the bobber · wait for a true plunge';
  else if (game.phase === 'landed') hint = 'Catch landed · adding fish to today’s log';
  else if (game.phase === 'flying') hint = 'The cast is out · watch for nibbles';
  drawHintBar(ctx, '', hint, '');
}

function drawHintBar(ctx, left, center, right) {
  panel(ctx, 24, 752, 1232, 36, 12, 'rgba(11,24,36,.94)');
  if (left) text(ctx, left, 45, 770, 13, COLORS.gold);
  text(ctx, center, 640, 770, 14, COLORS.text, 'center');
  if (right) text(ctx, right, 1234, 770, 13, COLORS.muted, 'right');
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(7,17,29,.52)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  panel(ctx, 252, 137, 776, 526, 26, 'rgba(15,30,44,.96)');
  text(ctx, 'LANTERN TIDE', 640, 211, 56, COLORS.gold, 'center');
  text(ctx, 'KEEP THE LIGHT. READ THE WATER.', 640, 247, 17, '#a8cec8', 'center');
  text(ctx, 'Choose a spot and bait. Aim, charge, and release to cast.', 640, 310, 19, COLORS.text, 'center');
  text(ctx, 'Wait through small nibbles; set the hook at the true plunge  !', 640, 346, 19, COLORS.text, 'center');
  text(ctx, 'Reel while the fish rests. Ease off when it runs.', 640, 382, 19, COLORS.text, 'center');
  text(ctx, 'Eight casts carry you from dusk to dawn. Sell your catch for gear.', 640, 418, 19, COLORS.text, 'center');
  text(ctx, `SEED  ${game.seed}`, 640, 464, 17, '#dccda8', 'center');
  button(ctx, 'START THE NIGHT  ·  ENTER', 477, 490, 326, 54);
  text(ctx, 'M toggles sound  ·  C field log  ·  S pier shop', 640, 582, 15, COLORS.muted, 'center');
}

function drawCatchCard(ctx, game) {
  panel(ctx, 600, 192, 640, 470, 24, 'rgba(13,29,43,.96)');
  text(ctx, game.newFish ? '✦  NEW SPECIES!' : 'CATCH LANDED', 920, 231, 17, COLORS.gold, 'center');
  drawFish(ctx, game.fish, 770, 333, 250, -0.11, game.fish?.rarity >= 4);
  text(ctx, game.fish?.name || 'Bay fish', 907, 333, 23, COLORS.text);
  text(ctx, '★'.repeat(game.fish?.rarity || 1) + '☆'.repeat(5 - (game.fish?.rarity || 1)), 907, 370, 21, COLORS.gold);
  text(ctx, `${game.catchData.length} cm`, 907, 409, 17, COLORS.text);
  text(ctx, `${game.catchData.weight} kg`, 907, 438, 17, COLORS.text);
  text(ctx, `${fishValue(game.catchData)} COINS`, 907, 478, 19, '#a9e2c5');
  ctx.strokeStyle = 'rgba(206,219,209,.22)'; ctx.beginPath(); ctx.moveTo(628, 532); ctx.lineTo(1211, 532); ctx.stroke();
  text(ctx, 'TODAY’S LOG', 645, 561, 14, COLORS.gold);
  drawTodayList(ctx, game, 645, 585, 545, 3);
  text(ctx, `TODAY TOTAL  ${creelValue(game)}c`, 645, 644, 15, '#bde4cf');
  text(ctx, 'ENTER / CLICK  ·  continue fishing', 920, 644, 13, COLORS.muted, 'center');
}

export function drawOverlayScreen(ctx, game) {
  ctx.fillStyle = '#142b3a'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'rgba(7,17,29,.26)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (game.screen === 'shop') drawShop(ctx, game);
  else if (game.screen === 'summary') drawSummary(ctx, game);
  else drawLog(ctx, game);
}

function drawShop(ctx, game) {
  text(ctx, 'PIER SHOP', 640, 64, 36, COLORS.gold, 'center');
  text(ctx, `PURSE  ${game.coins}c     ·     CATCH LOG VALUE  ${creelValue(game)}c`, 640, 99, 18, COLORS.text, 'center');
  for (let i = 0; i < UPGRADES.length; i += 1) {
    const y = 120 + i * 96;
    panel(ctx, 58, y, 1164, 86, 13, 'rgba(33,54,66,.92)');
    const level = game.gear[i];
    text(ctx, UPGRADES[i].name, 82, y + 29, 19, COLORS.text);
    text(ctx, '●'.repeat(level + 1) + '○'.repeat(4 - level), 82, y + 58, 16, COLORS.gold);
    text(ctx, UPGRADES[i].effect, 334, y + 31, 16, COLORS.muted);
    text(ctx, nextEffect(i, level), 334, y + 57, 14, '#9fd4c2');
    const price = UPGRADES[i].prices[level];
    text(ctx, price === undefined ? 'MAX' : `${price}c`, 1000, y + 30, 20, COLORS.gold, 'center');
    button(ctx, price === undefined ? 'MAX LEVEL' : 'BUY', 1060, y + 15, 130, 48);
  }
  panel(ctx, 58, 604, 770, 174, 15, 'rgba(33,54,66,.92)');
  text(ctx, 'SELL LIST  ·  TODAY’S CATCH', 82, 631, 15, COLORS.gold);
  drawTodayList(ctx, game, 82, 658, 720, 3);
  text(ctx, `TOTAL  ${creelValue(game)}c`, 82, 733, 16, '#bde4cf');
  text(ctx, 'Selling refills your purse for better tackle.', 82, 759, 12, COLORS.muted);
  button(ctx, 'SELL ALL', 848, 650, 152, 54);
  button(ctx, 'NEXT DAY', 1018, 650, 174, 54);
  text(ctx, 'ENTER next day  ·  S close shop', 1022, 744, 13, COLORS.muted, 'center');
  text(ctx, 'SELL ALL adds the listed total to your purse', 640, 791, 12, COLORS.muted, 'center');
}

function nextEffect(index, level) {
  if (level >= UPGRADES[index].prices.length) return 'All upgrades acquired';
  const gains = ['cast distance +12%', 'safe tension +10%', 'rare attraction +8%', 'night legend odds +6%', 'two more creel spaces'];
  return `Next: ${gains[index]}`;
}

function drawSummary(ctx, game) {
  text(ctx, 'DAY’S WORTH', 640, 72, 37, COLORS.gold, 'center');
  text(ctx, `${game.creel.length} fish landed   ·   ${creelValue(game)}c catch value   ·   ${game.coins}c purse`, 640, 112, 19, COLORS.text, 'center');
  const best = game.creel.slice().sort((a, b) => b.length - a.length)[0];
  text(ctx, best ? `Best fish  ${best.species.name}  ·  ${best.length} cm` : 'The tide kept every fish tonight.', 640, 148, 17, '#edc989', 'center');
  text(ctx, `${Object.keys(game.log).length} / ${SPECIES.length} species   ·   ${game.totalCaught} catches`, 640, 177, 15, COLORS.muted, 'center');
  panel(ctx, 80, 205, 1120, 508, 20, 'rgba(25,46,59,.95)');
  drawTodayList(ctx, game, 116, 246, 1050, 12);
  button(ctx, 'PIER SHOP', 260, 725, 230, 54);
  button(ctx, 'NEXT DAY', 790, 725, 230, 54);
}

function drawLog(ctx, game) {
  text(ctx, 'FIELD LOG', 640, 58, 34, COLORS.gold, 'center');
  const logSummary = `${Object.keys(game.log).length} / ${SPECIES.length} species` +
    `   ·   ${totalCatchCount(game)} catches   ·   ${game.coins} coins earned`;
  text(ctx, logSummary, 640, 91, 16, COLORS.text, 'center');
  for (let i = 0; i < SPECIES.length; i += 1) {
    const species = SPECIES[i]; const x = 48 + (i % 4) * 300; const y = 126 + Math.floor(i / 4) * 190;
    panel(ctx, x, y, 280, 164, 14, 'rgba(33,54,66,.92)');
    const best = game.log[species.name];
    if (best) drawFish(ctx, species, x + 90, y + 53, 150, 0, species.rarity >= 4);
    else text(ctx, '?', x + 90, y + 69, 42, '#809394', 'center');
    text(ctx, best ? species.name : 'Unknown fish', x + 18, y + 105, 16, best ? COLORS.text : COLORS.muted);
    text(ctx, best ? `Best ${best} cm · ${'★'.repeat(species.rarity)}` : 'Not yet in the log', x + 18, y + 136, 13, COLORS.muted);
  }
  button(ctx, 'BACK TO BAY', 510, 710, 260, 58);
}

function drawTodayList(ctx, game, x, y, width, maxRows = 2) {
  const catches = game.creel.slice(-maxRows);
  if (catches.length === 0) { text(ctx, 'No fish in the creel yet.', x, y + 16, 14, COLORS.muted); return; }
  const rowHeight = maxRows >= 10 ? 33 : maxRows >= 3 ? 19 : 23;
  catches.forEach((caught, index) => {
    const rowY = y + index * rowHeight;
    text(ctx, `${caught.species.name}  ·  ${caught.length} cm`, x, rowY, 14, COLORS.text);
    text(ctx, `${fishValue(caught)}c`, x + width, rowY, 14, '#c5e6d1', 'right');
  });
}

function totalCatchCount(game) {
  return game.totalCaught;
}

function creelValue(game) {
  return game.creel.reduce((total, caught) => total + fishValue(caught), 0);
}

export function panel(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); ctx.fill();
}

export function button(ctx, label, x, y, width, height = 48) {
  const gradient = ctx.createLinearGradient(x, y, x, y + height);
  gradient.addColorStop(0, '#c79561'); gradient.addColorStop(1, '#986744');
  panel(ctx, x, y, width, height, 12, gradient);
  text(ctx, label, x + width / 2, y + height / 2 + 6, 16, '#fff3dd', 'center');
}

export function text(ctx, value, x, y, size = 18, color = COLORS.text, align = 'left') {
  ctx.fillStyle = color; ctx.font = `600 ${size}px system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
}

function meter(ctx, x, y, width, height, amount, color) {
  panel(ctx, x, y, width, height, height / 2, '#344750');
  if (amount > 0) panel(ctx, x, y, Math.max(height, width * Math.min(1, amount)), height, height / 2, color);
}
