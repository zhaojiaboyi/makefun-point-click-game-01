// main.js — boots The Last Ferry Bell, runs the loop, walks Wren to hotspots,
// and resolves every puzzle: drawer, oil, lantern, crate, clapper, bell.

import { createInitialState, hasItem, giveItem, takeItem, VIEW_W, VIEW_H } from './state.js';
import { ITEMS, OPENING_LINES, TAM_FIRST_TALK, TAM_TOPICS, tamTopicLines, tamGreetingLines, line } from './story.js';
import { drawGame } from './render.js';
import { say, advanceDialogue, offerChoices, clearChoices, isTalking } from './dialogue.js';
import { bindInput, hotspotAt, inventoryItemAt, choiceAt, nearestHotspot } from './input.js';
import { applyShotStaging } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
let state = createInitialState();
applyShotStaging(state);
if (state.dialogueQueue.length === 0 && !state.ending) say(state, OPENING_LINES);

function walkTo(standX, action) {
  state.wrenTargetX = Math.max(40, Math.min(VIEW_W - 40, standX));
  state.pendingAction = action;
  state.walking = true;
}

function arriveAndAct() {
  state.walking = false;
  state.wrenTargetX = null;
  const action = state.pendingAction;
  state.pendingAction = null;
  if (action) action();
}

function goToRoom(room, entryX) {
  state.room = room;
  state.wrenX = entryX;
  state.wrenTargetX = null;
  state.walking = false;
  state.pendingAction = null;
  state.hoverHotspot = null;
}

function useHotspot(hotspot) {
  const f = state.flags;
  const selected = state.selectedItem;
  if (selected) { useItemOnHotspot(selected, hotspot); return; }
  if (state.room === 'office') return officeAction(hotspot.id);
  if (state.room === 'dock') return dockAction(hotspot.id);
  return shedAction(hotspot.id);
}

function officeAction(id) {
  const f = state.flags;
  if (id === 'drawer') {
    if (f.drawerOpen) { say(state, [line('Wren', 'Empty now, apart from dust and a ferry timetable from 1961.')]); return; }
    say(state, [
      line('Wren', 'Locked. The desk drawer has not opened in years — or so Tam claims.'),
      line('', 'Hint: your Brass Key is in the inventory below. Click it, then click the drawer.'),
    ]);
    return;
  }
  if (id === 'cupboard') {
    if (f.cupboardOpen) { say(state, [line('Wren', 'Tins, string, and a mouse nest with strong opinions. No more oil.')]); return; }
    f.cupboardOpen = true;
    giveItem(state, 'oilCan');
    say(state, [
      line('Wren', 'Lamp oil. Nearly a full can. Tam keeps a tidy cupboard, whatever else he forgets.'),
      line('', 'You took the Oil Can.'),
    ]);
    return;
  }
  if (id === 'chart') {
    f.readChart = true;
    say(state, [
      line('Wren', 'Low water 4:40. The turn at 5:05. If the bell rings after that, the ferry cannot dock.'),
      line('Wren', 'So: clapper, bell, ring — all before five. No pressure, Wren.'),
    ]);
    return;
  }
  if (id === 'tam') { talkToTam(); return; }
  if (id === 'window') {
    f.windowLooked = true;
    say(state, [
      line('Wren', 'Fog, and one far light that might be the ferry — or might be wishful thinking.'),
      line('Wren', 'She is out there, listening. A silent bell helps no one.'),
    ]);
    return;
  }
  if (id === 'doorDock') { goToRoom('dock', 830); say(state, [line('Wren', 'Cold air, black water, and a bell with nothing to say.')]); }
}

