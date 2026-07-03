# Quad — your uni survival kit

> Mini Hackathon problem statement: *"Build a simple web app that helps students survive uni — and get along with friends."*

Quad is a client-side web app (no backend, no build step) that helps a student — and their friend group — stay on top of university life:

- **Today** — a daily dashboard: what's due, today's classes, focus streak, squad snapshot.
- **Tasks** — a drag-and-drop kanban board (To do / In progress / Done) for assignments, colour-coded by subject with due dates and priority.
- **Timetable** — a weekly class grid, built from your subjects.
- **Focus** — a Pomodoro-style focus timer with session logging and a weekly streak.
- **Squad** — add friends and coordinate shared tasks (group projects, chores, splitting work).
- **Resources** — a shared library of links/notes tagged by subject.
- **Settings** — profile, theme/accent, subject management, and full data export/import (it's all local, so backups matter).

## Why it's built this way

Everything runs entirely in the browser with **zero dependencies and zero build step** — open `index.html` (or serve the folder statically) and it works. All data is persisted to `localStorage`, so it's private to your device by default, with an export/import flow in Settings for backups or moving between devices.

The visual direction is intentionally editorial rather than generic-SaaS: a warm cream/ink palette with a customizable accent colour, `Fraunces` for display type paired with `Inter` for body text, soft shadows, and small motion details (progress rings, staggered onboarding, toasts) rather than heavy chrome.

## Running it

No install required:

```bash
# from the repo root
python3 -m http.server 8080
# then open http://localhost:8080
```

Or just open `index.html` directly in a browser.

## Project structure

```
index.html
css/
  tokens.css        design tokens (colour, type, spacing, motion)
  base.css          reset + base element styles
  components.css    buttons, inputs, cards, modals, toasts, menus…
  layout.css        app shell (sidebar, topbar, mobile tab bar)
  views.css         view-specific layout (kanban, timetable grid, timer…)
  onboarding.css    first-run onboarding flow
js/
  store.js          state container + localStorage persistence
  main.js           routing, nav, theme, app boot
  onboarding.js     multi-step first-run setup
  ui.js             toasts / modals / dropdown menus
  icons.js          inline SVG icon set
  utils.js          date/time/formatting helpers
  views/            one module per screen (today, tasks, timetable, focus, squad, resources, settings)
assets/
  favicon.svg
```

## Notes / assumptions

Since this was built by an autonomous agent without a live back-and-forth, a few calls were made that are easy to revisit:

- Scope covers both solo productivity (tasks, timetable, focus) and group coordination (squad), per the hackathon brief's "along with friends" requirement — there's no real-time sync between friends' devices since there's no backend; "squad" data lives locally like everything else.
- Subjects/modules are the organizing concept for colour-coding tasks, classes and resources.
- The Focus timer uses fixed presets (15/25/45/60 min) plus a 5-minute break, rather than a fully custom duration input.
