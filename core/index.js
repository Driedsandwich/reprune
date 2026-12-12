import { ddmin } from './ddmin.js';
import { CELL_COUNT, COLOURS } from './editor.js';
import { evaluateV2 } from './oracles.js';

export { ddmin } from './ddmin.js';
export { buggyModel, CELL_COUNT, COLOURS, referenceModel, replay, SIDE } from './editor.js';
export { evaluateV1, evaluateV2 } from './oracles.js';

function hasKeys(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

function isCell(value) {
  return Number.isInteger(value) && value >= 0 && value < CELL_COUNT;
}

function isAction(action) {
  switch (action?.type) {
    case 'paint':
      return hasKeys(action, ['type', 'cell', 'colour']) &&
        isCell(action.cell) && COLOURS.includes(action.colour);
    case 'fill':
      return hasKeys(action, ['type', 'colour']) && COLOURS.includes(action.colour);
    case 'clearAll':
    case 'undo':
    case 'redo':
      return hasKeys(action, ['type']);
    default:
      return false;
  }
}

export function shrinkRecording(input) {
  if (!hasKeys(input, ['actions', 'targetCell']) ||
      !Array.isArray(input.actions) || !isCell(input.targetCell)) {
    throw new TypeError('Provide an actions array and a targetCell integer from 0 through 15.');
  }

  const { actions, targetCell } = input;
  for (const [index, action] of actions.entries()) {
    if (!isAction(action)) throw new TypeError(`Invalid action at index ${index}.`);
  }

  return { targetCell, ...ddmin(actions, (candidate) => evaluateV2(candidate, targetCell)) };
}
