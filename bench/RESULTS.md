# Benchmark results

Run from `files/` to print the results and regenerate [RESULTS_v1_v2.json](RESULTS_v1_v2.json).

```sh
node bench/run.js --write
```

Seed `334461`, with 300 generated recordings ranging from 10 to 30 actions.

| Metric | v1 | v2 |
| --- | ---: | ---: |
| Shortened recordings reproducing the original bug | 171 | 300 |
| Share reproducing the original bug | 57.00% | 100.00% |
| Mean actions before | 20.44 | 20.44 |
| Mean actions after | 3.11 | 3.00 |
| Oracle checks during shrinking | 3658 | 3916 |
| Model replays during shrinking | 7316 | 7832 |

Both oracles accept every starting recording. The generator plants the target trigger, adds seeded noise, and uses three arrangements with the unrelated trigger absent, before the target, or after the target. It checks only starting recordings during selection. One check replays a candidate once per model. Replay totals include the starting list and the single-removal checks. Case generation, final scoring, and the separate contrast fixture are outside those totals.

In the contrast fixture for cell 5, v1 kept Fill blue → Undo → Redo. The benchmark model showed black where the reference showed blue. V2 rejected that list and kept Paint cell 5 red → Clear all → Undo.
