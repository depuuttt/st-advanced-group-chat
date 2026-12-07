# architecture — how the extension is put together

One job: name the moving parts a change touches — entry point, feature registry, storage — so a change lands in the right place.

## What this is

A work-in-progress SillyTavern UI extension that adds features to group chats. Per-member model selection is the first feature: it lets each member of a group chat use a different language model by rewriting, at request time, only the `model` field of the outgoing **Chat Completion** request — the active provider, endpoint, API key, and all other generation settings are left as SillyTavern built them. New features land as new `src/` modules (see the feature registry below). No build step, no third-party dependencies, no server plugin — plain browser ES modules.

## Entry point and loading

Entry point is `index.js` (the `js` referenced by `manifest.json`; `style.css` is the `css`). SillyTavern imports it with a dynamic import once the app object exists, so `globalThis.SillyTavern` is already available when `index.js` runs; the extension still waits for `APP_READY` before touching the UI (`src/extension-lifecycle.js`).

**SillyTavern installs extensions by git-cloning this repository** into `data/<user>/extensions/<folder>` and serving that tree as-is, which is why the root layout is load-bearing: `index.js`, `src/`, `style.css`, `fonts/`, `test/`, `test-helpers/` never move.

## Feature registry

Each feature module exports `init`/`dispose` functions and is registered in `index.js` via `registerFeature({ name, init, dispose })`. `onExtensionReady` (wired to SillyTavern's `APP_READY`) runs every `init` exactly once, guards each with try/catch, and `disposeExtension` runs every `dispose` newest-first — the extension never attaches duplicate SillyTavern event listeners. New group-chat features are a new `src/` module plus a `registerFeature` call — never an edit to an existing module.

Current features (one `src/` module each):

- `src/request-routing.js` — the core behavior. Tracks who is speaking via `GROUP_MEMBER_DRAFTED`, then on `CHAT_COMPLETION_SETTINGS_READY` swaps `request.model` only when the request's `char_name` matches the drafted member and a non-empty override exists for that group+member. `GROUP_WRAPPER_FINISHED` resets the speaker. All other requests pass through untouched. Routing uses the **open chat's** group (`context.groupId`).
- `src/editor-group.js` — shared editor-group tracking. Owns the `GROUP_SELECTED` listener and `getEditorGroupId()` (the editor's last selection, falling back to the chat's group), and notifies change listeners. The member model button and the member-list toolbar both use it, so edits target the group the editor shows even when it differs from the open chat.
- `src/member-model-button.js` — UI only. Adds a model button to each `.group_member` row in the group editor, reading and writing overrides for the group the editor shows (via `getEditorGroupId`, not the chat's group). SillyTavern rebuilds that list with no event, so a `MutationObserver` (filtered by `mutationsTouchMemberList`, coalesced via `requestAnimationFrame`) re-adds buttons. Buttons stop click propagation so SillyTavern's document-level `.right_menu_button` handlers don't also fire.
- `src/member-list-toolbar.js` — shared member-list toolbar. Owns the toolbar strip inserted as a sibling above each `.rm_group_members` list, its `MutationObserver` + rAF refresh loop, and live-node WeakSets (dead popout clones are replaced). It subscribes to editor-group changes to re-sync. Contributors register a button (`registerToolbarButton`) and get it seated in registration order; the first registration starts observing and the last teardown removes everything.
- `src/hide-member-avatars.js` — a toolbar contributor. Seats the eye toggle that hides each member row's avatar via a `st-agc-hide-avatars` class; per-group state in `hideAvatars[groupId]`.
- `src/hide-member-tags.js` — a toolbar contributor. Seats the tag toggle beside the eye toggle that hides each member row's tag chips via a `st-agc-hide-tags` class (scoped to `.tags_inline`, so the tag filter box is untouched); per-group state in `hideTags[groupId]`.
- `src/material-icons.js` — converts member-row Font Awesome icons to bundled Material Symbols ligatures (`fonts/material-symbols-rounded.woff2`, loaded by `@font-face` in `style.css`, so icons render offline); restores Font Awesome on dispose.
- `src/override-pruning.js` — removes saved overrides and flags whose group or member no longer exists, subscribed to `GROUP_UPDATED` and `GROUP_CHAT_DELETED`, plus once at startup. The startup prune is skipped when the group list is empty: an empty list is not proof the groups were deleted.

## Storage

`src/model-overrides.js`: overrides live in this extension's own SillyTavern extension settings under `extensionSettings.st_advanced_group_chat.modelOverrides[groupId][avatarId]`, plus per-group flags `hideAvatars[groupId]` and `hideTags[groupId]`. Members are keyed by **avatar ID**, never display name (names can collide within a group). Empty/whitespace values clear the override. API keys are never stored here.

## Reference material outside this repo

No SillyTavern reference docs are vendored into this repo: consult the SillyTavern source or its docs on your machine. If a gitignored `LOCAL.md` exists at the repository root, read it first — it points at the local SillyTavern checkout (see `CONTRIBUTING.md` to create your own).