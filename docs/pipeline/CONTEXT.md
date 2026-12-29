# pipeline - one feature, four checked stages

The flow in one line: say what it does, build it as a module, document it for users, verify it.

| Stage | Job |
|---|---|
| [`01_spec`](01_spec/CONTEXT.md) | agree what the feature does |
| [`02_build`](02_build/CONTEXT.md) | write the module and its tests |
| [`03_document`](03_document/CONTEXT.md) | write the user-facing words |
| [`04_verify`](04_verify/CONTEXT.md) | prove it works |

Each stage's own `CONTEXT.md` holds its inputs, outputs and check. Load only what a contract names — never the whole shelf.

Factory (stable, every run): `../architecture.md`, `../conventions.md`, `../testing.md`
Product (new each run): the spec in `01_spec/output/`, then the code in `src/`, the README section, the verdict.

## Skills inside the stages

Superpowers skills run inside the stages; they do not route around them. Stage contracts name their skills, so invoking one is following the contract.

| Stage | Superpowers skill inside it |
|---|---|
| [`01_spec`](01_spec/CONTEXT.md) | `superpowers:brainstorming` |
| 01 → 02 transition | `superpowers:writing-plans` |
| [`02_build`](02_build/CONTEXT.md) | `superpowers:test-driven-development`; `superpowers:executing-plans` or `superpowers:subagent-driven-development` for multi-task plans |
| [`03_document`](03_document/CONTEXT.md) | — (no counterpart; ICM stands) |
| [`04_verify`](04_verify/CONTEXT.md) | `superpowers:verification-before-completion` |

Bug fixes run `superpowers:systematic-debugging` inside 01/02. Repo homes override Superpowers defaults: spec at `01_spec/output/spec.md`, plan at `02_build/output/plan.md` (recorded in those stage contracts). `.superpowers/sdd/` is ephemeral scratch, never status. If a named skill is unavailable in the harness, the stage contract text alone governs — proceed on it instead of stalling for the skill.

## Failure loops

A failed check means *do not advance*, not *stop working*: fix within the same stage and re-run its check. Escalate to the owner after three failed attempts at the same check, or immediately when the failure shows the spec itself is wrong — that returns the run to 01_spec to edit and re-approve the spec before rebuilding the affected stages. 04_verify failures route the same way to the owning stage (02 code, 03 docs, 01 spec).

Status is what exists: a stage is complete when its output exists and any `check.md` there says pass. A placeholder that only keeps the empty folder in git does not count. Every output carries a `feature: <slug>` tag in its first lines (`check.md`: the line after pass/fail). When 04 records `pass`, the feature's `spec.md` and `check.md` are **moved** to `docs/pipeline/history/<slug>/` and its `plan.md` is deleted — the output slots then mean "no feature in flight", and `history/` is reference only, never current status. A `fail` stays in the slots until fixed or abandoned. Starting a new feature clears anything left in the output slots; archived features are never touched. Tags that disagree — or a missing tag — mean no stage is complete, whatever the files say. `links.py` enforces all of this.

## Check

Run `python -I _tools/links.py` from the repo root — every link and input path in these contracts resolves, and the spec/plan/check feature tags agree.