import { BAITS, SPOTS } from './spots.js';

/** Bind keyboard and pointer input to the game and synthesized audio. */
export function createInput(canvas, game, audio) {
  const keys = new Set();
  let charging = false;
  let pointerReeling = false;
  const wakeAudio = () => audio.unlock();

  function switchSpot(direction) {
    const next = (game.spot + direction + SPOTS.length) % SPOTS.length;
    if (SPOTS[next].unlock <= game.day) game.spot = next;
  }
  function cycleBait(direction) { game.bait = (game.bait + direction + BAITS.length) % BAITS.length; }
  function confirm() {
    if (game.screen === 'title') { game.screen = 'play'; game.events = ''; }
    else if (game.screen === 'summary') game.screen = 'shop';
    else if (game.screen === 'shop') game.nextDay();
    else if (game.screen === 'log') game.screen = 'play';
    else if (game.phase === 'bite' || game.phase === 'nibble') game.hook();
    else if (game.phase === 'card') { game.phase = 'idle'; game.events = ''; }
    else if (game.phase === 'idle') game.cast();
  }
  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (event.repeat && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) return;
    keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    wakeAudio();
    if (key === 'm') { game.soundOn = audio.toggle(); return; }
    if (key === 's') { game.screen = game.screen === 'shop' ? 'play' : 'shop'; return; }
    if (key === 'c') { game.screen = game.screen === 'log' ? 'play' : 'log'; return; }
    if (key === 'enter') { confirm(); return; }
    if (key === 'arrowleft') switchSpot(-1);
    if (key === 'arrowright') switchSpot(1);
    if (key === 'arrowup') cycleBait(1);
    if (key === 'arrowdown') cycleBait(-1);
    if (key === ' ') {
      if (game.phase === 'fight') game.reeling = true;
      else if (game.phase === 'bite' || game.phase === 'nibble') game.hook();
      else if (game.phase === 'idle') charging = true;
    }
  }
  function onKeyUp(event) {
    const key = event.key.toLowerCase(); keys.delete(key);
    if (key === ' ') {
      if (game.phase === 'fight') game.reeling = false;
      else if (charging) { game.cast(); charging = false; }
    }
  }
  function onPointerDown(event) {
    wakeAudio();
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 1280 / bounds.width;
    const y = (event.clientY - bounds.top) * 800 / bounds.height;
    if (game.screen === 'title') { game.screen = 'play'; return; }
    if (game.screen === 'summary') { if (x > 640) game.nextDay(); else game.screen = 'shop'; return; }
    if (game.screen === 'shop') {
      if (y > 640 && x > 1000) game.nextDay();
      else if (y > 640 && x > 820 && x < 1010) { if (game.sell() > 0) audio.play('coin'); }
      else if (y > 110 && y < 600) game.buy(Math.round((y - 163) / 96));
      return;
    }
    if (game.screen === 'log') { game.screen = 'play'; return; }
    if (game.phase === 'fight') { pointerReeling = true; game.reeling = true; return; }
    if (game.phase === 'bite' || game.phase === 'nibble') { game.hook(); return; }
    if (game.phase === 'card') { game.phase = 'idle'; game.events = ''; return; }
    if (game.phase !== 'idle') return;
    if (y > 690 && x > 790 && x < 1020) switchSpot(1);
    else if (y > 690 && x > 1020) cycleBait(1);
    else charging = true;
  }
  function onPointerUp() {
    if (pointerReeling) { pointerReeling = false; game.reeling = false; }
    else if (charging) { game.cast(); charging = false; }
  }
  function update(dt) {
    if (keys.has('a')) game.aim = Math.max(-40, game.aim - 30 * dt);
    if (keys.has('d')) game.aim = Math.min(40, game.aim + 30 * dt);
    if (charging) game.power = Math.min(1, game.power + dt * 0.18);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return { update, confirm };
}
