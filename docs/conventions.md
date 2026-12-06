# conventions — how code is written here

One job: the rules every module and test follows. The *why* for the DOM rules is the incident record in [debugging-playbook.md](debugging-playbook.md); this file holds the rules.

## Language level: modern JavaScript (ES2020+), not ES5

Write plain ES modules (`import`/`export`), `const`/`let`, arrow functions, template literals, optional chaining (`?.`), and `async`/`await` freely. There is no transpiler, bundler, or build step — whatever you write is what the browser executes — so do not add ES5 idioms (`var`, `function` declarations for scoping, `arguments`, `.prototype` helper shims) or try to transpile anything away.

## Error handling: never take the host app down

Every entry into SillyTavern APIs (`getContext`, `Popup`, event source, `document`) reads them lazily and degrades to a `console.warn` prefixed `[st_advanced_group_chat]` — the extension must never take the host app down. Preserve this pattern in new code.

## DOM refresh/sync rules (treat as repo rules)

- **Guard every DOM write in a refresh/sync path.** Only write when the value differs: `if (el.textContent !== next) el.textContent = next;` — same-value `textContent`/`title` assignments still replace the text node and mutate the DOM, and that mutation re-triggers the observers. `classList.toggle(c, force)` is a no-op when the state matches; plain `add`/`remove` are not.
- **Reuse listener-bound elements; never replace them per pass.** When an element must be distinguished from an HTML clone (the group-editor popout copies markup, cloning classes and attributes but **not** JavaScript properties or WeakSet membership), track live instances in a module-level `WeakSet` and replace only dead clones. A real click (mousedown → mouseup) straddles a replacement, so the click event never fires on a live listener.
- **Every refresh/sync pass gets a test** asserting a second pass over unchanged DOM performs **zero** DOM writes.
- When a click must survive SillyTavern's document-level `.right_menu_button` handlers, keep the `stopPropagation` + fresh-listener conventions (see `src/member-model-button.js`).