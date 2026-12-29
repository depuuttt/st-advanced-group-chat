# AGENTS.md

Entry file for coding assistants in this repository: identity and routing only — the answers live in `docs/`, one contract per subject. It is the sole guidance file; tools that read a different filename should be configured to load this one.

## What this is

A work-in-progress SillyTavern UI extension that adds features to group chats (first feature: per-member model selection). Plain browser ES modules — no build step, no third-party dependencies, no server plugin. **SillyTavern installs extensions by git-cloning this repository and serving the tree as-is, so the root layout is load-bearing: `index.js`, `src/`, `style.css`, `fonts/`, `test/`, `test-helpers/` never move.**

## Where things live

| Folder | What it holds |
|---|---|
| `index.js`, `src/`, `style.css`, `fonts/` | the product: the extension as shipped |
| `test/`, `test-helpers/` | the suite and its fakes |
| `docs/` | the factory shelf: [architecture](docs/architecture.md), [conventions](docs/conventions.md), [testing](docs/testing.md), [debugging playbook](docs/debugging-playbook.md) |
| `docs/pipeline/` | the feature pipeline: spec → build → document → verify; completed features archived in `docs/pipeline/history/` |
| `_tools/` | `links.py` — checks every link and input path in the contracts resolves, and that live and archived spec/plan/check belong to one feature |
| `README.md` | user-facing docs, asserted by `test/readme.test.js` |
| `LOCAL.md` | gitignored, machine-local pointers (SillyTavern checkout) — read it first if present |

## Route by task

| Task | Read | Stop at |
|---|---|---|
| add a group-chat feature | [docs/pipeline/](docs/pipeline/CONTEXT.md), stage 01 | each stage's own check |
| work via Superpowers skills (brainstorming → plans → build) | [docs/pipeline/CONTEXT.md](docs/pipeline/CONTEXT.md#skills-inside-the-stages), then that stage's contract | that stage's own check |
| understand the extension's structure | [docs/architecture.md](docs/architecture.md) | — |
| code style, error handling, DOM rules | [docs/conventions.md](docs/conventions.md) | — |
| run or extend the tests | `npm test`; [docs/testing.md](docs/testing.md) | suite green |
| UI renders but real clicks do nothing | [docs/debugging-playbook.md](docs/debugging-playbook.md) | the playbook's recipe |
| verify against the real SillyTavern install | [docs/pipeline/04_verify](docs/pipeline/04_verify/CONTEXT.md) | **approval-gated: ask the user first (one approval covers one feature in one working session)** |
| cross-file questions (who calls X, what breaks) | jcodemunch MCP: `route` / `menu` / `order` | — |

Where a Superpowers skill and a docs contract disagree, the contract — and the stricter gate — wins (Superpowers itself defers to user instructions over skills).

jcodemunch (repo id `depuuttt/st-advanced-group-chat`) indexes every `.js` symbol; **markdown is invisible to it** — use Grep/Read in `docs/`. Re-index after non-trivial edits: `order("index_folder", { path: ".", allow_state_change: true })`.

## The one rule

Nothing moves to the next pipeline stage until the last one's check passes.