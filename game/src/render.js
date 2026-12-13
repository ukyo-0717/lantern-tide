import { HEIGHT, WIDTH } from './config.js';
import { drawOverlayScreen, drawHud } from './render-hud.js';
import { drawScene } from './render-scene.js';

/** Keep one fixed logical 1280×800 drawing surface, independent of CSS or device pixel ratio. */
export function createRenderer(canvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  let elapsed = 0;

  function draw(game, dt = 1 / 60) {
    elapsed += dt;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#1a3949';
    context.fillRect(0, 0, WIDTH, HEIGHT);
    if (['shop', 'summary', 'log'].includes(game.screen)) {
      drawOverlayScreen(context, game);
      return;
    }
    drawScene(context, game, elapsed);
    drawHud(context, game);
    if (game.events && game.phase === 'idle' && game.screen === 'play') {
      context.fillStyle = '#ffe3a5'; context.font = '600 21px system-ui'; context.textAlign = 'center';
      context.fillText(game.events, 646, 604);
    }
  }

  return { draw };
}
