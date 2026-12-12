import { writeFileSync } from 'node:fs';
import { ddmin } from '../core/ddmin.js';
import { benchmarkModel } from '../core/editor.js';
import { evaluateV1, evaluateV2 } from '../core/oracles.js';
import { contrastCase, generateCases, SEED } from './cases.js';

function measure(cases, oracle) {
  let before = 0;
  let after = 0;
  let reproducedOriginal = 0;
  let checks = 0;
  for (const { actions, targetCell } of cases) {
    const result = ddmin(actions, (candidate) => oracle(candidate, targetCell));
    if (result.status !== 'reproduced') throw new Error('The starting list failed its oracle');
    before += actions.length;
    after += result.actions.length;
    reproducedOriginal += Number(evaluateV2(result.actions, targetCell, benchmarkModel).matches);
    checks += result.log.length;
  }
  return {
    reproducedOriginal,
    sharePercent: (100 * reproducedOriginal / cases.length).toFixed(2),
    meanBefore: (before / cases.length).toFixed(2),
    meanAfter: (after / cases.length).toFixed(2),
    oracleChecks: checks,
    replays: checks * 2,
  };
}

const v1 = (actions) => evaluateV1(actions, benchmarkModel);
const v2 = (actions, targetCell) => evaluateV2(actions, targetCell, benchmarkModel);
const cases = generateCases();
const results = {
  seed: SEED,
  cases: cases.length,
  inputLength: {
    min: Math.min(...cases.map(({ actions }) => actions.length)),
    max: Math.max(...cases.map(({ actions }) => actions.length)),
  },
  v1: measure(cases, v1),
  v2: measure(cases, v2),
};

const { actions, targetCell } = contrastCase;
function contrastResult(oracle) {
  const result = ddmin(actions, (candidate) => oracle(candidate, targetCell));
  return {
    actions: result.actions,
    v1: v1(result.actions),
    v2: v2(result.actions, targetCell),
  };
}
results.contrast = {
  targetCell,
  originalActions: actions,
  originalV2: v2(actions, targetCell),
  v1: contrastResult(v1),
  v2: contrastResult(v2),
};

const json = JSON.stringify(results, null, 2);
if (process.argv.includes('--write')) {
  writeFileSync(new URL('./RESULTS_v1_v2.json', import.meta.url), `${json}\n`);
}
console.log(json);
