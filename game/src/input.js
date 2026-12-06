// input.js — mouse and keyboard: hotspot picking, inventory picking, walking
// orders, and the keys that let the whole game be played without a mouse.

import { VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, INVENTORY_Y } from './state.js';
import { HOTSPOTS, hotspotVisible } from './story.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function hotspotAt(state, x, y) {
  if (y >= SCENE_H) return null;
  const list = HOTSPOTS[state.room] || [];
  for (const h of list) {
    if (!hotspotVisible(state, h)) continue;
    if (state.room === 'shed' && !state.flags.lanternLit && h.id !== 'shedExit') continue;
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}

export function inventoryItemAt(state, x, y) {
  if (y < INVENTORY_Y) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const bx = 330 + i * 118;
    const by = INVENTORY_Y + 6;
    if (x >= bx && x < bx + 108 && y >= by && y < by + 40) return state.inventory[i];
  }
  return null;
}

export function choiceAt(state, x, y) {
  if (!state.dialogueChoices) return null;
  if (y < DIALOGUE_Y + 24 || y >= DIALOGUE_Y + 46) return null;
  for (let i = 0; i < state.dialogueChoices.length; i++) {
    const bx = 16 + i * 300;
    if (x >= bx && x < bx + 288) return state.dialogueChoices[i];
  }
  return null;
}

export function nearestHotspot(state) {
  const list = HOTSPOTS[state.room] || [];
  let best = null;
  let bestDist = Infinity;
  for (const h of list) {
    if (!hotspotVisible(state, h)) continue;
    if (state.room === 'shed' && !state.flags.lanternLit && h.id !== 'shedExit') continue;
    const dist = Math.abs(h.standX - state.wrenX);
    if (dist < bestDist) { bestDist = dist; best = h; }
  }
  return best;
}

export function bindInput(canvas, state, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouseX = p.x;
    state.mouseY = p.y;
    state.hoverHotspot = hotspotAt(state, p.x, p.y);
    state.hoverItem = inventoryItemAt(state, p.x, p.y);
    canvas.style.cursor = state.hoverHotspot || state.hoverItem || choiceAt(state, p.x, p.y) ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    handlers.onKey(event.key, event);
  });
}
