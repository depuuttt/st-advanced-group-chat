pass
feature: editor-group-correction

# editor-group correction — verification

- **Suite:** `npm test` — 167/167 pass (includes the zero-write second-pass tests and the editor-vs-chat group regressions).
- **Contracts:** `python -I _tools/links.py` — 34 links and inputs checked, 0 broken.
- **Live install:** the owner installed the extension from the GitHub `dev` branch (`…#dev`) and confirmed the behaviour on their SillyTavern install — editor group B edits save under B, and the open chat's group A is left alone (owner sign-off, 2026-12-07).
