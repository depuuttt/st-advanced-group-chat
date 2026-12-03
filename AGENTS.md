# AGENTS.md

This file contains the shared, tool-agnostic guidance for coding assistants working in this repository. It is the sole guidance file; tools that read a different filename should be configured to load this one.

## What this is

A work-in-progress SillyTavern UI extension that adds features to group chats. Per-member model selection is the first feature: it lets each member of a group chat use a different language model by rewriting, at request time, only the `model` field of the outgoing **Chat Completion** request — the active provider, endpoint, API key, and all other generation settings are left as SillyTavern built them. New features land as new `src/` modules (see the feature registry below). No build step, no third-party dependencies, no server plugin — plain browser ES modules.

## Commands

- Run all tests: `npm test` (Node's built-in test runner: `node --test`)
- Run a single test file: `node --test test/model-overrides.test.js`
- Run a single test by name: `node --test --test-name-pattern "clears the override" test/`

## Architecture

**Language level: modern JavaScript (ES2020+), not ES5.** Write plain ES modules (`import`/`export`), `const`/`let`, arrow functions, template literals, optional chaining (`?.`), and `async`/`await` freely. There is no transpiler, bundler, or build step — whatever you write is what the browser executes — so do not add ES5 idioms (`var`, `function` declarations for scoping, `arguments`, `.prototype` helper shims) or try to transpile anything away.

Entry point is [index.js](index.js) (the `js` referenced by [manifest.json](manifest.json)); all feature code lives in `src/`.

**Feature registry.** Each feature module exports `init`/`dispose` functions and is registered in `index.js` via `registerFeature({ name, init, dispose })`. `onExtensionReady` (wired to SillyTavern's `APP_READY` by `src/extension-lifecycle.js`) runs every `init` exactly once, guards each with try/catch, and `disposeExtension` runs every `dispose` newest-first. New group-chat features should be added as a new `src/` module plus a `registerFeature` call — not by editing existing modules.

**Current features** (one `src/` module each):

- `src/request-routing.js` — the core behavior. Tracks who is speaking via `GROUP_MEMBER_DRAFTED`, then on `CHAT_COMPLETION_SETTINGS_READY` swaps `request.model` only when the request's `char_name` matches the drafted member and a non-empty override exists for that group+member. `GROUP_WRAPPER_FINISHED` resets the speaker. All other requests pass through untouched.
- `src/member-model-button.js` — UI only. Adds a model button to each `.group_member` row in the group editor. SillyTavern rebuilds that list with no event, so a `MutationObserver` (filtered by `mutationsTouchMemberList`, coalesced via `requestAnimationFrame`) re-adds buttons. Buttons stop click propagation so SillyTavern's document-level `.right_menu_button` handlers don't also fire.
- `src/member-list-toolbar.js` — shared member-list toolbar. Owns the toolbar strip inserted as a sibling above each `.rm_group_members` list, its `MutationObserver` + rAF refresh loop, live-node WeakSets (dead popout clones are replaced), and editor-group tracking via `groupSelected`. Contributors register a button (`registerToolbarButton`) and get it seated in registration order; the first registration starts observing and the last teardown removes everything.
- `src/hide-member-avatars.js` — a toolbar contributor. Seats the eye toggle that hides each member row's avatar via a `st-agc-hide-avatars` class; per-group state in `hideAvatars[groupId]`.
- `src/hide-member-tags.js` — a toolbar contributor. Seats the tag toggle beside the eye toggle that hides each member row's tag chips via a `st-agc-hide-tags` class (scoped to `.tags_inline`, so the tag filter box is untouched); per-group state in `hideTags[groupId]`.

**Storage** (`src/model-overrides.js`): overrides live in this extension's own SillyTavern extension settings under `extensionSettings.st_advanced_group_chat.modelOverrides[groupId][avatarId]`. Members are keyed by **avatar ID**, never display name (names can collide within a group). Empty/whitespace values clear the override.

**Error-handling convention:** every entry into SillyTavern APIs (`getContext`, `Popup`, event source, `document`) reads them lazily and degrades to a `console.warn` prefixed `[st_advanced_group_chat]` — the extension must never take the host app down. Preserve this pattern in new code.

## Testing

- `test-helpers/fake-sillytavern.js` provides `createFakeSillyTavern()` — a minimal stand-in for `SillyTavern.getContext()` with `eventSource`, `eventTypes`, `extensionSettings`, `saveSettingsDebounced`, and `Popup.show.input`. Tests install it on `globalThis.SillyTavern` and drive it with `fake.emit('group_member_drafted', 0)` etc.
- Tests re-import modules under fresh query-string URLs (`import(`../index.js?load=${n}`)`) because module state (feature list, observer) persists across imports.
- DOM-dependent code is tested by injecting fake `document`/`MutationObserver` globals.
- `test/readme.test.js` asserts README content: if you change documented behavior or the acceptance checklist, update [README.md](README.md) in the same commit or this suite fails.

## Debugging UI bugs the fakes cannot catch

If an element is visible but real clicks do nothing while unit tests and programmatic `.click()` pass, suspect the refresh-loop + node-replacement pattern documented in [docs/debugging-playbook.md](docs/debugging-playbook.md) — don't guess at fixes. Two repo rules come from it: guard every DOM write in a refresh/sync path (`if (el.textContent !== next)` — same-value writes still mutate), and reuse listener-bound elements instead of re-creating them (track live instances in a WeakSet, which HTML clones don't copy). Every refresh/sync pass gets a test asserting a second pass performs zero DOM writes. The playbook also has the headless-browser recipe for verifying against the real SillyTavern install.

**Live verification is approval-gated:** never launch the headless browser / CDP session (or otherwise drive the real SillyTavern install and its `settings.json`) on your own initiative. Ask the user for explicit go-ahead first, every time, and state what you intend to run and what state it will touch. The user decides when live verification is worth it.

## Design docs and SillyTavern reference

`docs/superpowers/` holds specs and implementation plans (per-member models, deferred minors). No SillyTavern reference docs are vendored into this repo: consult the SillyTavern source or its docs on your machine. If a gitignored `LOCAL.md` exists at the repository root, read it first — it points at the local SillyTavern checkout (see [CONTRIBUTING.md](CONTRIBUTING.md) to create your own).

## jcodemunch MCP server

This repo is indexed by the jcodemunch MCP server (repo id `depuuttt/st-advanced-group-chat`, tools prefixed `mcp__jcodemunch__`; if it is unreachable, fall back to built-in Grep/Read). Use it for cross-file questions — who calls a symbol, what a change breaks, call graphs — through its three-verb front door: `route` (task in plain words → action), `menu` (browse the catalog), `order(action, args)` (dispatch). `route` only maps the task; to walk a call graph, pass an explicit `symbol_id` from `search_symbols` to `get_call_hierarchy`.

**Coverage:** all 25 `.js` files are fully symbol-indexed; JSON keys (`manifest.json`, `package.json`) and CSS selectors (`style.css`) are indexed as symbols too (the missing css/json extractors only weaken the import graph / dead-code analysis for those files). **Markdown is not indexed at all** — README.md, AGENTS.md, and everything in `docs/` (including any code snippets inside them) are invisible to it; use Grep/Read there. This is a small repo: for a known name or a file you are already editing, Grep/Read is as cheap.

After non-trivial edits, re-index (incremental; reports "No changes detected" on no-ops):

```
order("index_folder", { path: ".", allow_state_change: true })
```
