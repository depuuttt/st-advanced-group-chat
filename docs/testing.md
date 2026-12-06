# testing — how the suite is driven

One job: how tests run and what they must cover.

## Commands

- All tests: `npm test` (Node's built-in test runner: `node --test`)
- One file: `node --test test/model-overrides.test.js`
- One test by name: `node --test --test-name-pattern "clears the override" test/`

## Fakes

- `test-helpers/fake-sillytavern.js` provides `createFakeSillyTavern()` — a minimal stand-in for `SillyTavern.getContext()` with `eventSource`, `eventTypes`, `extensionSettings`, `saveSettingsDebounced`, and `Popup.show.input`. Tests install it on `globalThis.SillyTavern` and drive it with `fake.emit('group_member_drafted', 0)` etc.
- `test-helpers/fake-dom.js` provides `makeElement()` and `installDocument()` — a fake DOM carrying only what the extension reads (class list, attributes, children, sibling links, insertion/removal), counting MutationObserver instances so a double-start is observable.

## Conventions

- Tests re-import modules under fresh query-string URLs (`import(`../src/<name>.js?load=${n}`)`) because module state (feature list, observers) persists across plain imports.
- DOM-dependent code is tested by injecting fake `document`/`MutationObserver` globals.
- `test/readme.test.js` asserts README content: change documented behavior or the acceptance checklist → update `README.md` in the same commit, or the suite fails.
- Every refresh/sync pass gets a zero-DOM-writes-on-second-pass test (see [conventions.md](conventions.md)).
- A PostToolUse hook ([`.claude/hooks/run-tests.mjs`](../.claude/hooks/run-tests.mjs)) runs the suite after edits that can change its results (anything under `src/`, `test/`, `test-helpers/`, or `index.js`, `manifest.json`, `package.json`, `README.md`) and exits 2 so failures surface in the same turn.
- Live verification is not part of the suite: it is approval-gated ([pipeline/04_verify](pipeline/04_verify/CONTEXT.md)).