function dockAction(id) {
  const f = state.flags;
  if (id === 'bell') {
    if (f.bellRung) { say(state, [line('Wren', 'It rang true. The whole river heard it.')]); return; }
    if (f.clapperFitted) { ringTheBell(); return; }
    if (hasItem(state, 'clapper')) {
      say(state, [
        line('Wren', 'The bell hangs silent. I have its clapper — now I need to fit it.'),
        line('', 'Hint: click the Bell Clapper in your inventory, then click the bell.'),
      ]);
      return;
    }
    say(state, [
      line('Wren', 'I pull the rope. The bell swings — and says nothing at all.'),
      line('Wren', 'No clapper. Tam said he stored it in the shed, on the high hook.'),
    ]);
    return;
  }
  if (id === 'shedDoor') {
    goToRoom('shed', 140);
    if (!f.lanternLit) {
      f.triedDarkShed = true;
      say(state, [
        line('Wren', 'Black as pitch in here. I could search by touch and lose a finger to a mousetrap.'),
        line('Wren', 'No. Light the lantern first. Oil, then flame, then shed.'),
      ]);
    } else {
      say(state, [line('Wren', 'Lantern light, shelves, and — up there — something iron on a hook.')]);
    }
    return;
  }
  if (id === 'officeDoor') { goToRoom('office', 840); return; }
  if (id === 'fog') {
    say(state, [
      line('Wren', 'Fog over the water, thick enough to lean on.'),
      line('Wren', 'Somewhere inside it, a ferry captain is waiting for a sound that has not come.'),
    ]);
  }
}

function shedAction(id) {
  const f = state.flags;
  if (id === 'shedExit') { goToRoom('dock', 180); return; }
  if (!f.lanternLit) { say(state, [line('Wren', 'Too dark. I am not searching blind.')]); return; }
  if (id === 'crate') {
    f.crateMoved = true;
    say(state, [
      line('Wren', 'Heavy. But it slides — right under the hook. Now the clapper is within reach.'),
    ]);
    return;
  }
  if (id === 'clapperHook') {
    if (!f.crateMoved) {
      say(state, [
        line('Wren', 'There it is, on the high hook. And there I am, a full arm too short.'),
        line('Wren', 'That crate would make a fine step, if I drag it under the hook.'),
      ]);
      return;
    }
    f.clapperTaken = true;
    giveItem(state, 'clapper');
    say(state, [
      line('Wren', 'Got it. Cold iron, heavier than it looks. The bell has been missing its voice.'),
      line('', 'You took the Bell Clapper. Fit it to the bell on the dock.'),
    ]);
    return;
  }
  if (id === 'shelves') {
    if (f.shelvesSearched) { say(state, [line('Wren', 'Jars, rope, and a label that just says “DO NOT”. I will not.')]); return; }
    f.shelvesSearched = true;
    say(state, [
      line('Wren', 'Preserves from a year nobody will admit to, spare rope, and a kettle with no lid.'),
      line('Wren', 'No clapper here. The hook, Wren. Look up.'),
    ]);
  }
}

function useItemOnHotspot(itemId, hotspot) {
  const f = state.flags;
  state.selectedItem = null;
  if (itemId === 'brassKey' && hotspot.id === 'drawer' && !f.drawerOpen) {
    f.drawerOpen = true;
    giveItem(state, 'tideChart');
    f.readChart = true;
    say(state, [
      line('Wren', 'The brass key turns like it never forgot. Inside: the tide chart, kept safe from damp.'),
      line('Wren', 'Low water 4:40, turn at 5:05. We ring before the turn — now I know the stakes.'),
      line('', 'You took the Tide Chart.'),
    ]);
    return;
  }
  if (itemId === 'clapper' && hotspot.id === 'bell' && !f.clapperFitted) {
    f.clapperFitted = true;
    takeItem(state, 'clapper');
    say(state, [
      line('Wren', 'Pin through, cotter bent. The clapper hangs true inside the bell.'),
      line('Wren', 'Now — one good pull. Ring it like you mean it.'),
    ]);
    return;
  }
  if (itemId === 'oilCan' && hotspot.id === 'cupboard') {
    say(state, [line('Wren', 'The oil came out of this cupboard. It does not need to go back in.')]);
    return;
  }
  say(state, [line('Wren', `The ${ITEMS[itemId].name} does nothing to the ${hotspot.label}. Think, Wren — what does the story need?`)]);
}

function useItemOnItem(itemId) {
  // Clicking a second inventory item while one is selected combines them.
  const f = state.flags;
  const pair = [state.selectedItem, itemId].sort().join('+');
  if (pair === 'lantern+oilCan' && !f.lanternLit) {
    f.lanternLit = true;
    takeItem(state, 'oilCan');
    state.selectedItem = null;
    say(state, [
      line('Wren', 'Oil in, wick up, match struck. The lantern blooms into a steady, brave light.'),
      line('', 'Your lantern is lit. The storeshed is yours to search.'),
    ]);
    return true;
  }
  return false;
}

