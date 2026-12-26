// Keyboard, mouse and touch: WASD or arrows walk, a mouse click drops a
// walking target the hero strolls to, and the on-screen pad mirrors the keys.

import { cameraFor } from './render.js';

export function createInput(canvas, player) {
  const keys = {};
  addEventListener('keydown', (event) => { keys[event.code] = true; });
  addEventListener('keyup', (event) => { keys[event.code] = false; });
  document.querySelectorAll('#pad button').forEach((button) => {
    const code = button.dataset.key;
    button.addEventListener('pointerdown', () => { keys[code] = true; });
    button.addEventListener('pointerup', () => { keys[code] = false; });
    button.addEventListener('pointerleave', () => { keys[code] = false; });
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cam = cameraFor(player);
    player.target = {
      x: cam.x + (event.clientX - rect.left) * scaleX,
      y: cam.y + (event.clientY - rect.top) * scaleY,
    };
  });
  return keys;
}

export function readDirection(keys) {
  let dx = 0;
  let dy = 0;
  if (keys.ArrowLeft || keys.KeyA) dx -= 1;
  if (keys.ArrowRight || keys.KeyD) dx += 1;
  if (keys.ArrowUp || keys.KeyW) dy -= 1;
  if (keys.ArrowDown || keys.KeyS) dy += 1;
  if (dx !== 0 && dy !== 0) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
  return { dx, dy };
}
