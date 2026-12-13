import { createAudio } from './audio.js';
import { createGame } from './sim.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const requestedSeed = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isInteger(requestedSeed) ? requestedSeed : 20261213;
const canvas = document.querySelector('canvas');
const game = createGame(seed);
const audio = createAudio();
const renderer = createRenderer(canvas);
const input = createInput(canvas, game, audio);
const shotName = params.get('shot');
let previousPhase = game.phase;
let redCreakAt = 0;
let lastFrame = performance.now();

if (shotName) stageShot(shotName, game);

function playPhaseSound(now) {
  if (game.phase !== previousPhase) {
    if (game.phase === 'flying') audio.play('cast');
    if (game.phase === 'waiting') audio.play('splash');
    if (game.phase === 'nibble') audio.play('nibble');
    if (game.phase === 'bite') audio.play('bite');
    if (game.phase === 'fight') audio.play('splash');
    if (game.phase === 'landed') audio.play('catch');
    previousPhase = game.phase;
  }
  if (game.phase === 'fight' && game.reeling) audio.play('reel');
  if (game.phase === 'fight' && game.tension > 0.82 && now - redCreakAt > 260) {
    redCreakAt = now; audio.play('creak');
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shotName) {
    input.update(dt);
    if (game.screen === 'play') game.tick(dt);
    playPhaseSound(now);
  }
  renderer.draw(game, dt);
  if (shotName) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
