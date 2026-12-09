# ICM × Superpowers Collaboration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One spec per feature and Superpowers skills running inside the ICM pipeline stages, with no rival spec, plan, or gate.

**Architecture:** ICM stays the outer shell — AGENTS.md routes, stage contracts gate, status lives in pipeline outputs. Superpowers skills are named by the stage contracts as the discipline inside each stage, and the repo homes for spec (`01_spec/output/spec.md`) and plan (`02_build/output/plan.md`) override Superpowers' default folders. Docs-only change: seven existing files edited, this plan created, no product code touched.

**Tech Stack:** Markdown ICM contracts (`CONTEXT.md` files), Claude Code project skill, Superpowers skills, `python -I _tools/links.py` (link/input checker), `npm test` (Node built-in test runner).

**Spec:** `docs/superpowers/specs/2026-12-09-icm-superpowers-collaboration-design.md` (bootstrap design doc, removed after implementation — see git history)

## Global Constraints

- AGENTS.md stays the sole guidance file and entry point; it routes, never holds content.
- One home per fact (link beats copy), factory vs. product, load only what the stage contract names, every stage ends at its check.
- Where a skill and a contract disagree, the contract — and the stricter gate — wins.
- The spec home is `docs/pipeline/01_spec/output/spec.md`; the plan home is `docs/pipeline/02_build/output/plan.md`. No feature spec or plan is written under `docs/superpowers/`.
- Live verification against the real SillyTavern install: explicit owner approval every time, whatever any skill says.
- `python -I _tools/links.py` exits 0 with 0 broken; `npm test` green.
- No product code changes; the root layout (`index.js`, `src/`, `style.css`, `fonts/`, `test/`, `test-helpers/`) never moves.
- `.superpowers/sdd/` stays ephemeral scratch for subagent briefs/reports — never a stage output, never status.
- Commits: only when the user has authorized commits in the session, using the message given in each task; otherwise leave the edits uncommitted in the working tree.

## Review Focus

1. A session enters via a Superpowers skill alone and never reads AGENTS.md → the spec still lands in `01_spec/output/spec.md`, never a new file in `docs/superpowers/specs/`. Pinned by Task 2, Step 2 and Task 3, Step 4.
2. A tiny fix with one sensible way → the spec stays boundary-only: no "Why, and approaches" section, no plan file required. Pinned by Task 2, Steps 2–3.
3. At 04_verify, verification-before-completion enthusiasm → the explicit-approval gate for the live install still requires asking the user first, every time. Pinned by Task 2, Step 4.
4. A typo in a new link or backticked input path → `links.py` fails naming the file, caught in the owning task. Pinned by the verification step in every task.
5. An executor hunts for Superpowers' default `docs/superpowers/plans/` folder → the override is recorded in the 01/02 contracts where they look, and this plan itself sits at the override home. Pinned by Task 2, Step 3 and Task 3, Step 2.

## File Structure

- `AGENTS.md` — routing only: one table row for Superpowers-driven work, one precedence line. No mapping content.
- `docs/pipeline/CONTEXT.md` — the pipeline catalog: gains the "Skills inside the stages" mapping table (the one home for the mapping).
- `docs/pipeline/01_spec/CONTEXT.md` — merged spec contents (when the decision sections appear), the spec-path override recorded.
- `docs/pipeline/02_build/CONTEXT.md` — plan as a named input (with its override), build skills named in Process.
- `docs/pipeline/04_verify/CONTEXT.md` — verification skill named inside the stage; approval gate restated as winning.
- `.claude/skills/new-group-feature/SKILL.md` — one cross-reference sentence: Superpowers build skills layer onto the recipe inside 02_build.
- `docs/pipeline/02_build/output/plan.md` — this plan; its existence also makes the folder the 02_build plan input resolves against.
- Unchanged on purpose: `docs/pipeline/03_document/CONTEXT.md` (no Superpowers counterpart), `docs/CONTEXT.md`, conventions/testing docs, all of `src/`, `test/`, `README.md`.

---

### Task 1: Routing row and the stage ↔ skill mapping

**Files:**
- Modify: `AGENTS.md:21-37` (route table; insert after line 25 and after the table)
- Modify: `docs/pipeline/CONTEXT.md:15-17` (insert new section between the Factory/Product lines and Status)

**Interfaces:**
- Consumes: the mapping from the spec's "Stage ↔ skill mapping" section.
- Produces: section heading `## Skills inside the stages` in `docs/pipeline/CONTEXT.md`, and the canonical skill names Task 2 copies verbatim: `superpowers:brainstorming`, `superpowers:writing-plans`, `superpowers:test-driven-development`, `superpowers:executing-plans`, `superpowers:subagent-driven-development`, `superpowers:systematic-debugging`, `superpowers:verification-before-completion`.

- [x] **Step 1: Confirm the baseline has no mapping yet**

Run: `grep -n "superpowers:" AGENTS.md docs/pipeline/CONTEXT.md`
Expected: no matches.

