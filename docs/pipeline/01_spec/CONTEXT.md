# 01_spec - agree what the feature does

One job: turn the request into a short spec a person can correct while it is still cheap.

## Inputs
- Working (this run): the request as given — the conversation, issue, or idea
- Reference (every run): `../../architecture.md` (feature registry, storage)
- Reference (every run): `../../conventions.md` (language level, error handling)

Do NOT load: the whole `src/` tree, other stages' contracts, the whole `docs/` shelf. Targeted reads of the specific modules a request plainly touches are allowed — name them in the spec; feasibility beats guessing boundaries from the architecture doc alone.

## Process
1. If the request is ambiguous about behavior or scope, stop and ask. (The conversation is `superpowers:brainstorming`, named in `../CONTEXT.md`.)
2. Write the spec. Open it with a `feature: <slug>` tag and three plain sentences for the owner — what they will see, what the action does and saves, what stays untouched — before the technical sections: what the feature does, where it sits (a new `src/` module), what it must not touch, acceptance criteria, and a sketch of the README wording. For a project or a real choice, add **Why, and approaches considered** — intent, goals/non-goals, alternatives, the pick and its tradeoff; omit it for a small change with one sensible way. Beginning a new feature here: clear anything left in the pipeline output slots first (an abandoned or failed feature) — never touch `docs/pipeline/history/`, which is reference only. See `../CONTEXT.md`.
3. Keep the boundary sections under one screen — a spec is a boundary, not a design document. The decision sections appear only when there is a real decision in them. The owner's yes on this file is both the design approval and this stage's check — there is no second approval.

## Outputs
- `spec.md` -> `output/`

This file is also the brainstorming design doc. The repo home `output/spec.md` overrides Superpowers' default `docs/superpowers/specs/` folder — no feature spec is written there.

## Check
You (the owner) read it and say yes — edit in place; the next stage reads whatever is here.