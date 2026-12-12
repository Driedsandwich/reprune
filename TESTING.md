# Testing and iteration

The builder ran these automated tests on generated recordings, without a user study.

1. **v1.** Shrink any recording whose final buggy grid differs from the reference grid. Both shrinkers use the same delta-debugging algorithm.
2. **Test.** Generate 300 recordings with seed `334461` and lengths from 10 to 30. Each starts with enough actions to satisfy both oracles. To exercise a genuinely different failure, the benchmark variant also seeds a blue fill that becomes black on Redo. Score shortened lists with the cell-specific oracle.
3. **What v1 showed.** The original bug survived in 171 recordings (57.00%). Mean length went from 20.44 to 3.11 with 7316 model replays. In the separate contrast case, v1 kept Fill blue → Undo → Redo, where the reference showed blue and the benchmark model showed black. V2's check rejected those steps.
4. **What changed in v2.** Require an Undo immediately after Clear all, red at the specified cell in both models before Clear all, and red in the reference versus black in the buggy model immediately after Undo. Inspect that intermediate frame so a later edit can erase the mismatch without losing the evidence.
5. **v2 retest.** The original bug survived in 300 recordings (100.00%). Mean length went from 20.44 to 3.00 with 7832 model replays. The contrast case kept Paint cell 5 red → Clear all → Undo. The improvement in retention used more model replays.

The default browser sample and MCP tool use the primary model with the Clear all undo fault. The browser’s v1 toggle loads the separate benchmark contrast fixture. Run the full comparison from `files/` with `node bench/run.js --write`. See [benchmark results](bench/RESULTS.md) for the counts and [the contrast fixture output](bench/RESULTS_v1_v2.json) for the actions and oracle evidence.

## v2 page changes

The page opens with the full recording and the prompt “Press Shrink to find the shortest recipe that still shows the bug”. Shrink reveals the summary, the B2 comparison and the numbered recipe, with the detailed log in a collapsed section below. Replay runs the kept actions from a blank board. Reset clears the result and returns focus to Shrink for the selected recording. Changing the v1 checkbox also returns to the pre-Shrink state.

The v1 explanation uses the published benchmark count. The iteration notes say “The original bug survived in 171 recordings (57.00%).” The contrast fixture illustrates why with “Fill blue → Undo → Redo,” which reproduces the separate Redo fault. [Benchmark results](bench/RESULTS.md)

Run the core and page tests from the site directory.

```sh
npm ci
node --test
```

Node.js v26.13.0 ran 15 tests with 15 passing, 0 failing and 0 skipped. The six page tests cover the initial state, Shrink and log order, replay through B2, Reset during replay, the v1 toggle, and reduced motion. The nine existing core tests also pass. Running `node bench/run.js` produced the same JSON as the supplied benchmark. The local MCP server advertised the checked-in tool schema and returned the same results as the core on both a reproducing and a non-reproducing call.

Chromium checks exercised keyboard controls, focus, reduced motion and reflow at 320, 360 and 1440 CSS px, including opening the 360 px page directly from disk. The keyboard checks covered the W3C requirement that “All functionality of the content is operable through a keyboard interface”. The browser also checked normal replay and that closing the log stops its playback. [WCAG 2.2, Keyboard](https://www.w3.org/TR/WCAG22/#keyboard)

Axe reported zero violations in the browser states checked. Its contrast check deferred the decorative result arrow to manual review. Calculated contrast was 15.80:1 for the arrow, 6.32:1 for the teal result and white-on-teal Replay text, and 3.31:1 for pixel outlines against the canvas background. The 360 px layout also fit with customised text spacing, and the 1440 px layout fit at 200% root text size. Full WCAG 2.2 AA conformance and screen-reader behavior remain unverified.
