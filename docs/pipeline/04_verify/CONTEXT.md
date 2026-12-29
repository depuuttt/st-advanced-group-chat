# 04_verify - prove it works

One job: evidence the feature works — suite first, the real install only when it is worth it.

## Inputs
- Working (this run): the change as built (02) and documented (03)
- Reference (every run): `../../debugging-playbook.md` — the headless-browser / CDP recipe under "Verifying against the real app"

Do NOT load: the playbook outside that section, the SillyTavern checkout's `settings.json`.

## Process
1. Run `npm test` from the repo root; on failure, route the fix to the owning stage (02 code, 03 docs, or 01 if the spec is wrong — failure loops in `../CONTEXT.md`), fix there, and re-verify. Never claim done on red.
2. Work to `superpowers:verification-before-completion` inside this stage: evidence (commands and their output) before any claim of done; the verdict goes in `check.md`.
3. Unit fakes cannot catch the visible-but-unclickable bug class (no hit-testing, no mousedown/mouseup, no event loop): when a UI change needs real-app evidence, follow the playbook recipe.
4. Write the verdict where the next reader looks for it (below). On `pass`, move the feature's `spec.md` and `check.md` into `docs/pipeline/history/<slug>/` (same `feature:` slug) and delete its `plan.md` — move, never copy, so the output slots stay empty; `history/` is reference only. On `fail`, leave everything in the slots.

## Outputs
- `check.md` beside whatever was verified, first line `pass` or `fail: <why>`, second line `feature: <slug>` matching the spec — a fail stops the run there (fix and re-verify per the failure loops in `../CONTEXT.md`)

## Check
**A person approves — this check is approval-gated.** Never launch the headless browser / CDP session (or otherwise drive the real SillyTavern install and its `settings.json`) on your own initiative: ask the user for explicit go-ahead first, stating what will run and what state it will touch. One approval covers repeated live launches for the same feature within the same working session — record its scope and date in `check.md`; a new feature or a new session needs fresh approval. The user decides when live verification is worth it. No skill overrides this gate: evidence is the suite by default, and the live install only with approval.