- [x] **Step 2: Add the AGENTS.md routing row and precedence line**

In the route table, after the `add a group-chat feature` row (line 25), insert exactly:

```markdown
| work via Superpowers skills (brainstorming → plans → build) | [docs/pipeline/CONTEXT.md](docs/pipeline/CONTEXT.md#skills-inside-the-stages), then that stage's contract | that stage's own check |
```

After the table (before the jcodemunch paragraph, line 33), insert exactly:

```markdown
Where a Superpowers skill and a docs contract disagree, the contract — and the stricter gate — wins (Superpowers itself defers to user instructions over skills).
```

- [x] **Step 3: Add the mapping section to the pipeline catalog**

In `docs/pipeline/CONTEXT.md`, between the Factory/Product lines (14–15) and Status (line 17), insert exactly:

```markdown
## Skills inside the stages

Superpowers skills run inside the stages; they do not route around them. Stage contracts name their skills, so invoking one is following the contract.

| Stage | Superpowers skill inside it |
|---|---|
| [`01_spec`](01_spec/CONTEXT.md) | `superpowers:brainstorming` |
| 01 → 02 transition | `superpowers:writing-plans` |
| [`02_build`](02_build/CONTEXT.md) | `superpowers:test-driven-development`; `superpowers:executing-plans` or `superpowers:subagent-driven-development` for multi-task plans |
| [`03_document`](03_document/CONTEXT.md) | — (no counterpart; ICM stands) |
| [`04_verify`](04_verify/CONTEXT.md) | `superpowers:verification-before-completion` |

Bug fixes run `superpowers:systematic-debugging` inside 01/02. Repo homes override Superpowers defaults: spec at `01_spec/output/spec.md`, plan at `02_build/output/plan.md` (recorded in those stage contracts). `.superpowers/sdd/` is ephemeral scratch, never status.
```

- [x] **Step 4: Verify links and suite**

Run: `python -I _tools/links.py`
Expected: exit 0, `0 broken` (new links to `CONTEXT.md#skills-inside-the-stages` and the stage contracts resolve).

Run: `npm test`
Expected: all green (docs-only change; readme test unaffected).

- [x] **Step 5: Commit (only if commits are authorized — see Global Constraints)**

```bash
git add AGENTS.md docs/pipeline/CONTEXT.md
git commit -m "docs: map Superpowers skills inside the ICM pipeline stages"
```

### Task 2: Stage contracts — one spec, plan home, verification inside 04

**Files:**
- Modify: `docs/pipeline/01_spec/CONTEXT.md:12-21` (Process steps 1–3, Outputs)
- Modify: `docs/pipeline/02_build/CONTEXT.md:5-20` (Inputs, Process)
- Modify: `docs/pipeline/04_verify/CONTEXT.md:11-20` (Process, Check)

**Interfaces:**
- Consumes: Task 1's heading `## Skills inside the stages` and its exact skill names.
- Produces: the merged spec contents (boundary sections always; "Why, and approaches considered" only for a project or a real choice) and both path-override sentences. Task 3 references these, it does not restate them.

- [x] **Step 1: Confirm the staging contracts carry no override yet**

Run: `grep -n "docs/superpowers" docs/pipeline/01_spec/CONTEXT.md docs/pipeline/02_build/CONTEXT.md docs/pipeline/04_verify/CONTEXT.md`
Expected: no matches.

- [x] **Step 2: Merge the spec contents in 01_spec (Review Focus 1 and 2)**

Replace Process steps 1–3 (lines 13–15) with exactly:

```markdown
1. If the request is ambiguous about behavior or scope, stop and ask. (The conversation is `superpowers:brainstorming`, named in `../CONTEXT.md`.)
2. Write the spec: what the feature does, where it sits (a new `src/` module), what it must not touch, acceptance criteria, and a sketch of the README wording. For a project or a real choice, add **Why, and approaches considered** — intent, goals/non-goals, alternatives, the pick and its tradeoff; omit it for a small change with one sensible way.
3. Keep the boundary sections under one screen — a spec is a boundary, not a design document. The decision sections appear only when there is a real decision in them. The owner's yes on this file is both the design approval and this stage's check — there is no second approval.
```

In Outputs (after the `spec.md` line 18), add exactly:

```markdown
This file is also the brainstorming design doc. The repo home `output/spec.md` overrides Superpowers' default `docs/superpowers/specs/` folder — no feature spec is written there.
```

- [x] **Step 3: Name the plan and build skills in 02_build (Review Focus 2 and 5)**

In Inputs, after the spec line (line 6), add exactly:

```markdown
- Working (this run): `output/plan.md` — written by `superpowers:writing-plans` between stages; absent for tiny single-step fixes. The repo home overrides Superpowers' default `docs/superpowers/plans/` folder
```

Replace Process step 1 (line 15) and renumber the rest, with exactly:

