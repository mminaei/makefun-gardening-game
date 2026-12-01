// Garden state: the plain data the whole game shares, plus the season calendar maths.
// No drawing and no rules here beyond "what day is it and what season are we in".

import { FIELD, SEASONS, DAYS_PER_YEAR, STARTING_COINS, STARTING_SEEDS, CAN_CAPACITY } from './config.js';

/** One empty crop bed. crop is a CROPS id or null; growth counts watered days of progress. */
export function makeBed(index) {
  const col = index % FIELD.bedCols;
  const row = Math.floor(index / FIELD.bedCols);
  return {
    index,
    x: FIELD.bedsX + col * (FIELD.bedW + FIELD.bedGapX),
    y: FIELD.bedsY + row * (FIELD.bedH + FIELD.bedGapY),
    w: FIELD.bedW,
    h: FIELD.bedH,
    crop: null,
    growth: 0,
    watered: false,
    moisture: 0,
  };
}

/** A fresh garden on the morning of Spring day 1. */
export function createGarden() {
  const beds = [];
  for (let i = 0; i < FIELD.bedCols * FIELD.bedRows; i += 1) beds.push(makeBed(i));
  return {
    day: 1,
    coins: STARTING_COINS,
    seeds: { ...STARTING_SEEDS },
    harvest: { tomato: 0, pumpkin: 0, carrot: 0, melon: 0 },
    totalHarvested: 0,
    beds,
    tool: 'tomato',
    canWater: CAN_CAPACITY,
    message: 'Pick a seed, then click an empty bed to plant it.',
    lastAction: null,
    wateringBed: -1,
    wateringTicks: 0,
  };
}

/** Season object for a 1-based day of the year, wrapping after Winter. */
export function seasonForDay(day) {
  const dayOfYear = ((day - 1) % DAYS_PER_YEAR) + 1;
  let rest = dayOfYear;
  for (const season of SEASONS) {
    if (rest <= season.days) return { ...season, dayInSeason: rest, dayOfYear };
    rest -= season.days;
  }
  const last = SEASONS[SEASONS.length - 1];
  return { ...last, dayInSeason: last.days, dayOfYear };
}

/** Year number for a day counter that never resets. */
export function yearForDay(day) {
  return Math.floor((day - 1) / DAYS_PER_YEAR) + 1;
}
