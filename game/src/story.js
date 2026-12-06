// story.js — the whole tale as data: item names, room hotspots with their stand
// points, and every line of dialogue. Logic lives in main.js; words live here.

export const ITEMS = {
  brassKey: { name: 'Brass Key', examine: 'Your clerk key. It fits the office desk drawer.' },
  lantern: { name: 'Oil Lantern', examine: 'A sturdy storm lantern. It needs oil before it will light.' },
  oilCan: { name: 'Oil Can', examine: 'Lamp oil, nearly full. Enough for one good light.' },
  tideChart: { name: 'Tide Chart', examine: 'Tonight: low water at 4:40, turn at 5:05. The ferry must dock before the turn.' },
  clapper: { name: 'Bell Clapper', examine: 'Heavy iron, cold to the touch. The ferry bell is useless without it.' },
};

export const ROOM_NAMES = {
  office: 'Ferry Office — 4:12 a.m.',
  dock: 'The Dock & the Bell',
  shed: 'Storeshed',
};

// Each hotspot: a rectangle in scene space, where Wren stands to use it,
// the verb shown on the cursor, and a short label. `when` hides a hotspot
// once its job is done (for example the clapper after it is taken).
export const HOTSPOTS = {
  office: [
    { id: 'drawer', x: 150, y: 292, w: 120, h: 52, standX: 215, verb: 'Open', label: 'Desk Drawer' },
    { id: 'cupboard', x: 618, y: 150, w: 104, h: 118, standX: 665, verb: 'Open', label: 'Wall Cupboard' },
    { id: 'chart', x: 330, y: 132, w: 120, h: 92, standX: 390, verb: 'Read', label: 'Tide Chart' },
    { id: 'tam', x: 742, y: 238, w: 84, h: 164, standX: 700, verb: 'Talk to', label: 'Tam, the Ferryman' },
    { id: 'window', x: 492, y: 118, w: 104, h: 118, standX: 540, verb: 'Look through', label: 'Fogged Window' },
    { id: 'doorDock', x: 852, y: 196, w: 76, h: 206, standX: 845, verb: 'Go to', label: 'Door to the Dock' },
  ],
  dock: [
    { id: 'bell', x: 418, y: 118, w: 124, h: 196, standX: 480, verb: 'Use', label: 'Ferry Bell' },
    { id: 'shedDoor', x: 96, y: 210, w: 96, h: 192, standX: 165, verb: 'Go to', label: 'Storeshed Door' },
    { id: 'officeDoor', x: 782, y: 210, w: 96, h: 192, standX: 790, verb: 'Go to', label: 'Office Door' },
    { id: 'fog', x: 600, y: 250, w: 150, h: 90, standX: 660, verb: 'Look at', label: 'Fog over the Water' },
  ],
  shed: [
    { id: 'crate', x: 300, y: 318, w: 116, h: 84, standX: 360, verb: 'Move', label: 'Wooden Crate', when: 'crateUnmoved' },
    { id: 'clapperHook', x: 470, y: 120, w: 92, h: 110, standX: 512, verb: 'Take', label: 'Clapper on a Hook', when: 'clapperPresent' },
    { id: 'shelves', x: 640, y: 170, w: 190, h: 150, standX: 700, verb: 'Search', label: 'Store Shelves' },
    { id: 'shedExit', x: 84, y: 196, w: 84, h: 206, standX: 140, verb: 'Go to', label: 'Door to the Dock' },
  ],
};

export function hotspotVisible(state, hotspot) {
  if (!hotspot.when) return true;
  if (hotspot.when === 'crateUnmoved') return !state.flags.crateMoved;
  if (hotspot.when === 'clapperPresent') return !state.flags.clapperTaken;
  return true;
}

export function line(speaker, text) {
  return { speaker, text };
}

export const OPENING_LINES = [
  line('Wren', '4:12 a.m. Fog thick as wool, and the last ferry due before dawn.'),
  line('Wren', 'The dock bell should be ready to guide her in. It is not. It cannot ring at all.'),
  line('', 'Click a hotspot to look, take or talk. Click an item below, then a hotspot, to use it there.'),
];

export const TAM_FIRST_TALK = [
  line('Tam', 'Wren. You heard it too, then. Nothing. The bell has no voice tonight.'),
  line('Wren', 'No clapper? Where would it go?'),
  line('Tam', 'I stored it in the shed last winter, on the high hook. Safe, I said. Useless, it turns out.'),
  line('Tam', 'Shed is black as pitch. Light that lantern of yours first — there is oil in the office cupboard.'),
  line('Tam', 'And mind the tide chart on the wall. We ring before the turn at five, or the ferry waits for morning.'),
];

export const TAM_TOPICS = [
  { id: 'bell', label: 'Ask about the bell' },
  { id: 'tide', label: 'Ask about the tide' },
  { id: 'leave', label: 'Leave Tam to his stove' },
];

export function tamTopicLines(state, topicId) {
  const f = state.flags;
  if (topicId === 'bell') {
    if (f.clapperFitted) return [line('Tam', 'Fitted it yourself, did you? Then ring it, clerk. Loud enough to wake the river.')];
    if (f.clapperTaken) return [line('Tam', 'That is the clapper in your hand, or I am a landlubber. Fit it to the bell, then ring.')];
    return [
      line('Tam', 'Cast iron, that bell. Sixty years it has called ferries home through worse fog than this.'),
      line('Tam', 'A bell without a clapper is just a hat for the post. Fetch it from the shed hook.'),
    ];
  }
  if (topicId === 'tide') {
    if (f.readChart) return [line('Tam', 'You read the chart — good. Low water at 4:40, turn at 5:05. Ring before the turn, mind.')];
    return [line('Tam', 'Chart is on the office wall. Read it yourself; a clerk should know her own tide.')];
  }
  return [line('Tam', 'Go on, then. I will keep the stove warm and the kettle louder than your worries.')];
}

export function tamGreetingLines(state) {
  const f = state.flags;
  if (f.bellRung) return [line('Tam', 'Hear that? That is a ferry coming home. You rang her in, Wren.')];
  if (f.clapperFitted) return [line('Tam', 'Bell is whole again. One good pull, clerk. Do not keep the river waiting.')];
  if (f.triedDarkShed && !f.lanternLit) {
    return [
      line('Tam', 'Went into that shed dark, did you? I can see it on your face.'),
      line('Tam', 'Oil first, lantern second, shed third. In that order, like I told you.'),
    ];
  }
  if (f.lanternLit && !f.clapperTaken) return [line('Tam', 'Lantern lit. Good. Now the shed will give up its secret — high hook, mind the crate.')];
  if (f.readChart && !f.lanternLit) return [line('Tam', 'Chart read, tide known. Now oil and light, clerk. The shed will not search itself.')];
  return [line('Tam', 'Still here? Bell will not mend itself, Wren.')];
}
