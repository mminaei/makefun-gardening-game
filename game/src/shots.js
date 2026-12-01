// Screenshot scenes behind ?shot=spring|water|harvest. Each scene builds a real garden
// through the game's own rules (plant, water, end the day), so a screenshot is always a
// genuine render of a garden a player could actually reach, never a staged picture.

import { plantBed, waterBed, harvestBed, endDay } from './garden.js';

function plant(state, bedIndex, cropId) {
  state.tool = cropId;
  plantBed(state, state.beds[bedIndex]);
}

function growDays(state, days, waterIndexes) {
  for (let d = 0; d < days; d += 1) {
    state.tool = 'can';
    for (const i of waterIndexes) waterBed(state, state.beds[i]);
    endDay(state);
  }
}

/** Spring planting: seeds, sprouts and growing crops side by side, seed in hand. */
export function stageSpringShot(state) {
  plant(state, 0, 'tomato');
  plant(state, 1, 'carrot');
  plant(state, 2, 'pumpkin');
  plant(state, 4, 'melon');
  plant(state, 5, 'tomato');
  growDays(state, 1, [0, 1, 2, 4, 5]);
  plant(state, 8, 'carrot');
  growDays(state, 1, [0, 2, 4]);
  plant(state, 9, 'pumpkin');
  state.wateringTicks = 0;
  state.tool = 'carrot';
  state.message = 'Spring in Sunpatch Garden: seeds, sprouts and growing crops in the beds.';
  return state;
}

/** High summer: the watering can in hand and mid-watering, thirsty and ready crops. */
export function stageWaterShot(state) {
  plant(state, 0, 'tomato');
  plant(state, 1, 'tomato');
  plant(state, 2, 'melon');
  plant(state, 3, 'carrot');
  plant(state, 5, 'pumpkin');
  plant(state, 6, 'carrot');
  growDays(state, 3, [0, 1, 2, 3, 5, 6]);
  plant(state, 8, 'tomato');
  growDays(state, 1, [2, 5, 8]);
  plant(state, 9, 'carrot');
  growDays(state, 3, []);
  state.tool = 'can';
  waterBed(state, state.beds[8]);
  state.message = 'Summer: the watering can in hand, mid-watering. Tomatoes glow ready to pick.';
  return state;
}

/** Autumn harvest: pumpkins ready, a basket filling up, coins earned, calendar turned. */
export function stageHarvestShot(state) {
  plant(state, 0, 'pumpkin');
  plant(state, 1, 'pumpkin');
  plant(state, 2, 'tomato');
  plant(state, 4, 'melon');
  plant(state, 5, 'carrot');
  growDays(state, 5, [0, 1, 2, 4, 5]);
  growDays(state, 9, [0, 1, 4]);
  state.tool = 'hand';
  harvestBed(state, state.beds[2]);
  harvestBed(state, state.beds[5]);
  plant(state, 2, 'carrot');
  plant(state, 9, 'tomato');
  state.wateringTicks = 0;
  state.tool = 'hand';
  state.message = 'Autumn: pumpkins glow ready, and the harvest basket already holds tomato and carrot.';
  return state;
}

/** Pick a scene by name; unknown names fall back to the spring scene. */
export function stageShot(state, name) {
  if (name === 'water') return stageWaterShot(state);
  if (name === 'harvest') return stageHarvestShot(state);
  return stageSpringShot(state);
}
