# 04_verify - prove it works

One job: evidence the feature works — suite first, the real install only when it is worth it.

## Inputs
- Working (this run): the change as built (02) and documented (03)
- Reference (every run): `../../debugging-playbook.md` — the headless-browser / CDP recipe under "Verifying against the real app"

Do NOT load: the playbook outside that section, the SillyTavern checkout's `settings.json`.

## Process
1. Run `npm test` from the repo root; a failure stops here.
2. Unit fakes cannot catch the visible-but-unclickable bug class (no hit-testing, no mousedown/mouseup, no event loop): when a UI change needs real-app evidence, follow the playbook recipe.
3. Write the verdict where the next reader looks for it (below).

## Outputs
- `check.md` beside whatever was verified, first line `pass` or `fail: <why>` — a fail stops the run there

## Check
**A person approves — this check is approval-gated.** Never launch the headless browser / CDP session (or otherwise drive the real SillyTavern install and its `settings.json`) on your own initiative: ask the user for explicit go-ahead first, every time, stating what will run and what state it will touch. The user decides when live verification is worth it.