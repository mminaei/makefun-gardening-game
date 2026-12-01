// Sunpatch Garden configuration: field layout, crop definitions and the season calendar.
// Every other module reads its numbers from here so the tuning lives in exactly one place.

export const FIELD = {
  width: 1280,
  height: 800,
  bedCols: 4,
  bedRows: 3,
  bedW: 218,
  bedH: 118,
  bedGapX: 26,
  bedGapY: 22,
  bedsX: 36,
  bedsY: 196,
};

// Growth stages every crop walks through. Stage art is chosen by stage index.
export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_MATURE = 3;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready'];

// Crop catalogue. daysToGrow counts watered days. value is coins earned per harvested crop.
// bestSeason multiplies growth speed: a crop in its favourite season grows on unwatered days too.
export const CROPS = {
  tomato: {
    id: 'tomato', name: 'Tomato', seedCost: 3, value: 9, daysToGrow: 3,
    bestSeason: 'Summer', color: '#e2483d', leaf: '#3f9e4d', art: 'tomato',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedCost: 5, value: 16, daysToGrow: 5,
    bestSeason: 'Autumn', color: '#ef8f2c', leaf: '#4c8a3f', art: 'pumpkin',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', seedCost: 2, value: 6, daysToGrow: 2,
    bestSeason: 'Spring', color: '#f2762e', leaf: '#57a639', art: null,
  },
  melon: {
    id: 'melon', name: 'Melon', seedCost: 6, value: 20, daysToGrow: 6,
    bestSeason: 'Summer', color: '#9ccc4f', leaf: '#3e7d3a', art: null,
  },
};
export const CROP_ORDER = ['tomato', 'pumpkin', 'carrot', 'melon'];

// The year: four seasons of seven days. The calendar strip in the HUD shows all of it.
export const SEASONS = [
  { name: 'Spring', days: 7, sky: '#bfe6f2', accent: '#7ec850' },
  { name: 'Summer', days: 7, sky: '#ffe9a8', accent: '#f2b134' },
  { name: 'Autumn', days: 7, sky: '#f7c98b', accent: '#d97b29' },
  { name: 'Winter', days: 7, sky: '#dfe9f5', accent: '#8fb6d9' },
];
export const DAYS_PER_YEAR = SEASONS.reduce((sum, s) => sum + s.days, 0);

export const STARTING_COINS = 24;
export const STARTING_SEEDS = { tomato: 4, pumpkin: 2, carrot: 4, melon: 1 };
export const CAN_CAPACITY = 6;
