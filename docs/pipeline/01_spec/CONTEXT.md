# 01_spec - agree what the feature does

One job: turn the request into a short spec a person can correct while it is still cheap.

## Inputs
- Working (this run): the request as given — the conversation, issue, or idea
- Reference (every run): `../../architecture.md` (feature registry, storage)
- Reference (every run): `../../conventions.md` (language level, error handling)

Do NOT load: `src/`, other stages' contracts, the whole `docs/` shelf.

## Process
1. If the request is ambiguous about behavior or scope, stop and ask.
2. Write the spec: what the feature does, where it sits (a new `src/` module), what it must not touch, acceptance criteria, and a sketch of the README wording.
3. Keep it under one screen — a spec is a boundary, not a design document.

## Outputs
- `spec.md` -> `output/`

## Check
You (the owner) read it and say yes — edit in place; the next stage reads whatever is here.