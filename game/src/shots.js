// shots.js — screenshot staging: ?shot=cover|dock|shed|end sets up a real,
// playable moment of the game so the maker's screenshots show it at its best.

import { giveItem } from './state.js';
import { line } from './story.js';

export function applyShotStaging(state) {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  state.tick = 240;
  if (shot === 'cover') stageCover(state);
  else if (shot === 'dock') stageDock(state);
  else if (shot === 'shed') stageShed(state);
  else if (shot === 'end') stageEnd(state);
}

function stageCover(state) {
  // The cover must show the whole promise at once: painted office, Wren and
  // Tam, labelled hotspots, a spoken line, and two objects in the strip.
  state.room = 'office';
  state.wrenX = 470;
  state.flags.metTam = true;
  state.dialogueQueue = [
    line('Tam', 'Shed is black as pitch. Light that lantern of yours first — oil is in the cupboard.'),
  ];
}

function stageDock(state) {
  state.room = 'dock';
  state.wrenX = 380;
  state.flags.metTam = true;
  state.flags.lanternLit = true;
  state.flags.crateMoved = true;
  state.flags.clapperTaken = true;
  giveItem(state, 'clapper');
  state.dialogueQueue = [
    line('Wren', 'Clapper in hand, bell ahead. Fit it, then ring her home.'),
  ];
}

function stageShed(state) {
  state.room = 'shed';
  state.wrenX = 430;
  state.flags.metTam = true;
  state.flags.lanternLit = true;
  state.flags.crateMoved = true;
  state.dialogueQueue = [
    line('Wren', 'Crate under the hook. Now I can reach the clapper.'),
  ];
}

function stageEnd(state) {
  state.room = 'dock';
  state.wrenX = 430;
  state.flags.metTam = true;
  state.flags.lanternLit = true;
  state.flags.clapperFitted = true;
  state.flags.bellRung = true;
  state.bellRingTicks = 40;
  state.ferryApproach = 0.75;
  state.dialogueQueue = [
    line('Tam', 'Hear that answering horn? That is a ferry coming home.'),
  ];
}
