import { buggyModel, referenceModel, replay } from './editor.js';

export function evaluateV1(actions, model = buggyModel) {
  const reference = replay(actions, referenceModel).at(-1).grid;
  const buggy = replay(actions, model).at(-1).grid;
  const differences = reference.flatMap((colour, cell) =>
    colour === buggy[cell] ? [] : [{ cell, reference: colour, buggy: buggy[cell] }]
  );
  const matches = differences.length > 0;
  return {
    matches,
    reason: matches ? 'final_grids_differ' : 'final_grids_match',
    explanation: matches ? 'The final grids differ.' : 'The final grids match.',
    differences,
  };
}

export function evaluateV2(actions, targetCell, model = buggyModel) {
  const reference = replay(actions, referenceModel);
  const buggy = replay(actions, model);
  let miss = {
    matches: false,
    reason: 'no_undo',
    explanation: 'The candidate has no Undo action.',
  };

  for (const [undoIndex, action] of actions.entries()) {
    if (action.type !== 'undo') continue;
    if (miss.reason === 'no_undo') {
      miss = {
        matches: false,
        reason: 'no_clear_then_undo',
        explanation: 'No Undo immediately reverses a Clear all.',
      };
    }
    const clearIndex = undoIndex - 1;
    if (actions[clearIndex]?.type !== 'clearAll' ||
        reference[undoIndex + 1].historyIndex !== clearIndex ||
        buggy[undoIndex + 1].historyIndex !== clearIndex) continue;

    const evidence = {
      clearIndex,
      undoIndex,
      targetCell,
      beforeReference: reference[clearIndex].grid[targetCell],
      beforeBuggy: buggy[clearIndex].grid[targetCell],
      afterReference: reference[undoIndex + 1].grid[targetCell],
      afterBuggy: buggy[undoIndex + 1].grid[targetCell],
    };
    if (evidence.beforeReference !== 'red' || evidence.beforeBuggy !== 'red') {
      if (miss.reason !== 'target_not_restored_as_black') {
        miss = {
          matches: false,
          reason: 'target_not_red_before_clear',
          explanation: 'The target cell must be red in both grids before Clear all.',
          evidence,
        };
      }
      continue;
    }
    if (evidence.afterReference === 'red' && evidence.afterBuggy === 'black') {
      return {
        matches: true,
        reason: 'target_mismatch',
        explanation: 'Undo restored the target cell as black. The reference restored red.',
        evidence,
      };
    }
    miss = {
      matches: false,
      reason: 'target_not_restored_as_black',
      explanation: 'After Undo, the target cell must be red in the reference and black in the buggy grid.',
      evidence,
    };
  }
  return miss;
}
