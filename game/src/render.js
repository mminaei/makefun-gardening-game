// Drawing for Sunpatch Garden: backdrop, beds, crops, the gardener with her watering can,
// the seed shelf, the harvest basket and the season calendar. Canvas only, no DOM HUD,
// so a screenshot of the canvas is a screenshot of the whole game.

import { FIELD, CROPS, CROP_ORDER, SEASONS, STAGE_MATURE } from './config.js';
import { seasonForDay, yearForDay } from './state.js';
import { stageOf } from './garden.js';

export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, value, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** The painted backdrop fills the sky and far field; a soft wash keeps the HUD readable. */
export function drawBackdrop(ctx, images, season) {
  if (images.backdrop) {
    ctx.drawImage(images.backdrop, 0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255,252,238,0.18)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  } else {
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#8fce62';
    ctx.fillRect(0, 330, FIELD.width, FIELD.height - 330);
  }
}

/** Top bar: game name, coins, day counter and the End Day button face. */
export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(43,32,18,0.88)';
  ctx.fillRect(0, 0, FIELD.width, 84);
  text(ctx, 'SUNPATCH GARDEN', 28, 30, 27, '#ffd968', 'left', '800');
  text(ctx, 'Plant it. Water it. Pick it.', 28, 62, 14, '#f3e5c3');
  text(ctx, `Coins: ${state.coins}`, 700, 30, 21, '#ffd968', 'center', '800');
  text(ctx, `Harvested: ${state.totalHarvested}`, 700, 62, 14, '#f3e5c3', 'center');
  const season = seasonForDay(state.day);
  text(ctx, `Year ${yearForDay(state.day)} · Day ${state.day}`, 920, 30, 21, '#ffffff', 'center', '800');
  text(ctx, `${season.name}, day ${season.dayInSeason} of ${season.days}`, 920, 62, 14, '#f3e5c3', 'center');
  roundRect(ctx, 1080, 16, 172, 52, 10);
  ctx.fillStyle = '#e8873a';
  ctx.fill();
  text(ctx, 'End Day  (N)', 1166, 42, 18, '#ffffff', 'center', '800');
}

/** The season calendar: one block per season, a cell per day, a sun marker on today. */
export function drawSeasonCalendar(ctx, state) {
  const x0 = 36;
  const y = 98;
  ctx.fillStyle = 'rgba(255,251,240,0.92)';
  roundRect(ctx, x0, y, 968, 84, 12);
  ctx.fill();
  text(ctx, 'SEASON CALENDAR', x0 + 14, y + 16, 13, '#7a5a22', 'left', '800');
  let cx = x0 + 14;
  const today = seasonForDay(state.day);
  for (const season of SEASONS) {
    const w = season.days * 30 + 26;
    ctx.fillStyle = season.accent;
    roundRect(ctx, cx, y + 30, w, 42, 8);
    ctx.fill();
    text(ctx, season.name, cx + w / 2, y + 42, 12, '#ffffff', 'center', '800');
    for (let d = 1; d <= season.days; d += 1) {
      const cellX = cx + 13 + (d - 1) * 30;
      const isToday = season.name === today.name && d === today.dayInSeason;
      ctx.beginPath();
      ctx.arc(cellX + 9, y + 62, isToday ? 8 : 5, 0, Math.PI * 2);
      ctx.fillStyle = isToday ? '#fff200' : 'rgba(255,255,255,0.75)';
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#b3541e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    cx += w + 10;
  }
}

/** One crop bed: soil texture, then the crop at its growth stage, then its status label. */
export function drawBed(ctx, state, bed, images) {
  roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 12);
  if (images.soil) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(images.soil, bed.x, bed.y, bed.w, bed.h);
    ctx.restore();
  } else {
    ctx.fillStyle = '#7a5230';
    ctx.fill();
  }
  ctx.strokeStyle = bed.watered ? '#3d6fb8' : '#5b3d22';
  ctx.lineWidth = bed.watered ? 4 : 3;
  roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 12);
  ctx.stroke();
  if (!bed.crop) {
    text(ctx, 'empty bed', bed.x + bed.w / 2, bed.y + bed.h / 2, 15, 'rgba(255,244,214,0.9)', 'center');
    return;
  }
  const crop = CROPS[bed.crop];
  const stage = stageOf(bed);
  drawCropStage(ctx, bed, crop, stage, images);
  const label = stage === STAGE_MATURE ? `${crop.name} READY!` : `${crop.name} · ${['Seed', 'Sprout', 'Growing'][stage]}`;
  ctx.fillStyle = stage === STAGE_MATURE ? 'rgba(146,96,0,0.92)' : 'rgba(30,46,20,0.78)';
  roundRect(ctx, bed.x + 8, bed.y + bed.h - 28, bed.w - 16, 21, 6);
  ctx.fill();
  text(ctx, label, bed.x + bed.w / 2, bed.y + bed.h - 17, 12, '#ffffff', 'center', '700');
  if (bed.watered) text(ctx, 'watered', bed.x + bed.w - 12, bed.y + 14, 11, '#bfe0ff', 'right', '700');
  else if (stage !== STAGE_MATURE) text(ctx, 'thirsty', bed.x + bed.w - 12, bed.y + 14, 11, '#ffd9a0', 'right', '700');
}

