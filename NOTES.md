# Reprune notes

## Model and measurement

- Each replay starts with a white 4×4 grid and empty history. Paint, Fill, and Clear all each create an undo entry, even if the grid stays the same. An edit clears redo history. Undo and Redo with empty stacks are recorded in the action list and leave the grid unchanged.
- The target is a single cell. V2 looks for the first matching adjacent Clear all and Undo pair in each candidate. A matching pair can occur at a different index after shrinking. A target mismatch reached through an intervening action is outside this oracle's definition.
- Successful results are 1-minimal. Removing any one remaining action makes the candidate fail the oracle. Results depend on removal order and can be longer than another reproducer. Full attempt logs can grow with input size. Large recordings were outside the measured range.
- The benchmark uses synthetic recordings accepted by both starting oracles. The same target predicate defines v2 success and scores original-bug retention, so its retention score measures consistency with that predicate. Results for actual developer recordings, other bugs, and human user value are unknown. The benchmark variant adds a separate blue-fill redo fault to make a switch to a different bug observable.

## Running and verification

- Publish this directory to a static host or open `index.html` directly. The page has a relative stylesheet and an inline ES module so it can start from a local file without loading other modules.
- For the original core delivery, the builder verified page controls in a DOM emulator and ran the core tests and deterministic benchmark with Node.js v26.13.0. Actual browser module loading, keyboard navigation in a browser, a GitHub Pages deployment, and `file://` behaviour were unverified.
- From `files/`, use `npm ci` to install the locked MCP dependencies and launch the stdio process with `node mcp/server.js`. The builder verified tool discovery, both JSON schemas, successful and non-reproducing calls, and invalid arguments over stdio. The initial install used the npm registry and a clean install from the populated cache worked offline. A cold offline install depends on a pre-existing package cache. The page, benchmark, and core tests run without the SDK.
- The MCP lock resolves a dependency that declares Node.js 20 or later.

## Libraries and assets

- `@modelcontextprotocol/sdk` 1.32.2, MIT, is the only directly declared runtime dependency. It is used by the stdio server. See `package-lock.json` for resolved versions and package metadata. [Model Context Protocol TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- The builder used jsdom 31.2.0 (MIT) in a temporary DOM smoke test and Ajv 8.20.0 (MIT, already in the MCP lock) to validate JSON during the stdio smoke test.
- The code and sample actions were created for this project. The page uses system fonts and local CSS. It has no third-party assets.

The package license inventory below is grouped by the declarations in the MCP lockfile.

- **MIT** covers `@hono/node-server`, `@modelcontextprotocol/sdk`, `accepts`, `ajv`, `ajv-formats`, `body-parser`, `bytes`, `call-bind-apply-helpers`, `call-bound`, `content-disposition`, `content-type`, `cookie`, `cookie-signature`, `cors`, `cross-spawn`, `debug`, `depd`, `dunder-proto`, `ee-first`, `encodeurl`, `es-define-property`, `es-errors`, `es-object-atoms`, `escape-html`, `etag`, `eventsource`, `eventsource-parser`, `express`, `express-rate-limit`, `fast-deep-equal`, `finalhandler`, `forwarded`, `fresh`, `function-bind`, `get-intrinsic`, `get-proto`, `gopd`, `has-symbols`, `hasown`, `hono`, `http-errors`, `iconv-lite`, `ip-address`, `ipaddr.js`, `is-promise`, `jose`, `json-schema-traverse`, `math-intrinsics`, `media-typer`, `merge-descriptors`, `mime-db`, `mime-types`, `ms`, `negotiator`, `object-assign`, `object-inspect`, `on-finished`, `parseurl`, `path-key`, `path-to-regexp`, `pkce-challenge`, `proxy-addr`, `range-parser`, `raw-body`, `require-from-string`, `router`, `safer-buffer`, `send`, `serve-static`, `shebang-command`, `shebang-regex`, `side-channel`, `side-channel-list`, `side-channel-map`, `side-channel-weakmap`, `statuses`, `toidentifier`, `type-is`, `unpipe`, `vary`, `zod`.

- **BSD-3-Clause** covers `fast-uri`, `qs`.

- **ISC** covers `inherits`, `isexe`, `once`, `setprototypeof`, `which`, `wrappy`, `zod-to-json-schema`.

- **BSD-2-Clause** covers `json-schema-typed`.
