// Mouse and keyboard input: clicks land on beds, seed packets, buy buttons and tools;
// keys pick tools and end the day. Hit boxes are computed from the same layout the
// renderer draws, so what you see is exactly what you can click.

import { FIELD, CROP_ORDER } from './config.js';
import { useToolOnBed, buySeed, endDay } from './garden.js';

const PANEL_Y = 648;

function bedAt(state, x, y) {
  for (const bed of state.beds) {
    if (x >= bed.x && x <= bed.x + bed.w && y >= bed.y && y <= bed.y + bed.h) return bed;
  }
  return null;
}

function seedPacketAt(x, y) {
  if (y < PANEL_Y + 34 || y > PANEL_Y + 86) return null;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const px = 28 + i * 168;
    if (x >= px && x <= px + 156) return { cropId: CROP_ORDER[i], buy: x >= px + 128 };
  }
  return null;
}

/** Route one pointer press at canvas coordinates (x, y). */
export function handlePress(state, x, y) {
  if (x >= 1080 && x <= 1252 && y >= 16 && y <= 68) return endDay(state);
  if (x >= 1052 && x <= 1252 && y >= PANEL_Y + 96 && y <= PANEL_Y + 140) {
    state.tool = 'can';
    state.message = 'Watering can in hand. Click a planted bed to water it.';
    return state;
  }
  if (x >= 1024 && x <= 1244 && y >= 98 && y <= 182) {
    state.tool = x < 1134 ? 'can' : 'hand';
    state.message = state.tool === 'can' ? 'Watering can in hand.' : 'Harvest hand ready. Click a glowing crop.';
    return state;
  }
  const packet = seedPacketAt(x, y);
  if (packet) {
    if (packet.buy) return buySeed(state, packet.cropId);
    state.tool = packet.cropId;
    state.message = `${packet.cropId} seed in hand. Click an empty bed to plant it.`;
    return state;
  }
  const bed = bedAt(state, x, y);
  if (bed) return useToolOnBed(state, bed);
  return state;
}

/** Route one key: 1-4 seeds, W the watering can, H the hand, N the next day. */
export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === 'n') return endDay(state);
  if (k === 'w') {
    state.tool = 'can';
    state.message = 'Watering can in hand. Click a planted bed to water it.';
    return state;
  }
  if (k === 'h') {
    state.tool = 'hand';
    state.message = 'Harvest hand ready. Click a glowing crop.';
    return state;
  }
  const idx = ['1', '2', '3', '4'].indexOf(k);
  if (idx >= 0) {
    state.tool = CROP_ORDER[idx];
    state.message = `${CROP_ORDER[idx]} seed in hand. Click an empty bed to plant it.`;
  }
  return state;
}

/** Convert a browser pointer event into canvas coordinates for a scaled canvas. */
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}