/** Crop art by stage: painted stage tiles when loaded, drawn shapes as a fallback. */
export function drawCropStage(ctx, bed, crop, stage, images) {
  const cx = bed.x + bed.w / 2;
  const cy = bed.y + bed.h / 2 - 8;
  const artName = stage === 1 ? 'sprout' : stage === 2 ? 'growing' : stage === 3 ? crop.art : null;
  const img = artName ? images[artName] : null;
  if (stage === 0) {
    ctx.fillStyle = '#3a2a18';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 26, cy + 8, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (img) {
    const size = stage === 3 ? 86 : 72;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 26);
  ctx.lineTo(cx, cy - 6);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(cx + i * 18, cy - 8 - Math.abs(i) * -4, 13, 7, i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, cy + 14, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A watering can, drawn big and readable: body, spout, handle and rose head. */
export function drawWateringCan(ctx, x, y, scale, tilted) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (tilted) ctx.rotate(-0.5);
  ctx.fillStyle = '#2f7fc4';
  roundRect(ctx, -26, -16, 52, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f7fc4';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(-46, 12);
  ctx.stroke();
  ctx.fillStyle = '#256aa6';
  ctx.beginPath();
  ctx.ellipse(-50, 15, 9, 6, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d5a8f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(4, -22, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#9fd0f5';
  ctx.fillRect(-26, -16, 52, 8);
  ctx.restore();
}

/** The gardener at the right of the beds, holding the selected tool in her hand. */
export function drawGardener(ctx, state) {
  const x = 1120;
  const ground = 596;
  ctx.fillStyle = 'rgba(46,84,32,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, ground + 6, 92, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.arc(x, ground - 148, 30, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 38, ground - 148, 76, 6);
  ctx.fillStyle = '#f7cfa5';
  ctx.beginPath();
  ctx.arc(x, ground - 122, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(x, ground - 130, 21, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7d44';
  roundRect(ctx, x - 22, ground - 104, 44, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#33526e';
  ctx.fillRect(x - 20, ground - 42, 17, 44);
  ctx.fillRect(x + 4, ground - 42, 17, 44);
  ctx.strokeStyle = '#f7cfa5';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 18, ground - 92);
  ctx.lineTo(x + 52, ground - 58);
  ctx.stroke();
  if (state.tool === TOOL_CAN) {
    drawWateringCan(ctx, x + 66, ground - 44, 1.05, state.wateringTicks > 0);
    text(ctx, 'watering can in hand', x, ground + 34, 13, '#2c4a1e', 'center', '800');
  } else if (state.tool === TOOL_HAND) {
    ctx.fillStyle = '#f7cfa5';
    ctx.beginPath();
    ctx.arc(x + 54, ground - 54, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'harvest hand ready', x, ground + 34, 13, '#2c4a1e', 'center', '800');
  } else {
    const crop = CROPS[state.tool];
    ctx.fillStyle = crop ? crop.color : '#cccccc';
    ctx.beginPath();
    ctx.arc(x + 54, ground - 54, 12, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop ? crop.name : ''} seed in hand`, x, ground + 34, 13, '#2c4a1e', 'center', '800');
  }
}

/** Water droplets while a watering action is fresh: the can at work over its bed. */
export function drawWateringAction(ctx, state) {
  if (state.wateringTicks <= 0 || state.wateringBed < 0) return;
  const bed = state.beds[state.wateringBed];
  if (!bed) return;
  const cx = bed.x + bed.w / 2;
  const cy = bed.y - 6;
  drawWateringCan(ctx, cx - 52, cy - 26, 0.95, true);
  ctx.fillStyle = 'rgba(64,150,230,0.85)';
  for (let i = 0; i < 9; i += 1) {
    const dx = cx - 44 + i * 11;
    const dy = cy + ((state.wateringTicks * 3 + i * 7) % 34);
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Bottom panel: seed inventory shelf, harvest inventory basket, tools and the message line. */
export function drawBottomPanel(ctx, state) {
  const y = 648;
  ctx.fillStyle = 'rgba(43,32,18,0.9)';
  ctx.fillRect(0, y, FIELD.width, FIELD.height - y);
  text(ctx, 'SEED INVENTORY  (click a packet to hold it, + buys one)', 28, y + 20, 13, '#ffd968', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 28 + i * 168;
    const selected = state.tool === id;
    roundRect(ctx, x, y + 34, 156, 52, 9);
    ctx.fillStyle = selected ? '#ffe9a8' : '#5a4630';
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 22, y + 60, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} x${state.seeds[id] ?? 0}`, x + 40, y + 52, 14, selected ? '#3a2a10' : '#ffffff', 'left', '700');
    text(ctx, `seed ${crop.seedCost}c · sells ${crop.value}c · ${crop.daysToGrow}d`, x + 40, y + 74, 10, selected ? '#6b5320' : '#d9c9a3');
    text(ctx, '+', x + 140, y + 44, 17, selected ? '#3a2a10' : '#ffd968', 'center', '800');
  });
  text(ctx, 'HARVEST INVENTORY', 724, y + 20, 13, '#ffd968', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = 724 + (i % 2) * 130;
    const yy = y + 34 + Math.floor(i / 2) * 28;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 10, yy + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} x${state.harvest[id] ?? 0}`, x + 24, yy + 10, 13, '#ffffff', 'left', '700');
  });
  text(ctx, state.message, 28, y + 108, 15, '#ffffff');
  text(ctx, 'Tools: 1-4 seeds · W watering can · H hand · N end day · Click a bed to use the held tool', 28, y + 134, 12, '#d9c9a3');
  roundRect(ctx, 1052, y + 96, 200, 44, 9);
  ctx.fillStyle = state.tool === TOOL_CAN ? '#ffe9a8' : '#2f7fc4';
  ctx.fill();
  text(ctx, `Watering Can (W) ${'●'.repeat(state.canWater)}${'○'.repeat(Math.max(0, 6 - state.canWater))}`, 1152, y + 118, 13, state.tool === TOOL_CAN ? '#1d4a73' : '#ffffff', 'center', '800');
}

/** The tool shelf at the right: can and hand buttons under the gardener. */
export function drawToolShelf(ctx, state) {
  const x = 1024;
  const y = 98;
  ctx.fillStyle = 'rgba(255,251,240,0.92)';
  roundRect(ctx, x, y, 220, 84, 12);
  ctx.fill();
  text(ctx, 'IN HAND', x + 110, y + 16, 12, '#7a5a22', 'center', '800');
  drawWateringCan(ctx, x + 52, y + 52, 0.62, false);
  text(ctx, state.tool === TOOL_CAN ? 'CAN HELD' : 'can (W)', x + 52, y + 76, 11, '#1d5a8f', 'center', '800');
  ctx.fillStyle = '#f7cfa5';
  ctx.beginPath();
  ctx.arc(x + 150, y + 48, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, state.tool === TOOL_HAND ? 'HAND HELD' : 'hand (H)', x + 150, y + 76, 11, '#7a5a22', 'center', '800');
}

/** Full frame: backdrop, HUD, calendar, beds, gardener, watering action, bottom panel. */
export function drawGarden(ctx, state, images) {
  const season = seasonForDay(state.day);
  drawBackdrop(ctx, images, season);
  for (const bed of state.beds) drawBed(ctx, state, bed, images);
  drawWateringAction(ctx, state);
  drawGardener(ctx, state);
  drawTopBar(ctx, state);
  drawSeasonCalendar(ctx, state);
  drawToolShelf(ctx, state);
  drawBottomPanel(ctx, state);
}
