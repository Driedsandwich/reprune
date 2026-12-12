import { benchmarkModel, CELL_COUNT, COLOURS } from '../core/editor.js';
import { evaluateV1, evaluateV2 } from '../core/oracles.js';

export const SEED = 0x51a7d;
export const CASE_COUNT = 300;

function makeRandom(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * limit);
  };
}

function noiseAction(random) {
  switch (random(5)) {
    case 0: return { type: 'paint', cell: random(CELL_COUNT), colour: COLOURS[random(COLOURS.length)] };
    case 1: return { type: 'fill', colour: COLOURS[random(COLOURS.length)] };
    case 2: return { type: 'clearAll' };
    case 3: return { type: 'undo' };
    default: return { type: 'redo' };
  }
}

export function generateCases() {
  const random = makeRandom(SEED);
  const cases = [];
  for (let index = 0; index < CASE_COUNT; index += 1) {
    const length = 10 + random(21);
    const targetCell = random(CELL_COUNT);
    const original = [{ type: 'paint', cell: targetCell, colour: 'red' }, { type: 'clearAll' }, { type: 'undo' }];
    const distractor = [{ type: 'fill', colour: 'blue' }, { type: 'undo' }, { type: 'redo' }];
    const layout = index % 3;
    const blocks = [[original], [original, distractor], [distractor, original]][layout];
    const noiseLength = length - blocks.length * original.length;

    // Both definitions must accept the starting list so each shrinker can run.
    // No minimized result is consulted during generation.
    let actions;
    for (let attempt = 0; attempt < 1000; attempt += 1) {
      actions = Array.from({ length: noiseLength }, () => noiseAction(random));
      const positions = blocks.map(() => random(noiseLength + 1)).sort((a, b) => a - b);
      blocks.forEach((block, blockIndex) => {
        actions.splice(positions[blockIndex] + blockIndex * original.length, 0, ...block);
      });
      if (evaluateV1(actions, benchmarkModel).matches &&
          evaluateV2(actions, targetCell, benchmarkModel).matches) break;
      actions = undefined;
    }
    if (!actions) throw new Error(`Could not generate case ${index}`);
    cases.push({ actions, targetCell });
  }
  return cases;
}

export const contrastCase = {
  targetCell: 5,
  actions: [
    { type: 'paint', cell: 0, colour: 'blue' },
    { type: 'paint', cell: 5, colour: 'red' },
    { type: 'clearAll' },
    { type: 'undo' },
    { type: 'paint', cell: 0, colour: 'white' },
    { type: 'clearAll' },
    { type: 'paint', cell: 3, colour: 'black' },
    { type: 'fill', colour: 'blue' },
    { type: 'undo' },
    { type: 'redo' },
  ],
};
