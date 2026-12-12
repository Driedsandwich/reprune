# Reprune v2 page changes

| Item | Status | Change and verification |
| --- | --- | --- |
| 1 | Done | The left panel opens with the original ten actions. The right panel shows “Press Shrink to find the shortest recipe that still shows the bug”. The page test checks for an empty short recipe and board. |
| 2 | Done | Shrink reveals 10 → 3 steps and the preserved B2 fault. The recipe precedes the collapsed Shrink log at desktop and 360 px. Shrink reveals the result immediately, and reduced-motion mode shows the replay result without timed steps. |
| 3 | Done | **Replay these 3** is the teal primary action beside the revealed recipe. The full control fits in the first 800 CSS px at 360 px wide. |
| 4 | Done | The short recipe is numbered 1–3 with secondary labels “was step 4”, “was step 6” and “was step 7”. |
| 5 | Done | The comparison caption reads “B2 is the same bug in both runs; other cells may differ.” |
| 6 | Done | The v1 checkbox has one sentence explaining the final-grid check, the separate Redo fault and the result of 171 out of 300. The supplied notes say “The original bug survived in 171 recordings (57.00%).” [Testing and iteration](TESTING.md) · [Benchmark results](bench/RESULTS.md) |
| 7 | Done | Reset clears the result, closes the log and returns focus to Shrink with the selected recording ready. The v1 checkbox keeps its current setting. |
| 8 | Done | Six page tests cover the five required paths plus reduced motion. `node --test` ran 15 tests in total with 15 passing, 0 failing and 0 skipped. |
| 9 | Partial | The site keeps teal `#006C62`, white and cool grey, and uses system fonts. Chromium checks covered keyboard operation, contrast and reflow, with no horizontal scrollbar at 360 px. The tested flows made only local requests. Full WCAG 2.2 AA conformance and screen-reader behavior remain unverified. [Verification details](TESTING.md) |
| 10 | Done | The page and README credit Zeller and Hildebrandt’s Delta Debugging and earlier GUI action-sequence minimisation research. They describe Reprune’s student-facing screen showing which actions were dropped and why each kept action matters. [Prior work and sources](README.md#prior-work) |
| 11 | Done | README documents the new flow and `TESTING.md` includes “v2 page changes”. The MIT licence and existing `llms.txt`, API schema and MCP tool still describe the shipped contract. Local MCP discovery and tool calls matched the schema and the core results. |

The copy preserves `core/` and `bench/` byte for byte. The package manifests add jsdom as a development dependency for the page tests. The static site opens directly from [index.html](index.html).
