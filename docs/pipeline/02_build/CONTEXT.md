# 02_build - write the module and its tests

One job: the feature as code — `src/` module, registration, tests.

## Inputs
- Working (this run): `../01_spec/output/spec.md`
- Working (this run): `output/plan.md` — written by `superpowers:writing-plans` between stages; absent for tiny single-step fixes.
- Reference (every run): `../../architecture.md` (feature registry, `registerFeature`, storage)
- Reference (every run): `../../conventions.md` (ES2020, error handling, DOM refresh rules)
- Reference (every run): `../../testing.md` (fakes, query-string re-imports, required coverage)
- Reference (every run): `../../../.claude/skills/new-group-feature/SKILL.md` (the condensed recipe)

The plan's repo home `output/plan.md` overrides Superpowers' default `docs/superpowers/plans/` folder — no plan is written there.

Do NOT load: other stages' outputs, the whole `docs/` shelf, the SillyTavern checkout.

## Process
1. If the spec is missing or empty, stop and say which.
2. If `output/plan.md` exists, follow it task-by-task (`superpowers:executing-plans`, or `superpowers:subagent-driven-development` — see the mapping in `../CONTEXT.md`), test-first per `superpowers:test-driven-development`. The repo recipe in `.claude/skills/new-group-feature/SKILL.md` still governs module shape. A plan belongs to the spec it was written for: at the 01→02 transition it is replaced by this feature's plan or the stale one deleted — never follow a previous feature's plan.
3. Create `src/<kebab-name>.js` exporting `init`/`dispose` per conventions.md; add the `registerFeature` call in `index.js`.
4. Toolbar-seated features register via `registerToolbarButton` from `src/member-list-toolbar.js` — no extra observer.
5. Create `test/<kebab-name>.test.js` per testing.md, including the zero-DOM-writes-on-second-pass test for every refresh/sync pass.

## Outputs
- `src/<kebab-name>.js`, its `registerFeature` call in `index.js`, `test/<kebab-name>.test.js` (paths from the repo root)

## Check
Run `npm test` from the repo root — all green, or the run stops here.