/** Draw a recognizable species silhouette and return its mouth position for the hook line. */
export function drawFish(ctx, species, x, y, length, rotation = 0, glow = false) {
  const shape = species?.shape || 'perch';
  const height = shape === 'ray' ? length * 0.62 : shape === 'eel' ? length * 0.24 : length * 0.43;
  const sx = length / 200;
  const sy = height / 70;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(sx, sy);
  if (glow) { ctx.shadowColor = species.accent; ctx.shadowBlur = 20; }
  ctx.fillStyle = species.color;
  ctx.strokeStyle = '#172b38';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';

  if (shape === 'ray') drawRay(ctx, species);
  else if (shape === 'eel') drawEel(ctx, species);
  else drawBodyFish(ctx, species, shape);

  ctx.shadowBlur = 0;
  drawPatterns(ctx, species, shape);
  drawEye(ctx, shape);
  ctx.restore();
  return fishMouthPosition(x, y, length, species, rotation);
}

/** World position where the hook line should meet this species' head. */
export function fishMouthPosition(x, y, length, species, rotation = 0) {
  const shape = species?.shape || 'perch';
  const localX = shape === 'ray' || shape === 'eel' || shape === 'pike'
    ? length * 0.5
    : length * 0.405;
  const height = shape === 'ray' ? length * 0.62 : shape === 'eel' ? length * 0.24 : length * 0.43;
  const localY = shape === 'eel' ? -height * 0.08 : shape === 'pike' ? -height * 0.02 : 0;
  return {
    x: x + Math.cos(rotation) * localX - Math.sin(rotation) * localY,
    y: y + Math.sin(rotation) * localX + Math.cos(rotation) * localY,
  };
}

function drawRay(ctx, species) {
  ctx.beginPath();
  ctx.moveTo(-100, 0); ctx.quadraticCurveTo(-70, -3, -48, -28);
  ctx.lineTo(-10, -35); ctx.lineTo(35, -13); ctx.lineTo(100, 0);
  ctx.lineTo(35, 13); ctx.lineTo(-10, 35); ctx.lineTo(-48, 28);
  ctx.quadraticCurveTo(-70, 3, -100, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = species.accent; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-97, 0); ctx.quadraticCurveTo(-120, 10, -130, 7); ctx.stroke();
  ctx.fillStyle = species.accent;
  for (const [x, y, r] of [[-36, -14, 4], [-6, -19, 5], [26, -9, 4], [-26, 13, 4], [8, 17, 5], [47, 1, 3]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#233b45'; ctx.beginPath(); ctx.arc(75, -2, 3.5, 0, 7); ctx.fill();
}

function drawEel(ctx, species) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = species.color; ctx.lineWidth = 31;
  ctx.beginPath(); ctx.moveTo(-100, 10); ctx.bezierCurveTo(-55, -28, -14, 30, 35, -8); ctx.quadraticCurveTo(68, -26, 100, -8); ctx.stroke();
  ctx.strokeStyle = species.accent; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-93, 10); ctx.bezierCurveTo(-52, -21, -15, 22, 31, -8); ctx.quadraticCurveTo(65, -22, 94, -9); ctx.stroke();
  ctx.fillStyle = species.color; ctx.beginPath(); ctx.moveTo(-100, 10); ctx.lineTo(-113, -3); ctx.lineTo(-109, 15); ctx.closePath(); ctx.fill();
}

function drawBodyFish(ctx, species, shape) {
  const tall = ['sunfish', 'carp', 'koi'].includes(shape);
  ctx.beginPath();
  if (shape === 'pike') {
    ctx.moveTo(-91, 0); ctx.lineTo(-100, -15); ctx.lineTo(-72, -7); ctx.quadraticCurveTo(-18, -20, 45, -8);
    ctx.lineTo(100, -2); ctx.lineTo(76, 6); ctx.quadraticCurveTo(5, 25, -72, 8); ctx.closePath();
  } else {
    ctx.ellipse(0, 0, 81, tall ? 33 : 25, 0, 0, Math.PI * 2);
  }
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = species.color;
  ctx.beginPath(); ctx.moveTo(-72, 0); ctx.lineTo(-104, -27); ctx.lineTo(-96, 0); ctx.lineTo(-104, 27); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = species.accent;
  ctx.beginPath();
  if (shape === 'perch' || shape === 'bass' || shape === 'pike') {
    ctx.moveTo(-34, -19); ctx.lineTo(-13, -49); ctx.lineTo(9, -20); ctx.lineTo(44, -14); ctx.closePath();
  } else {
    ctx.moveTo(-38, -20); ctx.quadraticCurveTo(-8, -55, 30, -20); ctx.closePath();
  }
  ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5, 20); ctx.lineTo(20, 47); ctx.lineTo(38, 17); ctx.closePath(); ctx.fill();
  if (shape === 'catfish') {
    ctx.strokeStyle = species.accent; ctx.lineWidth = 2.8;
    for (const direction of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(75, 3); ctx.quadraticCurveTo(103, direction * 10, 114, direction * 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(69, 7); ctx.quadraticCurveTo(89, direction * 18, 96, direction * 28); ctx.stroke();
    }
  }
}

function drawPatterns(ctx, species, shape) {
  if (shape === 'ray' || shape === 'eel') return;
  ctx.fillStyle = species.accent;
  if (shape === 'perch' || shape === 'bass') {
    ctx.strokeStyle = species.accent; ctx.lineWidth = 5;
    for (let x = -45; x <= 38; x += 22) {
      ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(x + 9, 20); ctx.stroke();
    }
  } else if (shape === 'koi') {
    for (const [x, y] of [[-30, -9], [0, 10], [35, -9]]) {
      ctx.beginPath(); ctx.ellipse(x, y, 12, 8, -0.25, 0, 7); ctx.fill();
    }
  } else if (shape === 'carp' || shape === 'sturgeon' || shape === 'trout') {
    for (let x = -45; x <= 45; x += 18) {
      ctx.beginPath(); ctx.arc(x, -4 + (x % 2) * 6, 3, 0, 7); ctx.fill();
      if (shape === 'sturgeon') { ctx.beginPath(); ctx.arc(x, 9, 2.4, 0, 7); ctx.fill(); }
    }
  } else {
    for (let x = -26; x <= 28; x += 18) {
      ctx.beginPath(); ctx.ellipse(x, 0, 4, 12, 0.25, 0, 7); ctx.fill();
    }
  }
}

function drawEye(ctx, shape) {
  const eyeX = shape === 'ray' ? 69 : 66;
  ctx.fillStyle = '#fff4d4'; ctx.beginPath(); ctx.arc(eyeX, -8, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#102b38'; ctx.beginPath(); ctx.arc(eyeX + 1, -8, 2.6, 0, 7); ctx.fill();
}
