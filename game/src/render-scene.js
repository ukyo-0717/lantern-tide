import { HEIGHT, WIDTH } from './config.js';
import { drawFish, fishMouthPosition } from './render-fish.js';
import { SPECIES } from './species.js';

const TAU = Math.PI * 2;

/** Paint the full 1280×800 sky, bay, distant shore, pier, keeper, and current fishing action. */
export function drawScene(ctx, game, elapsed) {
  drawSky(ctx, game.period(), elapsed, game.hideMoon);
  drawHills(ctx, game.period());
  drawWater(ctx, game.period(), elapsed, game.hideMoon);
  drawSpotSilhouette(ctx, game.spot);
  drawPier(ctx, elapsed);
  drawKeeper(ctx);
  drawFishingAction(ctx, game, elapsed);
}

function drawSky(ctx, period, time, hideMoon = false) {
  const sky = ctx.createLinearGradient(0, 0, 0, 365);
  const stops = period === 'dusk'
    ? [['#d77964', 0], ['#b47d88', 0.48], ['#f4bc87', 1]]
    : period === 'night'
      ? [['#101c3c', 0], ['#283e65', 0.62], ['#566078', 1]]
      : [['#b86f89', 0], ['#e89b9a', 0.52], ['#f6cf9a', 1]];
  stops.forEach(([color, offset]) => sky.addColorStop(offset, color));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (period === 'night') drawStars(ctx);
  else drawClouds(ctx, time);

  if (period === 'night') {
    if (!hideMoon) {
      ctx.fillStyle = '#e6e6cf'; ctx.shadowColor = '#e9e6c9'; ctx.shadowBlur = 25;
      ctx.beginPath(); ctx.arc(800, 205, 22, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    }
  } else {
    ctx.fillStyle = '#ffe1a6'; ctx.shadowColor = '#ffd9a0'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(1040, 235, 28, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  }
}

function drawStars(ctx) {
  for (let i = 0; i < 68; i += 1) {
    const x = (i * 173 + 37) % WIDTH;
    const y = (i * 91 + 23) % 285;
    ctx.globalAlpha = 0.3 + (i % 5) * 0.12;
    ctx.fillStyle = '#fff4d2'; ctx.fillRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
}

function drawClouds(ctx, time) {
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff0d4';
  for (let i = 0; i < 5; i += 1) {
    const x = (i * 285 + time * (4 + i)) % 1450 - 80;
    const y = 94 + (i % 3) * 46;
    ctx.beginPath(); ctx.ellipse(x, y, 82, 15, -0.03, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 28, y - 10, 36, 14, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawHills(ctx, period) {
  ctx.fillStyle = period === 'night' ? '#202e43' : '#42505a';
  ctx.beginPath(); ctx.moveTo(0, 352);
  for (let x = 0; x <= WIDTH; x += 80) ctx.lineTo(x, 324 + Math.sin(x * 0.008) * 18 + Math.cos(x * 0.017) * 9);
  ctx.lineTo(WIDTH, 396); ctx.lineTo(0, 396); ctx.closePath(); ctx.fill();
  ctx.fillStyle = period === 'night' ? '#182a3b' : '#34484d';
  ctx.beginPath(); ctx.moveTo(0, 360);
  for (let x = 0; x <= WIDTH; x += 95) ctx.lineTo(x, 341 + Math.sin(x * 0.01 + 1.3) * 12);
  ctx.lineTo(WIDTH, 390); ctx.lineTo(0, 390); ctx.closePath(); ctx.fill();
  drawShoreWindows(ctx, period);
  drawLighthouse(ctx);
}

function drawShoreWindows(ctx, period) {
  for (let i = 0; i < 8; i += 1) {
    const x = 670 + i * 48;
    const y = 330 + (i % 3) * 3;
    ctx.fillStyle = period === 'night' ? '#f3c77d' : '#e7b890';
    ctx.fillRect(x, y, 5, 4); ctx.fillRect(x + 10, y + 6, 4, 4);
  }
}

function drawLighthouse(ctx) {
  ctx.fillStyle = '#d6d0b8'; ctx.beginPath();
  ctx.moveTo(1155, 345); ctx.lineTo(1163, 301); ctx.lineTo(1182, 301); ctx.lineTo(1190, 345); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#794c4c'; ctx.fillRect(1160, 297, 25, 7);
  ctx.fillStyle = '#ffe0a0'; ctx.shadowColor = '#ffd47b'; ctx.shadowBlur = 16;
  ctx.fillRect(1167, 308, 11, 12); ctx.shadowBlur = 0;
}

function drawWater(ctx, period, time, hideMoon = false) {
  const water = ctx.createLinearGradient(0, 350, 0, HEIGHT);
  water.addColorStop(0, period === 'night' ? '#24435a' : '#315566');
  water.addColorStop(0.5, period === 'night' ? '#15374a' : '#1d4554');
  water.addColorStop(1, '#1a3949');
  ctx.fillStyle = water; ctx.fillRect(0, 350, WIDTH, HEIGHT - 350);
  for (let i = 0; i < 28; i += 1) {
    const x = (i * 83 + Math.sin(i + time * 0.15) * 12) % WIDTH;
    const y = 370 + (i * 31) % 296;
    ctx.strokeStyle = `rgba(205,226,215,${0.1 + (i % 5) * 0.025})`;
    ctx.lineWidth = i % 4 === 0 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 3, x + 48, y); ctx.stroke();
  }
  for (let i = 0; i < 20; i += 1) {
    const x = (i * 97 + Math.sin(time + i) * 18) % WIDTH;
    const y = 650 + i * 7;
    ctx.globalAlpha = 0.13 + (i % 3) * 0.035; ctx.strokeStyle = '#c3dcd4';
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 27 + i % 5 * 4, y + 1); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // A few ripples remain visible in the 12px edge beneath the hint bar.
  for (let i = 0; i < 7; i += 1) {
    const x = (i * 191 + 43) % WIDTH;
    ctx.globalAlpha = 0.22; ctx.strokeStyle = '#c3dcd4'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, 791 + (i % 3) * 2); ctx.lineTo(x + 20, 791 + (i % 3) * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (period === 'night' && !hideMoon) drawMoonReflection(ctx, time);
  for (const x of [62, 214, 374]) drawLanternReflection(ctx, x, time);
}

function drawMoonReflection(ctx, time) {
  for (let i = 0; i < 18; i += 1) {
    const x = 800 + Math.sin(i * 1.9 + time * 0.4) * (2 + i * 0.8);
    const y = 365 + i * 17;
    ctx.globalAlpha = 0.45 - i * 0.018;
    ctx.strokeStyle = '#ffe1a1'; ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 8 + (i % 4) * 3, y + 1); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawLanternReflection(ctx, x, time) {
  for (let i = 0; i < 8; i += 1) {
    const y = 377 + i * 27;
    const spread = 5 + i * 3;
    const offset = Math.sin(time * 0.6 + i) * 6;
    ctx.globalAlpha = 0.48 - i * 0.04;
    ctx.strokeStyle = '#ffc76f'; ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath(); ctx.moveTo(x - spread + offset, y); ctx.lineTo(x + spread + offset, y + 1); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSpotSilhouette(ctx, spotIndex) {
  ctx.strokeStyle = '#1b383d'; ctx.lineWidth = 5;
  if (spotIndex === 1) {
    drawCoveReeds(ctx);
  } else if (spotIndex === 2) {
    ctx.fillStyle = 'rgba(7,23,40,.34)';
    ctx.beginPath();
    ctx.moveTo(510, 359);
    ctx.quadraticCurveTo(760, 348, 922, 357);
    ctx.quadraticCurveTo(1080, 365, 1220, 354);
    ctx.lineTo(1220, 371);
    ctx.quadraticCurveTo(890, 367, 510, 372);
    ctx.closePath();
    ctx.fill();
  } else if (spotIndex === 3) {
    for (let i = 0; i < 7; i += 1) {
      const x = 510 + i * 110; const h = 36 + (i % 3) * 20;
      ctx.fillStyle = '#384955'; ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x + 18, 380 - h); ctx.lineTo(x + 55, 380); ctx.closePath(); ctx.fill();
    }
  }
  drawShoreReeds(ctx);
}

function drawCoveReeds(ctx) {
  ctx.lineWidth = 1.6;
  const clusters = [[482, 6], [544, 5], [1080, 6], [1142, 5]];
  for (const [start, count] of clusters) {
    for (let i = 0; i < count; i += 1) {
      const x = start + i * 11;
      const height = 22 + ((i * 13 + start) % 33);
      const lean = (i % 2 ? 1 : -1) * (3 + i % 4);
      const tipX = x + lean;
      const tipY = 379 - height;
      ctx.beginPath(); ctx.moveTo(x, 379);
      ctx.quadraticCurveTo(x + lean * 0.35, 379 - height * 0.58, tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#a9986c' : '#b6a274';
      ctx.beginPath(); ctx.ellipse(tipX, tipY, 2.2, 1.4, -0.15, 0, TAU); ctx.fill();
    }
  }
  ctx.lineWidth = 5;
}

function drawShoreReeds(ctx) {
  ctx.strokeStyle = '#243f42'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x, height] of [[474, 32], [493, 44], [516, 27], [1088, 30], [1110, 42], [1131, 27]]) {
    ctx.beginPath(); ctx.moveTo(x, 378); ctx.quadraticCurveTo(x - 5, 378 - height * 0.65, x - 3, 378 - height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, 378); ctx.quadraticCurveTo(x + 10, 378 - height * 0.72, x + 14, 378 - height * 0.86); ctx.stroke();
  }
}

function drawPier(ctx, time) {
  const deck = ctx.createLinearGradient(0, 384, 0, 474);
  deck.addColorStop(0, '#987054'); deck.addColorStop(0.4, '#63483c'); deck.addColorStop(1, '#3c3436');
  ctx.fillStyle = deck; ctx.fillRect(0, 383, 456, 91);
  for (let y = 391; y < 470; y += 17) {
    ctx.strokeStyle = y % 2 ? 'rgba(239,195,140,.32)' : 'rgba(27,27,31,.4)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(454, y); ctx.stroke();
  }
  for (let x = 16; x < 454; x += 66) {
    ctx.strokeStyle = 'rgba(32,27,31,.48)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 387); ctx.lineTo(x, 472); ctx.stroke();
  }
  for (const x of [28, 144, 260, 376]) {
    ctx.fillStyle = '#302d34'; ctx.fillRect(x, 451, 17, 212);
    ctx.fillStyle = '#795644'; ctx.fillRect(x + 3, 451, 5, 208);
  }
  for (const x of [62, 214, 374]) drawPierLantern(ctx, x, time);
  drawGearProps(ctx);
}

function drawPierLantern(ctx, x, time) {
  ctx.fillStyle = '#352d34'; ctx.fillRect(x - 4, 285, 8, 103);
  ctx.fillStyle = '#d6aa69'; ctx.fillRect(x - 12, 278, 24, 25);
  ctx.fillStyle = '#ffcf79'; ctx.shadowColor = '#ffc66c'; ctx.shadowBlur = 24 + Math.sin(time * 2 + x) * 3;
  ctx.beginPath(); ctx.arc(x, 290, 8, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#44343a'; ctx.fillRect(x - 14, 273, 28, 5);
}

function drawGearProps(ctx) {
  // Catch creel with two fish tails peeking out, plus a latched tackle box.
  ctx.fillStyle = '#76533e';
  ctx.beginPath(); ctx.moveTo(276, 429); ctx.lineTo(319, 429);
  ctx.lineTo(313, 459); ctx.lineTo(281, 459); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c09a68'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(297, 429, 22, 7, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#b7c6bd';
  ctx.beginPath(); ctx.moveTo(291, 426); ctx.lineTo(279, 415);
  ctx.lineTo(295, 423); ctx.lineTo(308, 412); ctx.lineTo(299, 428); ctx.fill();
  ctx.fillStyle = '#3e5960'; ctx.fillRect(333, 435, 43, 25); ctx.fillStyle = '#66827e'; ctx.fillRect(338, 429, 32, 8);
  ctx.fillStyle = '#ddbd79'; ctx.fillRect(352, 440, 6, 5);
}

function drawKeeper(ctx) {
  // Warm coat, sea-green trousers, boots, arms, scarf and a brimmed cap.
  ctx.fillStyle = '#293b40'; ctx.fillRect(336, 407, 16, 39); ctx.fillRect(356, 407, 16, 39);
  ctx.fillStyle = '#302e32'; ctx.fillRect(331, 443, 25, 8); ctx.fillRect(354, 443, 25, 8);
  ctx.fillStyle = '#bd7654';
  ctx.beginPath(); ctx.moveTo(329, 350); ctx.lineTo(370, 350);
  ctx.lineTo(381, 414); ctx.lineTo(322, 414); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e7b183'; ctx.fillRect(340, 338, 21, 24);
  ctx.fillStyle = '#3a2f32';
  ctx.beginPath(); ctx.arc(346, 347, 1.6, 0, TAU); ctx.arc(355, 347, 1.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#74483f'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(346, 354); ctx.quadraticCurveTo(351, 358, 356, 354); ctx.stroke();
  ctx.fillStyle = '#5d8580'; ctx.beginPath(); ctx.moveTo(339, 359);
  ctx.lineTo(361, 359); ctx.lineTo(356, 369); ctx.lineTo(345, 366); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#29333d'; ctx.beginPath(); ctx.arc(350, 330, 20, Math.PI, TAU); ctx.fill();
  ctx.fillRect(328, 329, 44, 5); ctx.fillStyle = '#d3a75e'; ctx.fillRect(344, 326, 13, 4);
  ctx.strokeStyle = '#bd7654'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(332, 365); ctx.lineTo(365, 375); ctx.stroke();
  // A rod with an obvious bend while hauling a fish.
  ctx.strokeStyle = '#d3a575'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(366, 373); ctx.quadraticCurveTo(450, 278, 536, 280); ctx.stroke();
  ctx.fillStyle = '#8f5f44'; ctx.fillRect(360, 368, 18, 7);
}

function drawFishingAction(ctx, game, time) {
  const active = ['flying', 'waiting', 'nibble', 'bite', 'fight', 'landed'].includes(game.phase);
  const rodTip = { x: 536, y: 280 };
  if (game.phase === 'fight' || game.phase === 'landed') {
    drawFight(ctx, game, time, rodTip);
  } else if (active) {
    drawCastingLine(ctx, game, rodTip);
    if (game.phase === 'bite' || game.phase === 'nibble') drawBiteFish(ctx, game, time);
  }
}

function drawCastingLine(ctx, game, rodTip) {
  const bobber = game.phase === 'bite' ? { x: 742, y: 421 } : { x: 742, y: 487 };
  ctx.strokeStyle = '#f0e4c5'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(630, 344, bobber.x, bobber.y); ctx.stroke();
  ctx.fillStyle = '#f4e8ca'; ctx.beginPath(); ctx.arc(bobber.x, bobber.y, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8755f'; ctx.fillRect(bobber.x - 3, bobber.y - 13, 6, 12);
  if (game.phase === 'bite') {
    ctx.strokeStyle = 'rgba(244,222,157,.78)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.ellipse(bobber.x, bobber.y + 4, 23 + i * 15, 9 + i * 8, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = '#273b48'; ctx.beginPath(); ctx.arc(814, 355, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f5dba2'; ctx.beginPath(); ctx.arc(814, 355, 31, 0, TAU); ctx.fill();
    ctx.fillStyle = '#293849'; ctx.font = 'bold 46px system-ui'; ctx.textAlign = 'center'; ctx.fillText('!', 814, 371);
  }
}

function drawBiteFish(ctx, game, time) {
  const fish = game.approachingFish || SPECIES[0];
  drawFish(ctx, fish, 744, 473 + Math.sin(time * 2) * 3, 150, -0.12, false);
  ctx.globalAlpha = 0.17; ctx.fillStyle = '#a5c9c5';
  ctx.beginPath(); ctx.ellipse(746, 484, 94, 16, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
}

function drawFight(ctx, game, time, rodTip) {
  const fish = game.fish || SPECIES[5];
  const fishX = 834 + Math.sin(time * 4.2) * 8;
  const fishY = 397 + Math.sin(time * 6.5) * 7;
  const angle = -0.16 + Math.sin(time * 5) * 0.09;
  const mouth = fishMouthPosition(fishX, fishY, 230, fish, angle);
  const entry = { x: 726, y: 365 };
  // One continuous taut line: rod tip to visible surface entry to the hooked fish's mouth.
  ctx.strokeStyle = '#f4e7c7'; ctx.lineWidth = 2.5; ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y); ctx.quadraticCurveTo(624, 337, entry.x, entry.y);
  ctx.quadraticCurveTo(806, 378, mouth.x, mouth.y); ctx.stroke();

  // Wake rings and individual flying droplets make the fish visibly break the surface.
  ctx.fillStyle = 'rgba(193,225,222,.24)'; ctx.beginPath(); ctx.ellipse(fishX - 2, 417, 146, 19, -0.06, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(225,246,239,.72)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(fishX - 2, 409, 125, 19, -0.06, 0.05, Math.PI * 0.93); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(fishX + 9, 423, 92, 13, 0.04, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = 'rgba(223,242,231,.56)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(fishX - 66, 414); ctx.lineTo(fishX - 150, 376);
  ctx.lineTo(fishX - 203, 372); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fishX - 70, 420); ctx.lineTo(fishX - 150, 454);
  ctx.lineTo(fishX - 198, 459); ctx.stroke();
  for (let i = 0; i < 16; i += 1) {
    const x = fishX - 103 + i * 24;
    const y = 355 + ((i * 31 + Math.floor(time * 8)) % 48);
    const lift = 9 + (i % 4) * 5;
    ctx.fillStyle = i % 2 ? '#d6eee7' : '#b4d8d3';
    ctx.beginPath(); ctx.ellipse(x, y - lift, 3 + (i % 3), 7 + (i % 4), -0.4, 0, TAU); ctx.fill();
  }
  drawFish(ctx, fish, fishX, fishY, 230, angle, fish.rarity >= 4);
}
