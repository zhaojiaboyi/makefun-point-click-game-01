// state.js — everything the game remembers: where Wren stands, what she carries,
// and every story flag Tam and the puzzles check later. One plain object, no saves.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const SCENE_H = 440;
export const DIALOGUE_Y = 440;
export const DIALOGUE_H = 48;
export const INVENTORY_Y = 488;
export const FLOOR_Y = 402;

export function createInitialState() {
  return {
    room: 'office',
    wrenX: 430,
    wrenTargetX: null,
    wrenFacing: 1,
    walking: false,
    walkPhase: 0,
    pendingAction: null,
    inventory: ['brassKey', 'lantern'],
    selectedItem: null,
    flags: {
      metTam: false,
      readChart: false,
      drawerOpen: false,
      cupboardOpen: false,
      lanternLit: false,
      triedDarkShed: false,
      crateMoved: false,
      clapperTaken: false,
      clapperFitted: false,
      bellRung: false,
      shelvesSearched: false,
      windowLooked: false,
    },
    dialogueQueue: [],
    dialogueChoices: null,
    pendingChoices: null,
    hoverHotspot: null,
    hoverItem: null,
    mouseX: 480,
    mouseY: 220,
    tick: 0,
    ending: false,
    bellRingTicks: 0,
    ferryApproach: 0,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function currentObjective(state) {
  const f = state.flags;
  if (f.bellRung) return 'The ferry is docking. You did it.';
  if (f.clapperFitted) return 'Objective: ring the ferry bell.';
  if (f.clapperTaken) return 'Objective: fit the clapper to the bell on the dock.';
  if (f.lanternLit) return 'Objective: search the storeshed for the bell clapper.';
  if (f.metTam) return 'Objective: light your lantern, then search the storeshed.';
  return 'Objective: talk to Tam about the silent bell.';
}
