# docs — the reference shelf

The factory: stable reference that constrains how every change here is made. Nothing in this folder is run-specific — run artifacts land in the product tree (`../src/`, `../test/`) or a stage's `output/`.

## What each file answers

- [architecture.md](architecture.md) — how the extension is put together: entry point, feature registry, storage schema
- [conventions.md](conventions.md) — how code is written: language level, error handling, DOM refresh rules
- [testing.md](testing.md) — how the suite is driven and what it must cover
- [debugging-playbook.md](debugging-playbook.md) — the visible-but-unclickable bug class, its prevention rules, and the live-app verification recipe
- [pipeline/](pipeline/CONTEXT.md) — the feature pipeline: spec → build → document → verify

## Check

Run `python -I _tools/links.py` from the repo root — every link and input path above resolves.