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

Status is what exists: a stage is complete when its output exists and any `check.md` there says pass. A placeholder that only keeps the empty folder in git does not count.

## Check

Run `python -I _tools/links.py` from the repo root — every link and input path in these contracts resolves.