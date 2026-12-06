# 03_document - write the user-facing words

One job: the README section that ships the feature to the person using it.

## Inputs
- Working (this run): `../01_spec/output/spec.md` (the acceptance criteria and wording sketch)
- Working (this run): `../../../README.md` (the current README — its existing sections set the voice)

Do NOT load: other stages' contracts, the whole `docs/` shelf.

## Process
1. If the spec is missing its wording sketch, stop and say which.
2. Write or update the README section in the same commit as the code: what it does, where the control lives, what is saved per group, what stays untouched.
3. `test/readme.test.js` asserts documented behavior and the acceptance checklist — either match its expectations or update the test and the README together.

## Outputs
- The feature's section in `../../../README.md`

## Check
Run `npm test` — `test/readme.test.js` green, or the run stops here.