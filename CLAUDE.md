# Срокове

A family sees what expires soon: car insurance, vignette, inspection, documents, warranties.
Priorities: the next deadline is read in one second, nothing is missed, adding takes half a minute.

Planning documents are kept outside this repo. If they are available in the session, follow them; never copy
personal data here.

## Architecture

- `frontend/`: React, TypeScript, Vite, plain CSS. No other packages in the app.
- `src/deadlines.ts`: everything about dates, words and calendars, without a screen. It has the tests.
- `src/store.ts`: where the data is. **Now a test version:** made-up data in `localStorage` under `srokove-demo:v1`.
  The accounts and the database come here; the screens do not change.
- `src/App.tsx`: the list, the details and the form. `<dialog>` for everything that opens.
- Look: calm, one teal accent, `Sofia Sans`. The leaf of a calendar is red (expired), amber (30 days) or teal.

## Data

- A date is a plain day, `2027-01-15`: no hour and no zone.
- A deadline is shared (the family sees it) or private (only its owner). In the test version this is only a filter. In the
  real one the database decides, with a rule for every row, never the screen.
- No numbers of policies, documents or bank cards, also not in the notes of the sample.

## Rules

- The repo is **public**: no keys, no real data, pictures only from the sample.
- What is typed is not lost: a form closed by mistake opens as it was, a deleted deadline can be put back.
- The app does not say how long a document is valid. It suggests a year only for insurance, vignette and inspection.

## Branches

- `main` is what is live and is **the user's only**: never push to it, never open a pull request into it.
- Work on `feature/<name>` from `develop`, pull request into `develop`. The user reviews and merges.
- Never force-push, never use `--no-verify`.
- The number of a version is given by `.github/version.mjs` after a merge into `main`. Nobody types it, and that file is a copy:
  it is not changed here.

## Ask first

Commits and pushes, the database and its rules, accounts, the shape of the saved data, a new package.

## Checks

In `frontend/`: `npm run typecheck`, `npm test`, `npm run build`. By hand: add, renew, delete and put back, a reminder, at 320 and
390 px, light and dark.

## Documentation

`README.md` in English, `RELEASE_NOTES.md` in Bulgarian for the family. Both change with the code.

## Working with the user

Reply in Bulgarian, short. Code, comments, commits and documents are in English. Say what was checked and what was not.
