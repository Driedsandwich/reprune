// Tries complements of increasingly fine partitions and preserves original order.
export function ddmin(actions, oracle) {
  let keptIndices = actions.map((_, index) => index);
  const log = [];

  function tryRemoval(start, end) {
    const removedIndices = keptIndices.slice(start, end);
    const candidateIndices = keptIndices.slice(0, start).concat(keptIndices.slice(end));
    const outcome = oracle(candidateIndices.map((index) => actions[index]));
    const result = typeof outcome === 'boolean'
      ? {
          matches: outcome,
          reason: outcome ? 'oracle_match' : 'oracle_miss',
          explanation: outcome ? 'The oracle matched.' : 'The oracle did not match.',
        }
      : outcome;
    const entry = { candidateIndices, removedIndices, result };
    log.push(entry);
    return entry;
  }

  if (!tryRemoval(0, 0).result.matches) {
    return { status: 'not_reproduced', actions: actions.slice(), keptIndices, log, necessity: [] };
  }

  let granularity = 2;
  let necessity = [];
  while (keptIndices.length > 0) {
    const size = keptIndices.length;
    const groups = Math.min(granularity, size);
    const roundStart = log.length;
    let accepted = false;
    for (let group = 0; group < groups; group += 1) {
      const start = Math.floor(group * size / groups);
      const end = Math.floor((group + 1) * size / groups);
      const entry = tryRemoval(start, end);
      if (entry.result.matches) {
        keptIndices = entry.candidateIndices;
        granularity = Math.max(2, groups - 1);
        accepted = true;
        break;
      }
    }

    if (accepted) continue;
    if (groups === size) {
      necessity = log.slice(roundStart).map((entry, offset) => ({
        index: entry.removedIndices[0],
        attempt: roundStart + offset,
        reason: entry.result.explanation,
      }));
      break;
    }
    granularity = Math.min(size, groups * 2);
  }

  return {
    status: 'reproduced',
    actions: keptIndices.map((index) => actions[index]),
    keptIndices,
    log,
    necessity,
  };
}
