# Reprune

*Same bug, fewer steps.*

## About

Reprune is a teaching demo for shrinking bug reproduction steps. It opens with a ten-step recording from a 4×4 pixel editor. Press **Shrink steps** to reveal the three-step recipe that reproduces the same Undo fault at B2.

## Try it

After publishing, open [https://driedsandwich.github.io/reprune/](https://driedsandwich.github.io/reprune/).

Open the demo directly from an unpacked copy. After shrinking, select **Replay these 3** or open **Shrink log** to inspect the removal checks. **Reset** returns the selected recording to its pre-Shrink state. **Try the steps by hand** opens the interactive editor. The static demo runs locally in the browser using system fonts, with no build step or tracking. [Open the demo](index.html)

To publish, put the contents of this directory at the repository root and configure GitHub Pages to publish from that branch and folder.

## How it works

The pixel editor records actions such as painting, clearing and undoing. Reprune tries removing groups of steps and replays what remains in two versions of the editor. It keeps a removal when Undo after Clear all still restores the target pixel as black where the correct editor restores red. At the end, it checks what happens when each remaining step is removed on its own.

The v1 checkbox loads a separate benchmark recording with an additional Redo fault. Press **Shrink steps** again to see how v1 can reduce the recording to a sequence that turns a blue fill black on Redo. The v2 check looks for the original Undo fault at the chosen cell and at the moment it occurs. [Benchmark contrast case](bench/RESULTS.md)

## How testing shaped it

The builder ran these automated tests on generated recordings, without a user study.

| Metric | v1 | v2 |
| --- | ---: | ---: |
| Shortened recordings reproducing the original bug | 171 | 300 |
| Share reproducing the original bug | 57.00% | 100.00% |
| Mean actions before | 20.44 | 20.44 |
| Mean actions after | 3.11 | 3.00 |
| Oracle checks during shrinking | 3658 | 3916 |
| Model replays during shrinking | 7316 | 7832 |

- The original bug survived in more shortened recordings after v2 required the specific Undo failure.
- The retention share rose when both versions’ results were scored using that same specific check.
- Both versions started with the same recordings, so the mean starting length stayed the same.
- The shortened lists averaged slightly fewer actions with v2.
- The stricter check led the shrinker to try more candidate lists.
- Every extra check ran both editor models, increasing the total number of replays.

Run the tests from the repository root with Node.js. The install provides jsdom for the page tests and the SDK for the optional MCP server. The benchmark command prints the results. [Testing and iteration](TESTING.md) · [Benchmark method](bench/RESULTS.md)

```sh
npm ci
node --test
node bench/run.js
```

## For AI agents

The API schema and MCP server use the same specific Undo check as the default browser demo. The v1 checkbox demonstrates the broader check in the browser.

- Actions, bug check and result fields. [llms.txt](llms.txt)
- Tool input and output schemas. [API JSON Schema](api/shrink_undo_strand.json)
- Local server over standard input and output. [MCP documentation](mcp/index.html)

## Prior work

Reprune provides a student-facing screen that shows which steps were dropped and why each kept step matters.

- Andreas Zeller and Ralf Hildebrandt describe Delta Debugging as a way to find a smaller test case that “still produces the failure” and report WYNOT’s reduction of a Mozilla crash sequence. [Simplifying and Isolating Failure-Inducing Input (2002)](https://www.cs.toronto.edu/~chechik/courses18/csc410/delta-debugging.pdf)
- Earlier GUI action-sequence minimisation research includes Clapp et al.’s work on “small event traces that reach a desired activity” and Echo’s use of “differential GUI state analysis” to reduce Android traces for bug replay. [Minimizing GUI Event Traces (FSE 2016)](https://theory.stanford.edu/~aiken/publications/papers/fse16.pdf) · [Echo (ESEC/FSE 2019)](https://yuleisui.github.io/publications/fse2019.pdf)
- Runnable examples for reducing failure-inducing inputs. [The Debugging Book, Delta Debugging](https://www.debuggingbook.org/html/DeltaDebugger.html)

## Credits

The MCP server uses the Model Context Protocol TypeScript SDK (MIT). The page tests use jsdom (MIT), and the original delivery used Ajv (MIT) for schema checks. [Original dependency notes](NOTES.md)

Built by a solo student entrant. AI coding agents (OpenAI Codex) wrote the code and screen mock-ups under the entrant's direction. Claude Code (Anthropic) coordinated the agents, re-ran and reviewed the tests and screenshots, and recorded the demo video.

## License

Copyright (c) 2026 Driedsandwich. [MIT License](LICENSE)
