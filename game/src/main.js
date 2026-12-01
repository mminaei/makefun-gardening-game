// Sunpatch Garden entry point: loads the painted art, builds the garden, wires input
// and runs the frame loop. With ?shot=<name> it stages a screenshot scene instead of
// the fresh garden, then keeps rendering that scene so a capture sees the real game.

import { FIELD } from './config.js';
import { createGarden } from './state.js';
import { drawGarden } from './render.js';
import { handlePress, handleKey, canvasPoint } from './input.js';
import { stageShot } from './shots.js';

const ART_FILES = {
  backdrop: './art/backdrop.png',
  soil: './art/soil.png',
  sprout: './art/sprout.png',
  growing: './art/growing.png',
  tomato: './art/tomato.png',
  pumpkin: './art/pumpkin.png',
};

function loadArt() {
  const images = {};
  for (const [name, src] of Object.entries(ART_FILES)) {
    const img = new Image();
    img.src = src;
    images[name] = img;
  }
  return images;
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const images = loadArt();
  const state = createGarden();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) stageShot(state, shot);

  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(canvas, event);
    handlePress(state, point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    handleKey(state, event.key);
  });

  function frame() {
    if (state.wateringTicks > 0) state.wateringTicks -= 1;
    drawGarden(ctx, state, images);
    const status = document.getElementById('status');
    if (status) status.textContent = state.message;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