```markdown
1. If the spec is missing or empty, stop and say which.
2. If `output/plan.md` exists, follow it task-by-task (`superpowers:executing-plans`, or `superpowers:subagent-driven-development` — see the mapping in `../CONTEXT.md`), test-first per `superpowers:test-driven-development`. The repo recipe in `.claude/skills/new-group-feature/SKILL.md` still governs module shape.
3. Create `src/<kebab-name>.js` exporting `init`/`dispose` per conventions.md; add the `registerFeature` call in `index.js`.
4. Toolbar-seated features register via `registerToolbarButton` from `src/member-list-toolbar.js` — no extra observer.
5. Create `test/<kebab-name>.test.js` per testing.md, including the zero-DOM-writes-on-second-pass test for every refresh/sync pass.
```

- [x] **Step 4: Put verification discipline inside 04_verify, gate winning (Review Focus 3)**

In Process, after step 1 (line 12), insert exactly:

```markdown
2. Work to `superpowers:verification-before-completion` inside this stage: evidence (commands and their output) before any claim of done; the verdict goes in `check.md`.
```

and renumber the following steps. At the end of the Check paragraph (line 20), append exactly:

```markdown
No skill overrides this gate: evidence is the suite by default, and the live install only with approval.
```

- [x] **Step 5: Verify links and suite (Review Focus 4)**

Run: `python -I _tools/links.py`
Expected: exit 0, `0 broken`. The new Working input `output/plan.md` in 02_build resolves because this plan file already sits in that folder.

Run: `grep -n "docs/superpowers" docs/pipeline/01_spec/CONTEXT.md docs/pipeline/02_build/CONTEXT.md`
Expected: the override sentence in each of the two files, nowhere else.

Run: `npm test`
Expected: all green.

- [x] **Step 6: Commit (only if commits are authorized)**

```bash
git add docs/pipeline/01_spec/CONTEXT.md docs/pipeline/02_build/CONTEXT.md docs/pipeline/04_verify/CONTEXT.md
git commit -m "docs: one spec home, plan in 02_build, verification skill inside 04_verify"
```

### Task 3: Feature-skill cross-reference and the cold walk test

**Files:**
- Modify: `.claude/skills/new-group-feature/SKILL.md:8` (intro paragraph)
- Test: none created; verification commands only.

**Interfaces:**
- Consumes: Task 1's mapping heading and Task 2's contract names (the skill points at them; it copies no table).
- Produces: the final verified state of the change. Nothing downstream depends on this task.

- [x] **Step 1: Add the cross-reference sentence to the feature skill**

Append to the intro paragraph (line 8) exactly:

```markdown
 Inside `02_build`, Superpowers `test-driven-development` — and, for multi-task plans, `executing-plans`/`subagent-driven-development` working from `docs/pipeline/02_build/output/plan.md` — layer onto this recipe; they do not replace it. The mapping lives in `docs/pipeline/CONTEXT.md`.
```

- [x] **Step 2: Check the mapping has exactly one home (Review Focus 5)**

Run: `grep -rn "Skills inside the stages" AGENTS.md docs/pipeline/ .claude/skills/new-group-feature/SKILL.md`
Expected: the heading in `docs/pipeline/CONTEXT.md` and the AGENTS.md link target only — no copied table in any stage contract or the skill.

- [x] **Step 3: Verify links and suite (Review Focus 4)**

Run: `python -I _tools/links.py`
Expected: exit 0, `0 broken`.

Run: `npm test`
Expected: all green.

- [x] **Step 4: Cold walk test (Review Focus 1)**

1. Open `AGENTS.md`; follow the Superpowers row to `docs/pipeline/CONTEXT.md`. Expected: "which skill runs in 02_build?" is answerable from those two reads alone.
2. Open `docs/pipeline/02_build/CONTEXT.md`. Expected: its Inputs name both homes — spec in `../01_spec/output/spec.md`, plan at `output/plan.md` — and its check is still `npm test` green.
3. State status from disk alone. Expected: spec at `docs/pipeline/01_spec/output/spec.md`, verdict at `docs/pipeline/04_verify/output/check.md` first line `pass`; `.superpowers/sdd/` counts for nothing.

- [x] **Step 5: Confirm the diff touches only the planned files**

Run: `git status --short` and `git diff --stat`
Expected: only `AGENTS.md`, `docs/pipeline/CONTEXT.md`, the 01/02/04 stage contracts, `.claude/skills/new-group-feature/SKILL.md`, this plan, and the design doc — no `src/`, `test/`, `README.md`, `index.js`, or `style.css` changes.

- [x] **Step 6: Commit (only if commits are authorized)**

```bash
git add .claude/skills/new-group-feature/SKILL.md
git commit -m "docs: cross-link feature skill to Superpowers inside 02_build"
```

---

## Done means

- The spec's three checks pass: `links.py` 0 broken, `npm test` green, cold walk test answerable.
- `grep -rn "docs/superpowers/specs" docs/pipeline/` shows only the recorded override in 01_spec — the last feature spec in that folder is the bootstrap design doc for this change.
