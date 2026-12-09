# Design — ICM pipeline × Superpowers, one spec per feature

## Intent

The two workflows duplicate each other at the spec: ICM wants a one-screen spec in
`docs/pipeline/01_spec/output/spec.md`; Superpowers brainstorming wants a design doc in
`docs/superpowers/specs/`. A fresh session gets pulled two ways and produces two specs.
Make them collaborate seamlessly: one spec, one approval, ICM routing outside,
Superpowers discipline inside each stage.

## Goals

- One spec artifact per feature, written once, approved once (owner "yes" = design
  approval = the 01_spec check).
- A cold session can enter from either side — AGENTS.md routing or a Superpowers skill
  invocation — and land on the same files and gates.
- Stage status stays readable from disk: pipeline outputs exist, `check.md` verdicts.

## Non-goals

- No product code changes; no moving the load-bearing root layout.
- No script that generates one spec from the other.
- No replacing the pipeline with a Superpowers plans tree.

## Anti-goals

- Two specs per feature, or one spec and a stale copy of it.
- Full design ceremony forced on a one-line fix.
- A Superpowers skill bypassing the 04_verify approval gate for the live install.

## Constraints

- AGENTS.md stays the sole guidance file and entry point; it routes, never holds content.
- ICM invariants hold: one home per fact (link beats copy), factory vs. product,
  load only what the stage contract names, every stage ends at its check.
- Superpowers' own precedence rule: user instructions (AGENTS.md, docs contracts) win
  over skills. That is what makes nesting legitimate rather than a hack.
- `python -I _tools/links.py` must pass: every link and contract input resolves.

## Approaches considered

1. **Nested (picked).** ICM is the shell; Superpowers skills run inside stages. The
   merged spec lives at `docs/pipeline/01_spec/output/spec.md`. Costs one recorded
   override of Superpowers' default spec/plan paths — which Superpowers explicitly
   permits (partner preference overrides the default location).
2. **Superpowers owns the spec.** Design doc in `docs/superpowers/specs/` canonical,
   01_spec points at it. Zero default friction, but status splits across two trees and
   tiny features get full-size design docs.
3. **Two linked artifacts.** Explore in a Superpowers design doc, distill into the
   pipeline spec. Both purities intact, but two documents and an extraction step per
   feature, with drift between them.

## The design

### Precedence and entry

AGENTS.md gains a routing row for Superpowers-driven work pointing at the pipeline,
plus one line: where a skill and a contract disagree, the contract (and the stricter
gate) wins. The mapping table below lives in `docs/pipeline/CONTEXT.md` — the pipeline
catalog — linked from AGENTS.md, not duplicated there.

### Stage ↔ skill mapping

| ICM stage | Superpowers skill inside it |
|---|---|
| 01_spec | brainstorming |
| 01 → 02 transition | writing-plans |
| 02_build | test-driven-development; executing-plans / subagent-driven-development for multi-task work; `.claude/skills/new-group-feature` as the repo recipe |
| 03_document | — (no counterpart; ICM stands as-is) |
| 04_verify | verification-before-completion, inside the stage |

Bug fixes run systematic-debugging inside 01/02. Skills are named by the stage
contracts, so invoking one *is* following the contract — that dissolves the
"load only what the contract names" vs. "invoke the skill first" conflict instead of
picking a winner.

### The one spec

01_spec's output stays `spec.md`. Its contents grow two Superpowers sections, only
when the work has a real decision in them:

- What it does / where it sits / must not touch (existing ICM boundary)
- Why, and approaches considered — intent, goals/non-goals, alternatives, the pick
  and its tradeoff (required when approaches exist; one line when there is one
  sensible way)
- Acceptance criteria (existing; feeds 04_verify)
- README wording sketch (existing)

Small change = short spec (the boundary sections only). Project = full sections.
One approval: the owner reading `spec.md` and saying yes closes both brainstorming's
design approval and the 01 check. `docs/superpowers/specs/` gets no new feature specs;
this doc is the last one written there, because the rule it creates did not exist yet
when it was written.

### The plan

writing-plans writes the implementation plan to `docs/pipeline/02_build/output/plan.md`
(overriding the `docs/superpowers/plans/` default, recorded in the 01/02 contracts).
02_build's inputs then name it alongside the spec. `.superpowers/sdd/` stays ephemeral
scratch for subagent briefs/reports — never a stage output, never status.

### Gates stay ICM, discipline goes Superpowers

- 02_build check remains `npm test` green; TDD order and per-task review are how the
  work inside gets done, not a second gate.
- 04_verify check remains: suite first, live install only with explicit owner approval
  every time. verification-before-completion supplies the evidence habit; the stricter
  approval gate wins.
- 03_document is untouched in substance: README section in the same commit, readme
  test green.

### Bootstrap note

This design doc lives at the Superpowers default path deliberately and only for this
change. Once implemented, the "why" for overriding the default path lives in the
pipeline contracts, and this file is the decision record — removable like the archived
specs removed before it.

## Files this change touches

- `AGENTS.md` — one routing row + precedence line.
- `docs/pipeline/CONTEXT.md` — the stage ↔ skill mapping table.
- `docs/pipeline/01_spec/CONTEXT.md` — merged spec contents + path override recorded.
- `docs/pipeline/02_build/CONTEXT.md` — plan input/output, skill names, output folder.
- `docs/pipeline/04_verify/CONTEXT.md` — verification skill named inside the stage;
  approval gate restated as winning.
- `.claude/skills/new-group-feature/SKILL.md` — note that TDD/SDD layer onto this
  recipe inside 02_build (one or two lines).
- This design doc; then a plan at `docs/pipeline/02_build/output/plan.md` for the edits.

Probably untouched: `docs/CONTEXT.md`, 03_document contract, conventions/testing docs.

## Left to the builder

Exact wording of the new contract lines, spec-template formatting inside 01_spec,
task decomposition of the plan, and whether 03_document needs a no-counterpart note.

## Checks for this change itself

1. `python -I _tools/links.py` — 0 broken.
2. `npm test` — green.
3. Walk test: from AGENTS.md, a cold reader reaches "which skill runs in this stage"
   within two reads, and can state status from disk alone.
