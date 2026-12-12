import assert from 'node:assert/strict';
import test from 'node:test';
import { contrastCase } from '../bench/cases.js';
import { benchmarkModel } from '../core/editor.js';
import { buggyModel, ddmin, evaluateV1, evaluateV2, referenceModel, replay, shrinkRecording } from '../core/index.js';
import { sample } from '../core/sample.js';

const paint = (cell, colour) => ({ type: 'paint', cell, colour });
const fill = (colour) => ({ type: 'fill', colour });
const clear = { type: 'clearAll' };
const undo = { type: 'undo' };
const redo = { type: 'redo' };

test('replay starts white, preserves input, and follows undo and redo history', () => {
  const actions = Object.freeze([undo, redo, fill('blue'), paint(0, 'red'), undo, redo, clear, undo, redo]
    .map(Object.freeze));
  const frames = replay(actions, referenceModel);
  assert.deepEqual(frames[0].grid, Array(16).fill('white'));
  assert.deepEqual(frames.map(({ grid }) => grid[0]), [
    'white', 'white', 'white', 'blue', 'red', 'blue', 'red', 'white', 'red', 'white',
  ]);
  assert.deepEqual(frames.map(({ historyIndex }) => historyIndex), [
    null, null, null, null, null, 3, 3, null, 6, 6,
  ]);
  assert.equal(frames[8].grid[15], 'blue');
  assert.deepEqual(actions[3], paint(0, 'red'));
});

test('new edits discard redo history, including edits that leave the grid unchanged', () => {
  const frames = replay([paint(0, 'black'), undo, paint(0, 'white'), redo, undo]);
  assert.equal(frames[4].grid[0], 'white');
  assert.equal(frames[4].historyIndex, null);
  assert.equal(frames[5].historyIndex, 2);
});

test('the primary bug changes only restored red cells when undoing Clear all', () => {
  const actions = [paint(0, 'red'), paint(5, 'blue'), paint(9, 'black'), clear, undo, redo];
  const reference = replay(actions, referenceModel);
  const buggy = replay(actions, buggyModel);
  const expectedAfterUndo = reference[5].grid.slice();
  expectedAfterUndo[0] = 'black';
  assert.deepEqual(buggy[5].grid, expectedAfterUndo);
  assert.deepEqual(buggy[5].grid.slice(0, 2), ['black', 'white']);
  for (const index of [0, 1, 2, 3, 4, 6]) assert.deepEqual(buggy[index], reference[index]);
  const ordinary = [fill('red'), paint(2, 'black'), undo, redo, fill('blue'), undo, redo];
  assert.deepEqual(replay(ordinary, buggyModel), replay(ordinary, referenceModel));
});

test('v2 checks the specified cell at the Undo even when a later edit hides the mismatch', () => {
  const actions = [paint(5, 'red'), clear, undo, fill('blue')];
  assert.equal(evaluateV1(actions).matches, false);
  assert.deepEqual(evaluateV2(actions, 5).evidence, {
    clearIndex: 1,
    undoIndex: 2,
    targetCell: 5,
    beforeReference: 'red',
    beforeBuggy: 'red',
    afterReference: 'red',
    afterBuggy: 'black',
  });
  assert.equal(evaluateV2(actions, 6).reason, 'target_not_red_before_clear');
  assert.equal(evaluateV2([paint(5, 'red'), clear, redo, undo], 5).reason, 'no_clear_then_undo');
  assert.equal(evaluateV2(actions, 5, referenceModel).reason, 'target_not_restored_as_black');
});

test('v1 can shrink to the separate redo defect, which v2 rejects', () => {
  const { actions, targetCell } = contrastCase;
  const oldOracle = (candidate) => evaluateV1(candidate, benchmarkModel);
  const newOracle = (candidate) => evaluateV2(candidate, targetCell, benchmarkModel);
  const oldResult = ddmin(actions, oldOracle);
  const newResult = ddmin(actions, newOracle);
  assert.deepEqual(oldResult.actions, [fill('blue'), undo, redo]);
  assert.equal(oldOracle(oldResult.actions).matches, true);
  assert.equal(newOracle(oldResult.actions).reason, 'no_clear_then_undo');
  assert.deepEqual(newResult.actions, [paint(5, 'red'), clear, undo]);
  assert.equal(newOracle(newResult.actions).matches, true);
});

test('the 10-action sample replays and shrinks to three ordered, necessary actions', () => {
  assert.equal(sample.actions.length, 10);
  assert.equal(evaluateV2(sample.actions, sample.targetCell).evidence.undoIndex, 6);
  const result = shrinkRecording(sample);
  assert.equal(result.status, 'reproduced');
  assert.deepEqual(result.actions, [paint(5, 'red'), clear, undo]);
  assert.deepEqual(result.keptIndices, [3, 5, 6]);
  assert.equal(evaluateV2(result.actions, sample.targetCell).matches, true);

  let acceptedIndices = sample.actions.map((_, index) => index);
  for (const { candidateIndices, removedIndices, result: check } of result.log) {
    assert.deepEqual(candidateIndices, acceptedIndices.filter((index) => !removedIndices.includes(index)));
    const candidate = candidateIndices.map((index) => sample.actions[index]);
    assert.deepEqual(check, evaluateV2(candidate, sample.targetCell));
    if (check.matches) acceptedIndices = candidateIndices;
  }
  assert.deepEqual(acceptedIndices, result.keptIndices);
  assert.deepEqual(result.necessity.map(({ index }) => index), [3, 5, 6]);
  for (const { index, attempt, reason } of result.necessity) {
    const entry = result.log[attempt];
    assert.deepEqual(entry.removedIndices, [index]);
    assert.deepEqual(entry.candidateIndices, result.keptIndices.filter((kept) => kept !== index));
    assert.equal(entry.result.matches, false);
    assert.equal(entry.result.explanation, reason);
  }
});

test('ddmin probes the empty list and logs each boolean oracle call', () => {
  const calls = [];
  const result = ddmin(['noise', 'noise'], (candidate) => {
    calls.push(candidate);
    return true;
  });
  assert.deepEqual(result.actions, []);
  assert.deepEqual(result.necessity, []);
  assert.deepEqual(calls, [['noise', 'noise'], ['noise'], []]);
  assert.equal(result.log.length, calls.length);
  assert.equal(ddmin([], () => true).status, 'reproduced');
});

test('a valid recording without the bug is returned with one failed check', () => {
  const actions = [paint(5, 'red'), redo];
  const result = shrinkRecording({ actions, targetCell: 5 });
  assert.equal(result.status, 'not_reproduced');
  assert.deepEqual(result.actions, actions);
  assert.deepEqual(result.log.map(({ result: check }) => check.reason), ['no_undo']);
  assert.deepEqual(result.necessity, []);
  assert.equal(shrinkRecording({ actions: [], targetCell: 15 }).status, 'not_reproduced');
});

test('the shared browser and MCP entry point rejects invalid arguments', () => {
  for (const input of [null, {}, { actions: [], targetCell: 16 }, { actions: [], targetCell: '5' }]) {
    assert.throws(() => shrinkRecording(input), TypeError);
  }
  for (const invalidAction of [
    null, { type: 'move' }, paint(16, 'red'), paint(0.5, 'red'), fill('green'),
    { type: 'clearAll', colour: 'white' }, { type: 'paint', cell: 0 },
  ]) {
    assert.throws(() => shrinkRecording({ actions: [invalidAction], targetCell: 5 }), /Invalid action at index 0/);
  }
});
