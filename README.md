# 🎓 Semester — *Survive uni, together*

A calm, beautiful web app that helps students stay on top of uni life **and** stay in sync
with friends. Built for the *"Survive Uni"* mini‑hackathon brief: track assignments,
classes and deadlines, plan study, share resources, and coordinate group tasks — all in the
browser, no accounts, no backend.

> Built with plain **HTML / CSS / JavaScript**. Just open `index.html`.

---

## ✨ Features

| Area | What it does |
| --- | --- |
| **📅 This Week** | A dashboard with live stats, upcoming deadlines, a progress ring, and today's classes. |
| **✅ Tasks & Deadlines** | Add assignments, exams, readings, labs and admin. Filter by subject/status, group by *Overdue / Today / Tomorrow / This week / Later*, set priority, mark done. |
| **🗓️ Timetable** | A weekly class schedule grid, colour‑coded per subject, with *today* highlighted. |
| **⏱️ Study** | Plan study sessions **and** run a Pomodoro‑style focus timer (25 / 15 / 50 min). |
| **🔗 Resources** | Save useful links your whole group can use, tagged by subject. |
| **🤝 Squad** | A little to‑do → doing → done board for coordinating group work with friends. |

Extras that make it real student life:

- 🌗 **Light & dark themes** (remembered between visits).
- 🎨 **Colour‑coded subjects** used consistently across every view.
- 💾 **Autosave** to `localStorage` — your data stays on your device.
- 📤 **Export / Import** your whole board as a JSON file, so you can back it up or hand it to a friend.
- 📱 **Responsive** — sidebar on desktop, bottom tab bar on mobile.
- ♿ Keyboard focus states, reduced‑motion support, and semantic markup.

---

## 🚀 Run it

No build step, no dependencies. Either:

```bash
# Option A — just open the file
open index.html            # macOS
xdg-open index.html        # Linux

# Option B — serve locally (recommended so fonts + everything load cleanly)
python3 -m http.server 8000
# then visit http://localhost:8000
```

---

## 🗂️ Project structure

```
index.html   # App shell: sidebar, topbar, view host, modal + toast hosts
styles.css   # Design system (tokens, themes, components, responsive layout)
app.js       # State, localStorage store, router, all views, forms, timer, import/export
```

The app ships with friendly **sample data** so you can see it working immediately.
Delete items or clear your browser storage to start fresh.

---

## 🧠 Design notes

- **One brief, our own take.** The hackathon brief was the same for everyone — the creativity
  is in the solution. Semester leans into *calm focus*: soft gradients, a single confident
  accent, generous spacing, and gentle motion so it feels supportive, not stressful.
- **Typography:** `Space Grotesk` for headings, `Inter` for body.
- **No frameworks** on purpose — it stays fast, hackable, and easy to read.

---

Made for the Cursor community workshop mini‑hackathon. 💛
