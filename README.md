<div align="center">

<img src="frontend/public/icon.svg" width="88" alt="" />

# Срокове

**What expires next in the family, and in how many days.**<br />
Car insurance, vignette, inspection, documents, warranties. With a reminder in the phone's calendar.

[![Checks](https://github.com/PetarIvanov03/srokove/actions/workflows/pages.yml/badge.svg?branch=develop)](https://github.com/PetarIvanov03/srokove/actions/workflows/pages.yml)

React &nbsp;·&nbsp; TypeScript &nbsp;·&nbsp; Vite &nbsp;·&nbsp; GitHub Pages

</div>

<br />

> [!NOTE]
> **A test version:** [petarivanov03.github.io/srokove](https://petarivanov03.github.io/srokove/). Made-up data, kept only in your browser. Accounts and the database come after the family has tried it.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/list-dark.png" />
    <img src="docs/screenshots/list-light.png" width="250" alt="The list: 9 days to the next deadline, then the expired and the coming ones" />
  </picture>
  &nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/deadline-dark.png" />
    <img src="docs/screenshots/deadline-light.png" width="250" alt="One deadline: renewed, a reminder in the calendar, change, delete" />
  </picture>
  &nbsp;&nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/add-dark.png" />
    <img src="docs/screenshots/add-light.png" width="250" alt="A new deadline: what it is, for what, until when, who sees it" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/desktop-dark.png" />
    <img src="docs/screenshots/desktop-light.png" width="780" alt="The list on a computer" />
  </picture>
</p>

<p align="center"><sub>Pictures from the test version: made-up data.</sub></p>

## ✨ Highlights

- 🔢 **One number first:** the days to the next deadline.
- 🚦 **Three groups:** expired, the next 30 days, later.
- 🔁 **"Renewed"** suggests the date for the next year.
- ⏰ **A reminder** in Google Calendar, or a file for any other calendar.
- 👪 **Shared or private,** for each deadline.
- ↩️ **Nothing typed is lost,** and a deleted deadline can be put back.

## 🧱 How it is built

| Layer | Choice |
| :-- | :-- |
| Screens | React, TypeScript, plain CSS |
| Dates and calendars | Own code in `deadlines.ts`, no package, with tests |
| Data | The browser, for now |
| Hosting | GitHub Pages, only from `main` |

<details>
<summary><b>Design decisions</b></summary>
<br />

- **The reminder lives in the calendar.** It rings also when the app is closed, and needs no server that sends messages.
- **A date is a day,** with no hour and no zone, so a deadline does not move when the clock changes.
- **The store is one file.** The database will replace `store.ts` and leave the screens as they are.

</details>

## 🚀 Run it

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173
npm test
```

## 🔁 Releases

Work goes from `feature/*` into `develop`, the default branch. A merge of `develop` into `main` publishes the app.
Each one gets a number by itself, `2026.12.1`, with a tag and a page under [Releases](https://github.com/PetarIvanov03/srokove/releases). The app shows it at the bottom.
In **Settings → Pages** the source is **GitHub Actions**.

## 📚 Documents

| File | What is in it |
| :-- | :-- |
| [RELEASE_NOTES.md](RELEASE_NOTES.md) | What changed, in Bulgarian |
| [CLAUDE.md](CLAUDE.md) | Rules for working on the code |
| [SECURITY.md](SECURITY.md) | How to report a weakness |

## 🗺️ Next

- Accounts and a database with a rule for every row, so that a private deadline is private for real.
- Opening without a signal.

---

<div align="center"><sub>Made by <a href="https://github.com/PetarIvanov03">Petar Ivanov</a></sub></div>
