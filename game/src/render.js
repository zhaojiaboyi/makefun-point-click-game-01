// render.js — painting the game: three foggy scenes, two characters who read
// by silhouette, hotspot props, the dialogue bar and the inventory strip.
// Everything is drawn with canvas paths; there are no image files to load.

import { VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, FLOOR_Y } from './state.js';
import { ITEMS, ROOM_NAMES, HOTSPOTS, hotspotVisible } from './story.js';
import { currentObjective } from './state.js';

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.room === 'office') drawOfficeScene(ctx, state);
  else if (state.room === 'dock') drawDockScene(ctx, state);
  else drawShedScene(ctx, state);
  drawHotspotHighlights(ctx, state);
  drawCharacters(ctx, state);
  if (state.bellRingTicks > 0) drawBellRings(ctx, state);
  drawSceneHeader(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawCursorLabel(ctx, state);
  if (state.ending) drawEndingOverlay(ctx, state);
}

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

function fogBands(ctx, state, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(210, 222, 235, ${alpha})`;
  for (let i = 0; i < 5; i++) {
    const y = 120 + i * 52;
    const drift = Math.sin(state.tick * 0.008 + i * 1.7) * 26;
    ctx.beginPath();
    ctx.ellipse(480 + drift, y, 560, 20 + i * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function lightPool(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function drawOfficeScene(ctx, state) {
  // Warm office against cold fog: amber walls, dark wood floor, glowing window.
  skyGradient(ctx, '#3a2c22', '#4a3626', '#2b1f16');
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(0, 0, VIEW_W, 300);
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 300, VIEW_W, SCENE_H - 300);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < VIEW_W; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x - 30, SCENE_H); ctx.stroke();
  }
  // Fogged window with a far ferry light.
  ctx.fillStyle = '#aebfd2';
  ctx.fillRect(492, 118, 104, 118);
  ctx.fillStyle = '#d7e3ef';
  ctx.fillRect(500, 126, 88, 102);
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath(); ctx.arc(556, 196, 7, 0, Math.PI * 2); ctx.fill();
  lightPool(ctx, 556, 196, 52, 'rgba(255,223,138,0.35)');
  ctx.strokeStyle = '#2b1f16'; ctx.lineWidth = 6;
  ctx.strokeRect(492, 118, 104, 118);
  ctx.beginPath(); ctx.moveTo(544, 118); ctx.lineTo(544, 236); ctx.stroke();
  // Tide chart pinned to the wall.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(330, 132, 120, 92);
  ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 2;
  ctx.strokeRect(330, 132, 120, 92);
  ctx.fillStyle = '#3d4a5a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TIDE CHART', 348, 154);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('LOW  4:40', 350, 176);
  ctx.fillText('TURN 5:05', 350, 194);
  ctx.strokeStyle = '#5a7a9a';
  ctx.beginPath();
  ctx.moveTo(342, 212);
  ctx.bezierCurveTo(372, 198, 402, 226, 438, 206);
  ctx.stroke();
  // Desk with drawer (opens once unlocked).
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(120, 300, 220, 16);
  ctx.fillRect(132, 316, 18, 86);
  ctx.fillRect(310, 316, 18, 86);
  ctx.fillStyle = state.flags.drawerOpen ? '#8a6a45' : '#7a5a3c';
  ctx.fillRect(150, 292, 120, 52);
  ctx.strokeStyle = '#2b1f16'; ctx.lineWidth = 2;
  ctx.strokeRect(150, 292, 120, 52);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath(); ctx.arc(210, 318, 6, 0, Math.PI * 2); ctx.fill();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(168, 300, 84, 10);
  }
  // Wall cupboard (door swings once opened).
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(618, 150, 104, 118);
  ctx.strokeStyle = '#2b1f16';
  ctx.strokeRect(618, 150, 104, 118);
  if (state.flags.cupboardOpen) {
    ctx.fillStyle = '#3d2c1e';
    ctx.fillRect(626, 158, 88, 102);
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(714, 158, 16, 102);
  } else {
    ctx.beginPath(); ctx.moveTo(670, 150); ctx.lineTo(670, 268); ctx.stroke();
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath(); ctx.arc(662, 212, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(678, 212, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Stove glow behind Tam.
  lightPool(ctx, 790, 330, 130, 'rgba(255,150,60,0.28)');
  ctx.fillStyle = '#2f2f36';
  ctx.fillRect(762, 318, 56, 62);
  ctx.fillStyle = '#ff8a3d';
  ctx.fillRect(776, 336, 28, 22);
  // Door to the dock.
  ctx.fillStyle = '#5a4130';
  ctx.fillRect(852, 196, 76, 206);
  ctx.strokeStyle = '#2b1f16'; ctx.lineWidth = 3;
  ctx.strokeRect(852, 196, 76, 206);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath(); ctx.arc(866, 302, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d7e3ef';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('TO DOCK →', 852, 188);
  fogBands(ctx, state, 0.05);
}

export function drawDockScene(ctx, state) {
  // Night dock: moon, fog, black water, and the silent bell as focal point.
  skyGradient(ctx, '#0e1a2e', '#1c3350', '#0a1420');
  ctx.fillStyle = '#e9eef5';
  ctx.beginPath(); ctx.arc(480, 86, 34, 0, Math.PI * 2); ctx.fill();
  lightPool(ctx, 480, 86, 150, 'rgba(220,232,245,0.22)');
  // Distant shore silhouette.
  ctx.fillStyle = '#13253d';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.lineTo(180, 268); ctx.lineTo(360, 292);
  ctx.lineTo(560, 262); ctx.lineTo(760, 288); ctx.lineTo(960, 270);
  ctx.lineTo(960, 330); ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();
  // Water with shimmering moon path.
  ctx.fillStyle = '#0d2036';
  ctx.fillRect(0, 330, VIEW_W, SCENE_H - 330);
  ctx.strokeStyle = 'rgba(190,214,240,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 344 + i * 11;
    const w = 26 + i * 9 + Math.sin(state.tick * 0.05 + i) * 6;
    ctx.beginPath(); ctx.moveTo(480 - w / 2, y); ctx.lineTo(480 + w / 2, y); ctx.stroke();
  }
  // Ferry lights approach after the bell rings.
  if (state.ferryApproach > 0) {
    const fx = 480 + (1 - state.ferryApproach) * 260;
    const fy = 306;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 22, fy + 4, 4, 0, Math.PI * 2); ctx.fill();
    lightPool(ctx, fx + 10, fy, 70, 'rgba(255,223,138,0.35)');
  }
  // Wooden dock planks.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 392, VIEW_W, SCENE_H - 392);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 392); ctx.lineTo(x, SCENE_H); ctx.stroke();
  }
  // The bell post and bell (focal point, centre).
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(462, 180, 36, 222);
  ctx.fillRect(404, 150, 152, 20);
  const bellGlow = state.flags.clapperFitted ? 'rgba(255,214,110,0.30)' : 'rgba(160,180,205,0.14)';
  lightPool(ctx, 480, 250, 150, bellGlow);
  ctx.fillStyle = state.flags.clapperFitted ? '#c9a44a' : '#8a94a2';
  ctx.beginPath();
  ctx.moveTo(480, 170);
  ctx.bezierCurveTo(444, 196, 436, 236, 432, 272);
  ctx.lineTo(528, 272);
  ctx.bezierCurveTo(524, 236, 516, 196, 480, 170);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a6572';
  ctx.fillRect(428, 272, 104, 12);
  if (state.flags.clapperFitted) {
    ctx.fillStyle = '#2f2f36';
    ctx.beginPath(); ctx.arc(480, 292, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#e9eef5';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(state.flags.clapperFitted ? 'THE FERRY BELL — WHOLE AGAIN' : 'THE FERRY BELL — SILENT', 368, 138);
  // Shed and office doors.
  drawDockDoor(ctx, 96, 210, 'STORESHED');
  drawDockDoor(ctx, 782, 210, 'OFFICE');
  fogBands(ctx, state, 0.16);
}

function drawDockDoor(ctx, x, y, label) {
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(x, y, 96, 192);
  ctx.strokeStyle = '#0a1420'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 96, 192);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath(); ctx.arc(x + 80, y + 100, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d7e3ef';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(label, x + 6, y - 8);
}

export function drawShedScene(ctx, state) {
  if (!state.flags.lanternLit) {
    // Unlit shed: near darkness, only the doorway light and Wren's outline.
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    lightPool(ctx, 126, 300, 120, 'rgba(180,200,225,0.20)');
    ctx.fillStyle = '#1a2436';
    ctx.fillRect(84, 196, 84, 206);
    ctx.fillStyle = '#8fa5c0';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Too dark to see a thing.', 400, 210);
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Something might be here — but not by guesswork.', 360, 236);
    return;
  }
  // Lantern-lit shed: warm pool of light, shelves, crate, high hook.
  skyGradient(ctx, '#241a12', '#32241a', '#1c130c');
  ctx.fillStyle = '#3d2c1e';
  ctx.fillRect(0, 360, VIEW_W, SCENE_H - 360);
  lightPool(ctx, state.wrenX + 40, 300, 320, 'rgba(255,190,90,0.30)');
  // Shelves with jars and rope.
  ctx.fillStyle = '#5a4130';
  ctx.fillRect(640, 170, 190, 14);
  ctx.fillRect(640, 238, 190, 14);
  ctx.fillRect(640, 306, 190, 14);
  ctx.fillStyle = '#7a9a8a';
  ctx.fillRect(660, 140, 22, 30); ctx.fillRect(692, 148, 18, 22);
  ctx.fillStyle = '#9a7a5a';
  ctx.fillRect(730, 142, 26, 28); ctx.fillRect(668, 210, 24, 28);
  ctx.fillStyle = '#b8a888';
  ctx.beginPath(); ctx.arc(782, 222, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(782, 222, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#32241a'; ctx.fill();
  // Crate (slides under the hook once moved).
  const crateX = state.flags.crateMoved ? 452 : 300;
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(crateX, 318, 116, 84);
  ctx.strokeStyle = '#2b1f16'; ctx.lineWidth = 3;
  ctx.strokeRect(crateX, 318, 116, 84);
  ctx.beginPath();
  ctx.moveTo(crateX, 318); ctx.lineTo(crateX + 116, 402);
  ctx.moveTo(crateX + 116, 318); ctx.lineTo(crateX, 402);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('FRAGILE', crateX + 32, 312);
  // High hook with the clapper (until taken).
  ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(512, 96); ctx.lineTo(512, 128); ctx.stroke();
  ctx.beginPath(); ctx.arc(512, 138, 10, Math.PI * 0.2, Math.PI * 1.5); ctx.stroke();
  if (!state.flags.clapperTaken) {
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(504, 146, 16, 44);
    ctx.beginPath(); ctx.arc(512, 200, 15, 0, Math.PI * 2); ctx.fill();
    lightPool(ctx, 512, 180, 70, 'rgba(255,214,110,0.18)');
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('THE CLAPPER', 466, 112);
  }
  // Door back to the dock.
  ctx.fillStyle = '#5a4130';
  ctx.fillRect(84, 196, 84, 206);
  ctx.strokeStyle = '#2b1f16'; ctx.lineWidth = 3;
  ctx.strokeRect(84, 196, 84, 206);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath(); ctx.arc(156, 302, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d7e3ef';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('← TO DOCK', 80, 188);
}

export function drawCharacters(ctx, state) {
  if (state.room === 'office') drawTam(ctx, 784, FLOOR_Y);
  drawWren(ctx, state);
}

export function drawWren(ctx, state) {
  const x = state.wrenX;
  const bob = state.walking ? Math.abs(Math.sin(state.walkPhase)) * 4 : 0;
  const y = FLOOR_Y - bob;
  const f = state.wrenFacing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs (swing while walking).
  const swing = state.walking ? Math.sin(state.walkPhase) * 12 : 0;
  ctx.strokeStyle = '#2e3440'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - swing, -4); ctx.stroke();
  // Yellow raincoat — Wren reads by silhouette at a glance.
  ctx.fillStyle = '#e8b93d';
  ctx.beginPath();
  ctx.moveTo(-20, -108); ctx.lineTo(20, -108); ctx.lineTo(26, -46); ctx.lineTo(-26, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c99a2e';
  ctx.fillRect(-26, -52, 52, 7);
  // Satchel.
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(12, -84, 20, 24);
  ctx.strokeStyle = '#5a3520'; ctx.lineWidth = 2;
  ctx.strokeRect(12, -84, 20, 24);
  // Head and bob hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -122, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath(); ctx.arc(0, -128, 16, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-16, -128, 7, 26);
  ctx.fillRect(9, -128, 7, 26);
  // Lantern in hand when lit (drawn in shed and dock).
  if (state.flags.lanternLit && state.room !== 'office') {
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath(); ctx.arc(30, -66, 9, 0, Math.PI * 2); ctx.fill();
    lightPool(ctx, 30, -66, 60, 'rgba(255,223,138,0.30)');
    ctx.strokeStyle = '#2f2f36'; ctx.lineWidth = 2;
    ctx.strokeRect(22, -76, 16, 20);
  }
  ctx.restore();
  // Name tag.
  ctx.fillStyle = 'rgba(10,16,28,0.75)';
  ctx.fillRect(x - 24, FLOOR_Y - 158, 48, 18);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WREN', x, FLOOR_Y - 145);
  ctx.textAlign = 'left';
}

export function drawTam(ctx, x, floorY) {
  ctx.save();
  ctx.translate(x, floorY);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Tall navy coat, flat cap, white beard — unmistakable next to Wren.
  ctx.strokeStyle = '#232a36'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, -56); ctx.lineTo(-8, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -56); ctx.lineTo(10, -4); ctx.stroke();
  ctx.fillStyle = '#2e4059';
  ctx.beginPath();
  ctx.moveTo(-23, -124); ctx.lineTo(23, -124); ctx.lineTo(27, -50); ctx.lineTo(-27, -50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -140, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-11, -132); ctx.lineTo(11, -132); ctx.lineTo(6, -108); ctx.lineTo(-6, -108);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#232a36';
  ctx.fillRect(-18, -158, 36, 8);
  ctx.fillRect(-12, -166, 24, 9);
  ctx.restore();
  ctx.fillStyle = 'rgba(10,16,28,0.75)';
  ctx.fillRect(x - 22, floorY - 196, 44, 18);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TAM', x, floorY - 183);
  ctx.textAlign = 'left';
}

export function drawHotspotHighlights(ctx, state) {
  const list = HOTSPOTS[state.room] || [];
  for (const h of list) {
    if (!hotspotVisible(state, h)) continue;
    if (state.room === 'shed' && !state.flags.lanternLit && h.id !== 'shedExit') continue;
    const hovered = state.hoverHotspot && state.hoverHotspot.id === h.id;
    const pulse = 0.10 + 0.05 * Math.sin(state.tick * 0.06);
    // The fog is scenery, not furniture: keep its highlight whisper-quiet.
    const baseAlpha = h.id === 'fog' ? 0.05 : pulse;
    ctx.fillStyle = hovered ? 'rgba(255,233,168,0.30)' : `rgba(255,233,168,${baseAlpha})`;
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255,233,168,0.55)';
    ctx.lineWidth = hovered ? 3 : 1.5;
    ctx.strokeRect(h.x, h.y, h.w, h.h);
    // Small diamond marker so hotspots read as usable even in a thumbnail.
    ctx.fillStyle = '#ffe9a8';
    const mx = h.x + h.w / 2;
    const my = h.y + 8;
    ctx.beginPath();
    ctx.moveTo(mx, my - 5); ctx.lineTo(mx + 5, my); ctx.lineTo(mx, my + 5); ctx.lineTo(mx - 5, my);
    ctx.closePath(); ctx.fill();
  }
}

function drawBellRings(ctx, state) {
  const t = state.bellRingTicks;
  ctx.save();
  ctx.strokeStyle = `rgba(255,233,168,${Math.max(0, 0.7 - t * 0.01)})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = 30 + t * 2 + i * 36;
    ctx.beginPath(); ctx.arc(480, 230, r, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(480, 230, r, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  ctx.restore();
}

function drawSceneHeader(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,28,0.78)';
  ctx.fillRect(10, 10, 430, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('THE LAST FERRY BELL', 20, 30);
  ctx.fillStyle = '#d7e3ef';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(ROOM_NAMES[state.room], 20, 48);
  ctx.fillStyle = 'rgba(10,16,28,0.78)';
  ctx.fillRect(520, 10, 430, 44);
  ctx.fillStyle = '#bfe3c8';
  ctx.font = '12px Georgia, serif';
  wrapText(ctx, currentObjective(state), 530, 28, 412, 14);
  ctx.fillStyle = '#8fa5c0';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Mouse: click to walk / use · Keys: ← → walk · E use · Space talk', 530, 48);
}

export function drawDialogueBar(ctx, state) {
  ctx.fillStyle = '#101a2c';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  ctx.strokeStyle = '#3d5a80'; ctx.lineWidth = 1;
  ctx.strokeRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  const current = state.dialogueQueue[0];
  if (state.dialogueChoices) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('Tam waits. What do you ask?', 16, DIALOGUE_Y + 20);
    ctx.font = '12px Georgia, serif';
    state.dialogueChoices.forEach((choice, i) => {
      const bx = 16 + i * 300;
      const hovered = state.mouseX >= bx && state.mouseX < bx + 288 && state.mouseY >= DIALOGUE_Y + 24 && state.mouseY < DIALOGUE_Y + 46;
      ctx.fillStyle = hovered ? '#2e4a6e' : '#1c3350';
      ctx.fillRect(bx, DIALOGUE_Y + 24, 288, 22);
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1;
      ctx.strokeRect(bx, DIALOGUE_Y + 24, 288, 22);
      ctx.fillStyle = '#e9eef5';
      ctx.fillText(`${i + 1}. ${choice.label}`, bx + 10, DIALOGUE_Y + 39);
    });
    return;
  }
  if (!current) {
    ctx.fillStyle = '#8fa5c0';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('The fog presses against the glass. Somewhere out there, a ferry is listening for a bell.', 16, DIALOGUE_Y + 29);
    return;
  }
  if (current.speaker) {
    ctx.fillStyle = current.speaker === 'Tam' ? '#cfe0f2' : '#ffe9a8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${current.speaker}:`, 16, DIALOGUE_Y + 20);
  }
  ctx.fillStyle = '#e9eef5';
  ctx.font = '14px Georgia, serif';
  wrapText(ctx, current.text, 16, DIALOGUE_Y + 38, 830, 16);
  ctx.fillStyle = '#8fa5c0';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('click / Space ▸', 862, DIALOGUE_Y + 38);
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#0b1424';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('INVENTORY', 16, INVENTORY_Y + 20);
  ctx.fillStyle = '#8fa5c0';
  ctx.font = '11px Georgia, serif';
  ctx.fillText(state.selectedItem ? `Using: ${ITEMS[state.selectedItem].name} — click a hotspot (Esc to put away)` : 'Click an item to pick it up, then click where to use it.', 16, INVENTORY_Y + 38);
  state.inventory.forEach((itemId, i) => {
    const bx = 330 + i * 118;
    const by = INVENTORY_Y + 6;
    const selected = state.selectedItem === itemId;
    const hovered = state.hoverItem === itemId;
    ctx.fillStyle = selected ? '#4a3a14' : hovered ? '#243a5a' : '#16263f';
    ctx.fillRect(bx, by, 108, 40);
    ctx.strokeStyle = selected ? '#ffe9a8' : '#3d5a80';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeRect(bx, by, 108, 40);
    drawItemIcon(ctx, itemId, bx + 18, by + 20, state);
    ctx.fillStyle = '#e9eef5';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(ITEMS[itemId].name, bx + 36, by + 24);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#8fa5c0';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('(empty pockets)', 340, INVENTORY_Y + 30);
  }
}

export function drawItemIcon(ctx, itemId, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'brassKey') {
    ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-6, 0, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(9, 6); ctx.moveTo(13, 0); ctx.lineTo(13, 5); ctx.stroke();
  } else if (itemId === 'lantern') {
    ctx.fillStyle = state.flags.lanternLit ? '#ffdf8a' : '#5a6572';
    ctx.fillRect(-6, -8, 12, 16);
    ctx.strokeStyle = '#2f2f36'; ctx.lineWidth = 2;
    ctx.strokeRect(-6, -8, 12, 16);
    ctx.beginPath(); ctx.arc(0, -12, 5, Math.PI, Math.PI * 2); ctx.stroke();
    if (state.flags.lanternLit) lightPool(ctx, 0, 0, 26, 'rgba(255,223,138,0.45)');
  } else if (itemId === 'oilCan') {
    ctx.fillStyle = '#7a9a8a';
    ctx.fillRect(-8, -6, 14, 14);
    ctx.fillStyle = '#5a7a6a';
    ctx.fillRect(4, -12, 5, 7);
    ctx.strokeStyle = '#2f3f36'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, -6, 14, 14);
  } else if (itemId === 'tideChart') {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-10, -8, 20, 16);
    ctx.strokeStyle = '#5a7a9a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.bezierCurveTo(-3, -3, 3, 6, 8, 0); ctx.stroke();
  } else if (itemId === 'clapper') {
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(-3, -11, 6, 13);
    ctx.beginPath(); ctx.arc(0, 7, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawCursorLabel(ctx, state) {
  if (state.dialogueQueue.length > 0 || state.dialogueChoices) return;
  let label = null;
  if (state.hoverHotspot) {
    const h = state.hoverHotspot;
    label = state.selectedItem ? `Use ${ITEMS[state.selectedItem].name} on ${h.label}` : `${h.verb} ${h.label}`;
  } else if (state.hoverItem) {
    label = state.selectedItem === state.hoverItem ? `Put away ${ITEMS[state.hoverItem].name}` : `Pick up ${ITEMS[state.hoverItem].name}`;
  }
  if (!label) return;
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(Math.max(state.mouseX + 14, 6), VIEW_W - w - 6);
  const y = Math.max(state.mouseY - 34, 58);
  ctx.fillStyle = 'rgba(10,16,28,0.92)';
  ctx.fillRect(x, y, w, 24);
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 24);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 9, y + 16);
}

function drawEndingOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(6,10,18,0.55)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE FERRY COMES HOME', VIEW_W / 2, 180);
  ctx.fillStyle = '#e9eef5';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('The bell rings over black water, and answering lights swing toward the dock.', VIEW_W / 2, 212);
  ctx.fillText('Tam nods once. “There she is. You rang her in, clerk.”', VIEW_W / 2, 236);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#bfe3c8';
  ctx.fillText('— The End —  Press R to play again', VIEW_W / 2, 272);
  ctx.textAlign = 'left';
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let lineText = '';
  let cy = y;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, cy);
      lineText = word;
      cy += lineHeight;
    } else {
      lineText = test;
    }
  }
  if (lineText) ctx.fillText(lineText, x, cy);
  return cy;
}
