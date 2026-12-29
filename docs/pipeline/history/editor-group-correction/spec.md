feature: editor-group-correction

# spec — editor-group correction for the member model button

## What it does

The member model button resolves the group from the **group editor's selected group** — the group whose `rm_group_members` list is on screen — instead of the open chat's group (`context.groupId`). The highlight, the value prefilled in the dialog, and the saved override all belong to the group being edited, even when the editor shows a different group than the open chat.

While a brand-new group is being created no group ID exists yet; a click stays silent, as today.

## Where it sits

- **New `src/editor-group.js`** — owns the editor's selected group: `getEditorGroupId()` (last `GROUP_SELECTED` id, falling back to `context.groupId`), `handleGroupSelected`, a change-listener set (`onEditorGroupChange`), and `init`/`dispose` for the `GROUP_SELECTED` subscription. Registered in `index.js` before `member-model-button`.
- **`src/member-list-toolbar.js`** — drops its own `editorGroupId` state, its `GROUP_SELECTED` listener, and its `getEditorGroupId`/`handleGroupSelected` exports; imports them from the new module. The toolbar still re-syncs when the editor group changes, now via the change listener: subscribed when the first contributor registers, released when the last unregisters.
- **`src/member-model-button.js`** — its three `context.groupId` reads (refresh display, click, keydown) become `getEditorGroupId()`; the refresh subscribes to editor-group changes; the unconditional `title` write in `applyButtonState` gets the guarded-write treatment the refresh rules require.
- **Tests** — new `test/editor-group.test.js`; `test/member-list-toolbar.test.js` imports and lifecycle assertions updated; regression tests in `test/member-model-button.test.js` for the wrong-group and no-group cases.

## Must not touch

- **`src/request-routing.js`** — generation still routes by the open chat's group (`context.groupId`). The asymmetry is deliberate: edits target the editor's group, requests target the chat's.
- Storage shape (`modelOverrides[groupId][avatarId]`) and pruning; routing guards; README statements.
- No new dependencies, no build step, no additional MutationObserver (toolbar contributors keep using the shared one).

## Acceptance criteria

1. Editor on group B while chat A is open: clicking a member's model button saves under B, and the highlight reflects B's override.
2. Editor and chat on the same group: behaviour unchanged.
3. `getEditorGroupId()` prefers the editor's last selection and falls back to `context.groupId`; `GROUP_SELECTED` with a null id falls back.
4. No group id available → a click returns silently.
5. The toolbar still syncs on editor-group change; first-contributor/last-teardown still bounds the subscription.
6. A second refresh pass over unchanged DOM performs zero DOM writes.
7. `npm test` green.

## README wording sketch

No new section. This corrects *where* a per-group choice is read and written when the editor and chat disagree; the README's "Each group remembers its own choice" and per-member model sections stay as written.