function talkToTam() {
  const f = state.flags;
  if (!f.metTam) {
    f.metTam = true;
    say(state, TAM_FIRST_TALK);
    return;
  }
  say(state, tamGreetingLines(state));
  state.pendingChoices = TAM_TOPICS;
}

function ringTheBell() {
  const f = state.flags;
  f.bellRung = true;
  state.bellRingTicks = 1;
  say(state, [
    line('', 'CLANG. CLANG. CLANG. The bell speaks over black water.'),
    line('Wren', 'There! Lights — she heard us. She is turning for the dock.'),
    line('Tam', 'Hear that answering horn? That is a ferry coming home. You rang her in, Wren.'),
  ]);
}

function onClick(x, y) {
  if (state.ending) return;
  const choice = choiceAt(state, x, y);
  if (choice) {
    clearChoices(state);
    say(state, tamTopicLines(state, choice.id));
    if (choice.id !== 'leave') state.pendingChoices = TAM_TOPICS;
    return;
  }
  if (isTalking(state)) { advanceDialogue(state); return; }
  const item = inventoryItemAt(state, x, y);
  if (item) {
    if (state.selectedItem && state.selectedItem !== item && useItemOnItem(item)) return;
    if (state.selectedItem === item) {
      state.selectedItem = null;
      say(state, [line('Wren', ITEMS[item].examine)]);
    } else {
      // No dialogue line here: the inventory strip already reads
      // "Using: <item>" until the next hotspot click.
      state.selectedItem = item;
    }
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    walkTo(hotspot.standX, () => useHotspot(hotspot));
    return;
  }
  if (y < 440) walkTo(x, null);
}

function onKey(key, event) {
  if (key === 'r' || key === 'R') {
    if (state.ending || state.flags.bellRung) {
      state = createInitialState();
      say(state, OPENING_LINES);
    }
    return;
  }
  if (state.ending) return;
  if (key === 'Escape') { state.selectedItem = null; clearChoices(state); return; }
  if (state.dialogueChoices && ['1', '2', '3'].includes(key)) {
    const choice = state.dialogueChoices[Number(key) - 1];
    if (choice) {
      clearChoices(state);
      say(state, tamTopicLines(state, choice.id));
      if (choice.id !== 'leave') state.pendingChoices = TAM_TOPICS;
    }
    return;
  }
  if (key === ' ' || key === 'Enter') {
    if (isTalking(state)) { advanceDialogue(state); event.preventDefault(); }
    return;
  }
  if (isTalking(state)) return;
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') walkTo(state.wrenX - 90, null);
  else if (key === 'ArrowRight' || key === 'd' || key === 'D') walkTo(state.wrenX + 90, null);
  else if (key === 'e' || key === 'E') {
    const near = nearestHotspot(state);
    if (near) walkTo(near.standX, () => useHotspot(near));
  } else if (['1', '2', '3', '4', '5'].includes(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selectedItem = state.selectedItem === item ? null : item;
  }
}

bindInput(canvas, state, { onClick, onKey });

function step() {
  state.tick += 1;
  // Topic choices wait until Tam's spoken lines have been read.
  if (state.pendingChoices && state.dialogueQueue.length === 0 && !state.dialogueChoices) {
    offerChoices(state, state.pendingChoices);
    state.pendingChoices = null;
  }
  if (state.walking && state.wrenTargetX !== null) {
    const dx = state.wrenTargetX - state.wrenX;
    state.wrenFacing = dx < 0 ? -1 : 1;
    state.walkPhase += 0.28;
    if (Math.abs(dx) <= 4) {
      state.wrenX = state.wrenTargetX;
      arriveAndAct();
    } else {
      state.wrenX += Math.sign(dx) * 4;
    }
  }
  if (state.bellRingTicks > 0) {
    state.bellRingTicks += 1;
    state.ferryApproach = Math.min(1, state.ferryApproach + 0.004);
    if (state.bellRingTicks > 240 && state.dialogueQueue.length === 0) state.ending = true;
  }
  drawGame(ctx, state);
  requestAnimationFrame(step);
}

requestAnimationFrame(step);
