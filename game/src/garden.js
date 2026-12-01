// Gardening rules: planting, watering, harvesting, buying seeds and the turn of a day.
// Pure state transitions, so the screenshot scenes and the live game share exactly these rules.

import { CROPS, STAGE_MATURE, CAN_CAPACITY } from './config.js';
import { seasonForDay } from './state.js';

/** Growth stage 0..3 for a bed, derived from its crop and its watered-day progress. */
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  if (bed.growth >= crop.daysToGrow) return STAGE_MATURE;
  if (bed.growth <= 0) return 0;
  if (bed.growth < crop.daysToGrow / 2) return 1;
  return 2;
}

function say(state, text) {
  state.message = text;
  return state;
}

/** Plant the selected seed in an empty bed, if the player owns one. */
export function plantBed(state, bed) {
  const cropId = state.tool;
  const crop = CROPS[cropId];
  if (!crop) return say(state, 'Pick a seed packet from the seed shelf first.');
  if (bed.crop) return say(state, 'That bed is taken. Water it, or harvest when it is ready.');
  if ((state.seeds[cropId] ?? 0) <= 0) return say(state, `No ${crop.name} seeds left. Buy more with the + button.`);
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.watered = false;
  bed.moisture = 1;
  state.lastAction = { kind: 'plant', bed: bed.index };
  return say(state, `${crop.name} planted. Give it water with the watering can.`);
}

/** Water a planted bed with the can the player carries. Refills are free at the pump. */
export function waterBed(state, bed) {
  if (!bed.crop) return say(state, 'Nothing to water in an empty bed. Plant a seed first.');
  if (stageOf(bed) === STAGE_MATURE) return say(state, 'That crop is ready. Click it with the hand tool to harvest.');
  if (bed.watered) return say(state, 'Already watered today. End the day to let it drink.');
  if (state.canWater <= 0) {
    state.canWater = CAN_CAPACITY;
    return say(state, 'The can ran dry, so you refilled it at the pump. Water again!');
  }
  state.canWater -= 1;
  bed.watered = true;
  bed.moisture = 3;
  state.wateringBed = bed.index;
  state.wateringTicks = 18;
  state.lastAction = { kind: 'water', bed: bed.index };
  return say(state, 'Watered. End the day and watch it grow.');
}

/** Harvest a mature crop into the harvest inventory and earn its coins. */
export function harvestBed(state, bed) {
  if (!bed.crop) return say(state, 'An empty bed has nothing to harvest.');
  if (stageOf(bed) !== STAGE_MATURE) return say(state, 'Not ready yet. Crops harvest when they glow gold.');
  const crop = CROPS[bed.crop];
  state.harvest[bed.crop] += 1;
  state.totalHarvested += 1;
  state.coins += crop.value;
  state.lastAction = { kind: 'harvest', bed: bed.index };
  bed.crop = null;
  bed.growth = 0;
  bed.watered = false;
  bed.moisture = 0;
  return say(state, `Harvested a ${crop.name}! +${crop.value} coins, stored in the harvest basket.`);
}

/** Buy one seed of the selected crop with harvest coins. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return state;
  if (state.coins < crop.seedCost) return say(state, `A ${crop.name} seed costs ${crop.seedCost} coins. Harvest crops to earn more.`);
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return say(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
}

/**
 * End the day: watered crops grow, soil dries, the calendar advances one day.
 * A crop in its favourite season is hardy: it grows even on a day it missed its water,
 * which is the real choice at the heart of the game, plant for the season or water daily.
 */
export function endDay(state) {
  const season = seasonForDay(state.day);
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    const inSeason = crop.bestSeason === season.name;
    if (bed.watered || inSeason) bed.growth += 1;
    if (bed.moisture > 0) bed.moisture -= 1;
    bed.watered = false;
  }
  state.day += 1;
  state.canWater = CAN_CAPACITY;
  const next = seasonForDay(state.day);
  state.lastAction = { kind: 'day', bed: -1 };
  if (next.name !== season.name) {
    return say(state, `${next.name} is here! ${next.name} favours ${favouriteCrop(next.name)}. The calendar has turned.`);
  }
  return say(state, `Day ${state.day}: ${next.name}, day ${next.dayInSeason} of ${next.days}. Water what is thirsty.`);
}

function favouriteCrop(seasonName) {
  for (const crop of Object.values(CROPS)) {
    if (crop.bestSeason === seasonName) return `${crop.name.toLowerCase()}s`;
  }
  return 'hardy roots';
}

/** Apply the current tool to a bed: seed tools plant, the can waters, the hand harvests. */
export function useToolOnBed(state, bed) {
  if (state.tool === 'can') return waterBed(state, bed);
  if (state.tool === 'hand') return harvestBed(state, bed);
  if (bed.crop && stageOf(bed) === STAGE_MATURE) return harvestBed(state, bed);
  if (bed.crop) return waterBed(state, bed);
  return plantBed(state, bed);
}
