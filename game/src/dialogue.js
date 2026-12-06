// dialogue.js — the conversation engine: a queue of spoken lines, topic
// choices with Tam, and the status line screen readers announce.

export function say(state, lines) {
  for (const entry of lines) state.dialogueQueue.push(entry);
  announce(state);
}

export function advanceDialogue(state) {
  if (state.dialogueChoices) return false;
  if (state.dialogueQueue.length === 0) return false;
  state.dialogueQueue.shift();
  announce(state);
  return true;
}

export function offerChoices(state, choices) {
  state.dialogueChoices = choices;
}

export function clearChoices(state) {
  state.dialogueChoices = null;
}

export function isTalking(state) {
  return state.dialogueQueue.length > 0 || state.dialogueChoices !== null;
}

function announce(state) {
  const el = document.getElementById('status');
  if (!el) return;
  const current = state.dialogueQueue[0];
  el.textContent = current ? `${current.speaker ? current.speaker + ': ' : ''}${current.text}` : '';
}
