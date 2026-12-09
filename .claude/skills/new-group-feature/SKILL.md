---
name: new-group-feature
description: Scaffold a new SillyTavern group-chat feature for this extension — new src/ module, registerFeature call, and test file, following the repo architecture in AGENTS.md.
---

# New group-chat feature

The recipe below is the `02_build` stage of `docs/pipeline/` in condensed form; it is the contract, not a suggestion. Read `docs/architecture.md`, `docs/conventions.md`, and `docs/testing.md` before deviating. Inside `02_build`, Superpowers `test-driven-development` — and, for multi-task plans, `executing-plans`/`subagent-driven-development` working from `docs/pipeline/02_build/output/plan.md` — layer onto this recipe; they do not replace it. The mapping lives in `docs/pipeline/CONTEXT.md`.

## Recipe

1. **Module** — create `src/<kebab-name>.js` exporting `init`/`dispose`, in modern JavaScript (ES2020+ ES modules — `import`/`export`, `const`/`let`, arrows, template literals, optional chaining; no ES5 idioms, no transpilation). Every entry into SillyTavern APIs (`getContext`, `Popup`, event source, `document`) is read lazily per call and degrades to `console.warn('[st_advanced_group_chat]', ...)` on failure — never throw into the host app. `dispose` must fully undo `init`: remove event listeners, disconnect observers, remove inserted DOM.
2. **Register** — in `index.js`, add `registerFeature({ name: '<kebab-name>', init, dispose })`. Do not wire anything up from inside other modules.
3. **Tests** — create `test/<kebab-name>.test.js`:
   - Drive everything through `createFakeSillyTavern()` from `test-helpers/fake-sillytavern.js`, installed on `globalThis.SillyTavern`, emitting fake events like `fake.emit('group_member_drafted', 0)`.
   - Re-import modules under a fresh query-string URL — `import(\`../src/<kebab-name>.js?load=${n}\`)` — because module state (feature list, observers) persists across plain imports.
   - DOM-dependent code: inject fake `document`/`MutationObserver` globals.
4. **DOM refresh/sync paths** (anything with a MutationObserver or a re-render pass): guard every DOM write against the current value (`if (el.textContent !== next)` — same-value writes still mutate), track live listener-bound nodes in a `WeakSet` (HTML clones don't carry listeners — replace dead clones), and add a test asserting a **second refresh pass performs zero DOM writes**.
5. **Toolbar buttons** — if the feature seats a button in the member-list toolbar, register via `registerToolbarButton` from `src/member-list-toolbar.js` instead of adding another observer. First registration starts the observer loop; last teardown removes it.
6. **Docs** — if the change is user-facing, update README.md in the same commit; `test/readme.test.js` asserts the documented behavior and acceptance checklist.
7. **Verify** — `npm test` green. Live verification against the real SillyTavern install (headless browser / CDP / its `settings.json`) is approval-gated: ask the user first, every time, stating what will run and what state it touches.

## Templates to copy from

- Toolbar contributor (simplest): `src/hide-member-avatars.js`
- Event-driven behavior module: `src/request-routing.js`
- Shared toolbar infrastructure: `src/member-list-toolbar.js`
- Stage contracts for the full run: `docs/pipeline/` (01_spec → 02_build → 03_document → 04_verify)