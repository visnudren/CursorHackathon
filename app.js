/* =====================================================================
   Semester — app logic (vanilla JS, no build step, localStorage store)
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- Tiny helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (html) => {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const SUBJECT_COLORS = ["#7c8cff", "#45d9a0", "#ffcb6b", "#ff7a90", "#63d4ff", "#b892ff", "#ff9f68", "#7ee787"];

  /* ---------- Date utilities ---------- */
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const parseISO = (s) => (s ? new Date(s + "T00:00:00") : null);
  const startOfWeek = (d = new Date()) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - x.getDay());
    return x;
  };
  const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = parseISO(iso);
    return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  };
  const relDue = (iso) => {
    if (!iso) return { label: "No date", tone: "" };
    const diff = daysBetween(todayISO(), iso);
    if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, tone: "danger" };
    if (diff === 0) return { label: "Due today", tone: "danger" };
    if (diff === 1) return { label: "Due tomorrow", tone: "warn" };
    if (diff <= 6) return { label: `In ${diff} days`, tone: "warn" };
    return { label: fmtDate(iso), tone: "" };
  };

  /* ---------- Store ---------- */
  const KEY = "semester.v1";
  const TASK_TYPES = ["Assignment", "Exam", "Reading", "Lab", "Admin"];

  const defaultState = () => {
    const t = todayISO();
    const plus = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d.toISOString().slice(0, 10);
    };
    const subjects = [
      { id: "s1", name: "Algorithms", color: "#7c8cff" },
      { id: "s2", name: "UX Design", color: "#45d9a0" },
      { id: "s3", name: "Statistics", color: "#ffcb6b" },
      { id: "s4", name: "Marketing", color: "#ff7a90" },
    ];
    return {
      profile: { name: "there" },
      settings: { theme: "dark" },
      subjects,
      tasks: [
        { id: uid(), title: "Problem set 4", subject: "s1", type: "Assignment", due: plus(1), priority: "high", done: false, notes: "Focus on dynamic programming section." },
        { id: uid(), title: "Read Ch. 6 — Heuristics", subject: "s2", type: "Reading", due: plus(2), priority: "med", done: false, notes: "" },
        { id: uid(), title: "Midterm exam", subject: "s3", type: "Exam", due: plus(5), priority: "high", done: false, notes: "Covers distributions + hypothesis testing." },
        { id: uid(), title: "Submit expense form", subject: "s4", type: "Admin", due: t, priority: "low", done: false, notes: "" },
        { id: uid(), title: "Persona interviews", subject: "s2", type: "Assignment", due: plus(-1), priority: "med", done: true, notes: "" },
      ],
      classes: [
        { id: uid(), subject: "s1", day: 1, start: "09:00", end: "10:30", location: "Hall B2" },
        { id: uid(), subject: "s3", day: 1, start: "13:00", end: "14:30", location: "Room 214" },
        { id: uid(), subject: "s2", day: 2, start: "11:00", end: "12:30", location: "Studio 1" },
        { id: uid(), subject: "s4", day: 3, start: "10:00", end: "11:30", location: "Hall A1" },
        { id: uid(), subject: "s1", day: 4, start: "09:00", end: "10:30", location: "Hall B2" },
        { id: uid(), subject: "s2", day: 5, start: "14:00", end: "16:00", location: "Studio 1" },
      ],
      sessions: [
        { id: uid(), subject: "s3", goal: "Practice past-paper stats questions", date: plus(1), minutes: 60, done: false },
        { id: uid(), subject: "s1", goal: "Review DP patterns", date: t, minutes: 45, done: false },
      ],
      resources: [
        { id: uid(), title: "Visualising sorting algorithms", url: "https://visualgo.net", subject: "s1", tag: "reference" },
        { id: uid(), title: "Refactoring UI — free tips", url: "https://www.refactoringui.com", subject: "s2", tag: "guide" },
        { id: uid(), title: "Seeing Theory (stats visual)", url: "https://seeing-theory.brown.edu", subject: "s3", tag: "reference" },
      ],
      squad: [
        { id: uid(), title: "Draft group presentation slides", assignee: "Maya", status: "doing" },
        { id: uid(), title: "Book study room for Thursday", assignee: "You", status: "todo" },
        { id: uid(), title: "Share lecture notes wk 5", assignee: "Sam", status: "done" },
      ],
    };
  };

  let state;
  function backfill() {
    const d = defaultState();
    for (const k of Object.keys(d)) if (state[k] === undefined) state[k] = d[k];
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : defaultState();
    } catch (e) {
      state = defaultState();
    }
    backfill();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast("Could not save — storage full?");
    }
  }

  const subjectById = (id) => state.subjects.find((s) => s.id === id);
  const subjectName = (id) => subjectById(id)?.name || "General";
  const subjectColor = (id) => subjectById(id)?.color || "#7c8cff";

  /* ---------- Toast ---------- */
  function toast(msg) {
    const host = $("#toasts");
    const t = el(`<div class="toast">${esc(msg)}</div>`);
    host.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transform = "translateY(8px)";
      t.style.transition = "220ms";
      setTimeout(() => t.remove(), 240);
    }, 2200);
  }

  /* ---------- Modal ---------- */
  const modal = $("#modal");
  function openModal(title, bodyEl) {
    $("#modal-title").textContent = title;
    const body = $("#modal-body");
    body.innerHTML = "";
    body.appendChild(bodyEl);
    modal.hidden = false;
    const firstInput = body.querySelector("input, select, textarea, button");
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }
  function closeModal() {
    modal.hidden = true;
    $("#modal-body").innerHTML = "";
  }
  modal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- Router / views ---------- */
  const VIEWS = {
    week: { title: "This Week", subtitle: "", action: { label: "Add task", fn: () => taskForm() } },
    tasks: { title: "Tasks & Deadlines", subtitle: "Everything you owe, in one place.", action: { label: "Add task", fn: () => taskForm() } },
    timetable: { title: "Timetable", subtitle: "Your weekly class schedule.", action: { label: "Add class", fn: () => classForm() } },
    study: { title: "Study", subtitle: "Plan sessions and focus with a timer.", action: { label: "Plan session", fn: () => sessionForm() } },
    resources: { title: "Resources", subtitle: "Useful links to share with your group.", action: { label: "Add link", fn: () => resourceForm() } },
    squad: { title: "Squad", subtitle: "Coordinate group work with friends.", action: { label: "Add task", fn: () => squadForm() } },
  };
  let current = "week";

  function setView(name) {
    if (!VIEWS[name]) name = "week";
    current = name;
    const v = VIEWS[name];
    $("#view-title").textContent = v.title;
    $("#view-subtitle").textContent = v.subtitle || "";
    $("#primary-action-label").textContent = v.action.label;
    $$(".nav__item").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
    $$(".tabbar__item").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
    render();
    location.hash = name;
  }

  function render() {
    const host = $("#views");
    host.innerHTML = "";
    host.classList.remove("views");
    void host.offsetWidth; // restart entrance animation
    host.classList.add("views");
    ({ week: renderWeek, tasks: renderTasks, timetable: renderTimetable, study: renderStudy, resources: renderResources, squad: renderSquad }[current])(host);
    updateBadges();
  }

  function updateBadges() {
    const open = state.tasks.filter((t) => !t.done).length;
    const badge = $("#badge-tasks");
    badge.hidden = open === 0;
    badge.textContent = open;
  }

  /* ---------- View: This Week (dashboard) ---------- */
  function renderWeek(host) {
    const open = state.tasks.filter((t) => !t.done);
    const dueSoon = open.filter((t) => t.due && daysBetween(todayISO(), t.due) <= 6).sort(byDue);
    const overdue = open.filter((t) => t.due && daysBetween(todayISO(), t.due) < 0);
    const todayDow = new Date().getDay();
    const todayClasses = state.classes.filter((c) => c.day === todayDow).sort((a, b) => a.start.localeCompare(b.start));
    const doneThisWeek = state.tasks.filter((t) => t.done).length;
    const total = state.tasks.length || 1;
    const pct = Math.round((state.tasks.filter((t) => t.done).length / total) * 100);
    const plannedMin = state.sessions.filter((s) => !s.done).reduce((a, s) => a + (s.minutes || 0), 0);

    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

    host.appendChild(el(`<p class="greeting">${greet}, <strong>${esc(state.profile.name)}</strong> — here's your week at a glance.</p>`));

    // Stats
    const stats = el(`<div class="grid grid--stats" style="margin-top:16px"></div>`);
    stats.append(
      statCard("📌", "Open tasks", open.length, overdue.length ? `${overdue.length} overdue` : "You're on top of it"),
      statCard("🔥", "Due within 7 days", dueSoon.length, dueSoon.length ? "Stay ahead" : "Nothing urgent"),
      statCard("🎓", "Classes today", todayClasses.length, todayClasses.length ? `First at ${todayClasses[0].start}` : "No classes today"),
      statCard("⏱️", "Study planned", `${Math.floor(plannedMin / 60)}h ${plannedMin % 60}m`, "Upcoming sessions")
    );
    host.appendChild(stats);

    // Two column
    const cols = el(`<div class="grid grid--2" style="margin-top:16px"></div>`);

    // Left: upcoming deadlines
    const left = el(`<div class="card"><div class="card__head"><h3>Upcoming deadlines</h3><button class="btn btn--ghost btn--sm" data-goto="tasks" style="flex:none">View all</button></div></div>`);
    if (dueSoon.length) {
      const list = el(`<div class="list"></div>`);
      dueSoon.slice(0, 6).forEach((t) => list.appendChild(taskItem(t)));
      left.appendChild(list);
    } else {
      left.appendChild(emptyState("🌤️", "Nothing due soon", "Add a deadline to plan ahead."));
    }
    cols.appendChild(left);

    // Right: progress + today classes
    const right = el(`<div class="stack"></div>`);
    const prog = el(`<div class="card"><div class="card__head"><h3>Week progress</h3></div></div>`);
    prog.appendChild(progressRing(pct, `${doneThisWeek} of ${state.tasks.length} tasks done`));
    right.appendChild(prog);

    const cls = el(`<div class="card"><div class="card__head"><h3>Today's classes</h3><span class="muted">${DAYS[todayDow]}</span></div></div>`);
    if (todayClasses.length) {
      const list = el(`<div class="list"></div>`);
      todayClasses.forEach((c) => {
        list.appendChild(
          el(`<div class="item"><span class="dot" style="background:${subjectColor(c.subject)}"></span>
            <div class="item__main"><div class="item__title">${esc(subjectName(c.subject))}</div>
            <div class="item__sub">${c.start}–${c.end} · ${esc(c.location || "TBA")}</div></div></div>`)
        );
      });
      cls.appendChild(list);
    } else {
      cls.appendChild(emptyState("☕", "No classes today", "Enjoy the breathing room."));
    }
    right.appendChild(cls);
    cols.appendChild(right);

    host.appendChild(cols);
    wireCommon(host);
  }

  function statCard(icon, label, value, meta) {
    return el(`<div class="stat"><div class="stat__label">${icon} ${esc(label)}</div>
      <div class="stat__value">${esc(value)}</div><div class="stat__meta">${esc(meta)}</div></div>`);
  }

  function progressRing(pct, caption) {
    const r = 40, c = 2 * Math.PI * r, off = c - (pct / 100) * c;
    const wrap = el(`<div class="ring-wrap">
      <div class="ring">
        <svg width="92" height="92" viewBox="0 0 92 92">
          <defs><linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--accent)"/><stop offset="100%" stop-color="var(--accent-2)"/>
          </linearGradient></defs>
          <circle class="ring__track" cx="46" cy="46" r="${r}"></circle>
          <circle class="ring__bar" cx="46" cy="46" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c}"></circle>
        </svg>
        <span class="ring__text">${pct}%</span>
      </div>
      <div><strong style="font-size:15px">Keep going!</strong><div class="muted">${esc(caption)}</div></div>
    </div>`);
    requestAnimationFrame(() => { $(".ring__bar", wrap).style.strokeDashoffset = off; });
    return wrap;
  }

  /* ---------- View: Tasks ---------- */
  const byDue = (a, b) => (a.due || "9999").localeCompare(b.due || "9999");
  let taskFilter = { subject: "all", status: "open" };

  function renderTasks(host) {
    // Toolbar
    const bar = el(`<div class="toolbar"></div>`);
    const statuses = [["open", "Open"], ["all", "All"], ["done", "Done"]];
    statuses.forEach(([v, l]) => {
      const c = el(`<button class="chip ${taskFilter.status === v ? "is-active" : ""}">${l}</button>`);
      c.onclick = () => { taskFilter.status = v; render(); };
      bar.appendChild(c);
    });
    bar.appendChild(el(`<span style="width:1px;height:24px;background:var(--border);margin:0 4px"></span>`));
    const allChip = el(`<button class="chip ${taskFilter.subject === "all" ? "is-active" : ""}">All subjects</button>`);
    allChip.onclick = () => { taskFilter.subject = "all"; render(); };
    bar.appendChild(allChip);
    state.subjects.forEach((s) => {
      const c = el(`<button class="chip ${taskFilter.subject === s.id ? "is-active" : ""}"><span class="dot" style="background:${s.color}"></span>${esc(s.name)}</button>`);
      c.onclick = () => { taskFilter.subject = s.id; render(); };
      bar.appendChild(c);
    });
    host.appendChild(bar);

    let items = state.tasks.slice();
    if (taskFilter.status === "open") items = items.filter((t) => !t.done);
    if (taskFilter.status === "done") items = items.filter((t) => t.done);
    if (taskFilter.subject !== "all") items = items.filter((t) => t.subject === taskFilter.subject);
    items.sort(byDue);

    if (!items.length) {
      host.appendChild(emptyState("📭", "No tasks here", "Add your first deadline with the button up top."));
      return;
    }

    // Group by due bucket
    const groups = new Map();
    const bucket = (t) => {
      if (!t.due) return "No date";
      const d = daysBetween(todayISO(), t.due);
      if (d < 0) return "Overdue";
      if (d === 0) return "Today";
      if (d === 1) return "Tomorrow";
      if (d <= 6) return "This week";
      return "Later";
    };
    const order = ["Overdue", "Today", "Tomorrow", "This week", "Later", "No date"];
    items.forEach((t) => {
      const b = bucket(t);
      if (!groups.has(b)) groups.set(b, []);
      groups.get(b).push(t);
    });
    order.forEach((b) => {
      if (!groups.has(b)) return;
      const g = groups.get(b);
      host.appendChild(el(`<div class="day-head">${b} <small>${g.length} task${g.length > 1 ? "s" : ""}</small></div>`));
      const list = el(`<div class="list"></div>`);
      g.forEach((t) => list.appendChild(taskItem(t)));
      host.appendChild(list);
    });
    wireCommon(host);
  }

  function taskItem(t) {
    const due = relDue(t.due);
    const prio = t.priority === "high" ? '<span class="pill pill--danger">High</span>' : t.priority === "med" ? '<span class="pill pill--warn">Med</span>' : "";
    const item = el(`<div class="item ${t.done ? "is-done" : ""}">
      <button class="check ${t.done ? "is-checked" : ""}" title="Toggle done">✓</button>
      <div class="item__main">
        <div class="item__title"><span class="dot" style="background:${subjectColor(t.subject)}"></span>${esc(t.title)}</div>
        <div class="item__sub">${esc(subjectName(t.subject))} · ${esc(t.type)}${t.notes ? " · " + esc(t.notes) : ""}</div>
      </div>
      ${prio}
      <span class="pill ${due.tone ? "pill--" + due.tone : ""}">${due.label}</span>
      <div class="item__actions">
        <button class="icon-btn" data-edit title="Edit">✎</button>
        <button class="icon-btn" data-del title="Delete">🗑</button>
      </div>
    </div>`);
    $(".check", item).onclick = () => { t.done = !t.done; save(); render(); };
    $("[data-edit]", item).onclick = () => taskForm(t);
    $("[data-del]", item).onclick = () => removeById("tasks", t.id, "Task deleted");
    return item;
  }

  /* ---------- View: Timetable ---------- */
  function renderTimetable(host) {
    const wrap = el(`<div class="card timetable"></div>`);
    const grid = el(`<div class="tt-grid"></div>`);
    const todayDow = new Date().getDay();
    for (let d = 0; d < 7; d++) {
      const col = el(`<div class="tt-col ${d === todayDow ? "is-today" : ""}"></div>`);
      col.appendChild(el(`<div class="tt-col__head">${DAYS_SHORT[d]}<small>${d === todayDow ? "Today" : ""}</small></div>`));
      const classes = state.classes.filter((c) => c.day === d).sort((a, b) => a.start.localeCompare(b.start));
      if (!classes.length) col.appendChild(el(`<div class="muted" style="text-align:center;font-size:12px;padding:10px 0">—</div>`));
      classes.forEach((c) => {
        const card = el(`<div class="tt-card" style="border-left-color:${subjectColor(c.subject)}">
          <strong>${esc(subjectName(c.subject))}</strong>
          <div class="tt-time">${c.start}–${c.end}</div>
          <div class="tt-loc">${esc(c.location || "TBA")}</div>
          <div class="item__actions">
            <button class="icon-btn" data-edit title="Edit">✎</button>
            <button class="icon-btn" data-del title="Delete">🗑</button>
          </div>
        </div>`);
        $("[data-edit]", card).onclick = () => classForm(c);
        $("[data-del]", card).onclick = () => removeById("classes", c.id, "Class removed");
        col.appendChild(card);
      });
      grid.appendChild(col);
    }
    wrap.appendChild(grid);
    host.appendChild(wrap);
  }

  /* ---------- View: Study (planner + focus timer) ---------- */
  function renderStudy(host) {
    const cols = el(`<div class="grid grid--2"></div>`);

    // Focus timer
    const timerCard = el(`<div class="card"><div class="card__head"><h3>Focus timer</h3></div></div>`);
    timerCard.appendChild(focusTimer());
    cols.appendChild(timerCard);

    // Planned sessions
    const list = el(`<div class="card"><div class="card__head"><h3>Planned sessions</h3></div></div>`);
    state.sessions.sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
    if (!state.sessions.length) {
      list.appendChild(emptyState("📚", "No sessions planned", "Plan a study block to build momentum."));
    } else {
      const ul = el(`<div class="list"></div>`);
      state.sessions.forEach((s) => {
        const item = el(`<div class="item ${s.done ? "is-done" : ""}">
          <button class="check ${s.done ? "is-checked" : ""}">✓</button>
          <div class="item__main"><div class="item__title"><span class="dot" style="background:${subjectColor(s.subject)}"></span>${esc(s.goal)}</div>
          <div class="item__sub">${esc(subjectName(s.subject))} · ${s.minutes} min · ${fmtDate(s.date)}</div></div>
          <div class="item__actions"><button class="icon-btn" data-edit>✎</button><button class="icon-btn" data-del>🗑</button></div>
        </div>`);
        $(".check", item).onclick = () => { s.done = !s.done; save(); render(); };
        $("[data-edit]", item).onclick = () => sessionForm(s);
        $("[data-del]", item).onclick = () => removeById("sessions", s.id, "Session removed");
        ul.appendChild(item);
      });
      list.appendChild(ul);
    }
    cols.appendChild(list);
    host.appendChild(cols);
  }

  // Focus timer state persists only within a view instance.
  let timerInt = null, timerLeft = 25 * 60, timerRunning = false, timerMode = 25;
  function focusTimer() {
    const wrap = el(`<div class="timer">
      <div class="timer__modes">
        ${[25, 15, 50].map((m) => `<button class="chip ${m === timerMode ? "is-active" : ""}" data-mode="${m}">${m}m</button>`).join("")}
      </div>
      <div class="timer__clock" id="clock">25:00</div>
      <div class="timer__controls">
        <button class="btn btn--primary" id="t-start">Start</button>
        <button class="btn btn--ghost" id="t-reset">Reset</button>
      </div>
      <p class="muted">Pomodoro-style focus blocks. It keeps ticking while you browse other tabs of the app.</p>
    </div>`);

    const clock = $("#clock", wrap);
    const paint = () => {
      const m = Math.floor(timerLeft / 60), s = timerLeft % 60;
      clock.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      $("#t-start", wrap).textContent = timerRunning ? "Pause" : "Start";
    };
    paint();

    $$("[data-mode]", wrap).forEach((b) => {
      b.onclick = () => {
        timerMode = +b.dataset.mode;
        stopTimer();
        timerLeft = timerMode * 60;
        $$("[data-mode]", wrap).forEach((x) => x.classList.toggle("is-active", +x.dataset.mode === timerMode));
        paint();
      };
    });
    $("#t-start", wrap).onclick = () => {
      if (timerRunning) { stopTimer(); paint(); return; }
      timerRunning = true; paint();
      timerInt = setInterval(() => {
        timerLeft--;
        if (timerLeft <= 0) {
          stopTimer(); timerLeft = timerMode * 60;
          toast("⏰ Focus block complete — take a break!");
        }
        paint();
      }, 1000);
    };
    $("#t-reset", wrap).onclick = () => { stopTimer(); timerLeft = timerMode * 60; paint(); };
    return wrap;
  }
  function stopTimer() { timerRunning = false; if (timerInt) clearInterval(timerInt); timerInt = null; }

  /* ---------- View: Resources ---------- */
  function renderResources(host) {
    if (!state.resources.length) {
      host.appendChild(emptyState("🔗", "No resources yet", "Save helpful links your whole group can use."));
      return;
    }
    const grid = el(`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))"></div>`);
    state.resources.forEach((r) => {
      let host2;
      try { host2 = new URL(r.url).hostname.replace("www.", ""); } catch { host2 = r.url; }
      const card = el(`<div class="card" style="padding:18px">
        <div class="row spread" style="align-items:flex-start">
          <span class="pill" style="background:${hexA(subjectColor(r.subject), 0.18)};color:${subjectColor(r.subject)}">${esc(subjectName(r.subject))}</span>
          <div class="item__actions"><button class="icon-btn" data-edit>✎</button><button class="icon-btn" data-del>🗑</button></div>
        </div>
        <a href="${esc(r.url)}" target="_blank" rel="noopener" style="display:block;font-weight:600;font-size:15px;margin:12px 0 4px;text-decoration:none;color:var(--text)">${esc(r.title)}</a>
        <div class="muted" style="font-size:12.5px;word-break:break-all">${esc(host2)}</div>
        ${r.tag ? `<div style="margin-top:10px"><span class="pill">#${esc(r.tag)}</span></div>` : ""}
      </div>`);
      $("[data-edit]", card).onclick = () => resourceForm(r);
      $("[data-del]", card).onclick = () => removeById("resources", r.id, "Link removed");
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  /* ---------- View: Squad (kanban-ish) ---------- */
  function renderSquad(host) {
    const cols = [["todo", "To do", "📋"], ["doing", "In progress", "🚧"], ["done", "Done", "🎉"]];
    const grid = el(`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"></div>`);
    cols.forEach(([status, label, icon]) => {
      const items = state.squad.filter((s) => s.status === status);
      const card = el(`<div class="card"><div class="card__head"><h3>${icon} ${label}</h3><span class="muted">${items.length}</span></div></div>`);
      const list = el(`<div class="list"></div>`);
      if (!items.length) list.appendChild(el(`<div class="muted" style="font-size:13px;padding:8px 2px">Nothing here yet.</div>`));
      items.forEach((s) => {
        const canBack = status !== "todo", canFwd = status !== "done";
        const item = el(`<div class="item" style="flex-direction:column;align-items:stretch;gap:8px">
          <div class="row spread">
            <div class="item__title" style="font-size:14px">${esc(s.title)}</div>
            <div class="item__actions"><button class="icon-btn" data-edit>✎</button><button class="icon-btn" data-del>🗑</button></div>
          </div>
          <div class="row spread">
            <span class="pill pill--accent">👤 ${esc(s.assignee || "Unassigned")}</span>
            <div class="row" style="gap:4px">
              ${canBack ? '<button class="icon-btn" data-back title="Move back">←</button>' : ""}
              ${canFwd ? '<button class="icon-btn" data-fwd title="Move forward">→</button>' : ""}
            </div>
          </div>
        </div>`);
        $("[data-edit]", item).onclick = () => squadForm(s);
        $("[data-del]", item).onclick = () => removeById("squad", s.id, "Task removed");
        const flow = ["todo", "doing", "done"];
        const back = $("[data-back]", item), fwd = $("[data-fwd]", item);
        if (back) back.onclick = () => { s.status = flow[flow.indexOf(s.status) - 1]; save(); render(); };
        if (fwd) fwd.onclick = () => { s.status = flow[flow.indexOf(s.status) + 1]; save(); render(); };
        list.appendChild(item);
      });
      card.appendChild(list);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  /* ---------- Shared UI bits ---------- */
  function emptyState(emoji, title, sub) {
    return el(`<div class="empty"><div class="empty__emoji">${emoji}</div><h4>${esc(title)}</h4><p>${esc(sub)}</p></div>`);
  }
  function wireCommon(host) {
    $$("[data-goto]", host).forEach((b) => (b.onclick = () => setView(b.dataset.goto)));
  }
  function hexA(hex, a) {
    const n = hex.replace("#", "");
    const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }
  function removeById(coll, id, msg) {
    state[coll] = state[coll].filter((x) => x.id !== id);
    save(); render(); toast(msg);
  }

  /* ---------- Forms ---------- */
  function subjectOptions(sel) {
    return state.subjects.map((s) => `<option value="${s.id}" ${s.id === sel ? "selected" : ""}>${esc(s.name)}</option>`).join("");
  }

  function taskForm(task) {
    const isEdit = !!task;
    const t = task || { title: "", subject: state.subjects[0]?.id, type: "Assignment", due: todayISO(), priority: "med", notes: "" };
    const form = el(`<form>
      <div class="field"><label>Title</label><input name="title" required value="${esc(t.title)}" placeholder="e.g. Essay draft" /></div>
      <div class="field-row">
        <div class="field"><label>Subject</label><select name="subject">${subjectOptions(t.subject)}</select></div>
        <div class="field"><label>Type</label><select name="type">${TASK_TYPES.map((x) => `<option ${x === t.type ? "selected" : ""}>${x}</option>`).join("")}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Due date</label><input type="date" name="due" value="${esc(t.due)}" /></div>
        <div class="field"><label>Priority</label><select name="priority">
          <option value="low" ${t.priority === "low" ? "selected" : ""}>Low</option>
          <option value="med" ${t.priority === "med" ? "selected" : ""}>Medium</option>
          <option value="high" ${t.priority === "high" ? "selected" : ""}>High</option>
        </select></div>
      </div>
      <div class="field"><label>Notes (optional)</label><textarea name="notes" placeholder="Anything to remember...">${esc(t.notes)}</textarea></div>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn--primary">${isEdit ? "Save changes" : "Add task"}</button>
      </div>
    </form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const data = { title: f.get("title").trim(), subject: f.get("subject"), type: f.get("type"), due: f.get("due"), priority: f.get("priority"), notes: f.get("notes").trim() };
      if (!data.title) return;
      if (isEdit) Object.assign(task, data);
      else state.tasks.push({ id: uid(), done: false, ...data });
      save(); closeModal(); render(); toast(isEdit ? "Task updated" : "Task added");
    };
    openModal(isEdit ? "Edit task" : "Add task", form);
  }

  function classForm(cls) {
    const isEdit = !!cls;
    const c = cls || { subject: state.subjects[0]?.id, day: 1, start: "09:00", end: "10:30", location: "" };
    const form = el(`<form>
      <div class="field"><label>Subject</label><select name="subject">${subjectOptions(c.subject)}</select></div>
      <div class="field"><label>Day</label><select name="day">${DAYS.map((d, i) => `<option value="${i}" ${i === c.day ? "selected" : ""}>${d}</option>`).join("")}</select></div>
      <div class="field-row">
        <div class="field"><label>Start</label><input type="time" name="start" value="${esc(c.start)}" /></div>
        <div class="field"><label>End</label><input type="time" name="end" value="${esc(c.end)}" /></div>
      </div>
      <div class="field"><label>Location</label><input name="location" value="${esc(c.location)}" placeholder="e.g. Hall B2" /></div>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn--primary">${isEdit ? "Save changes" : "Add class"}</button>
      </div>
    </form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const data = { subject: f.get("subject"), day: +f.get("day"), start: f.get("start"), end: f.get("end"), location: f.get("location").trim() };
      if (isEdit) Object.assign(cls, data);
      else state.classes.push({ id: uid(), ...data });
      save(); closeModal(); render(); toast(isEdit ? "Class updated" : "Class added");
    };
    openModal(isEdit ? "Edit class" : "Add class", form);
  }

  function sessionForm(sess) {
    const isEdit = !!sess;
    const s = sess || { subject: state.subjects[0]?.id, goal: "", date: todayISO(), minutes: 45 };
    const form = el(`<form>
      <div class="field"><label>What will you work on?</label><input name="goal" required value="${esc(s.goal)}" placeholder="e.g. Revise lecture 5" /></div>
      <div class="field"><label>Subject</label><select name="subject">${subjectOptions(s.subject)}</select></div>
      <div class="field-row">
        <div class="field"><label>Date</label><input type="date" name="date" value="${esc(s.date)}" /></div>
        <div class="field"><label>Minutes</label><input type="number" name="minutes" min="5" step="5" value="${s.minutes}" /></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn--primary">${isEdit ? "Save changes" : "Plan session"}</button>
      </div>
    </form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const data = { goal: f.get("goal").trim(), subject: f.get("subject"), date: f.get("date"), minutes: +f.get("minutes") || 30 };
      if (!data.goal) return;
      if (isEdit) Object.assign(sess, data);
      else state.sessions.push({ id: uid(), done: false, ...data });
      save(); closeModal(); render(); toast(isEdit ? "Session updated" : "Session planned");
    };
    openModal(isEdit ? "Edit session" : "Plan study session", form);
  }

  function resourceForm(res) {
    const isEdit = !!res;
    const r = res || { title: "", url: "", subject: state.subjects[0]?.id, tag: "" };
    const form = el(`<form>
      <div class="field"><label>Title</label><input name="title" required value="${esc(r.title)}" placeholder="e.g. Great stats explainer" /></div>
      <div class="field"><label>URL</label><input name="url" type="url" required value="${esc(r.url)}" placeholder="https://..." /></div>
      <div class="field-row">
        <div class="field"><label>Subject</label><select name="subject">${subjectOptions(r.subject)}</select></div>
        <div class="field"><label>Tag (optional)</label><input name="tag" value="${esc(r.tag)}" placeholder="e.g. reference" /></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn--primary">${isEdit ? "Save changes" : "Add link"}</button>
      </div>
    </form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      let url = f.get("url").trim();
      if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
      const data = { title: f.get("title").trim(), url, subject: f.get("subject"), tag: f.get("tag").trim().replace(/^#/, "") };
      if (!data.title || !data.url) return;
      if (isEdit) Object.assign(res, data);
      else state.resources.push({ id: uid(), ...data });
      save(); closeModal(); render(); toast(isEdit ? "Link updated" : "Link added");
    };
    openModal(isEdit ? "Edit link" : "Add resource", form);
  }

  function squadForm(item) {
    const isEdit = !!item;
    const s = item || { title: "", assignee: "", status: "todo" };
    const form = el(`<form>
      <div class="field"><label>Task</label><input name="title" required value="${esc(s.title)}" placeholder="e.g. Write intro section" /></div>
      <div class="field-row">
        <div class="field"><label>Assignee</label><input name="assignee" value="${esc(s.assignee)}" placeholder="Who's on it?" /></div>
        <div class="field"><label>Status</label><select name="status">
          <option value="todo" ${s.status === "todo" ? "selected" : ""}>To do</option>
          <option value="doing" ${s.status === "doing" ? "selected" : ""}>In progress</option>
          <option value="done" ${s.status === "done" ? "selected" : ""}>Done</option>
        </select></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn--ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn--primary">${isEdit ? "Save changes" : "Add task"}</button>
      </div>
    </form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const data = { title: f.get("title").trim(), assignee: f.get("assignee").trim(), status: f.get("status") };
      if (!data.title) return;
      if (isEdit) Object.assign(item, data);
      else state.squad.push({ id: uid(), ...data });
      save(); closeModal(); render(); toast(isEdit ? "Task updated" : "Task added");
    };
    openModal(isEdit ? "Edit squad task" : "Add squad task", form);
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    state.settings.theme = theme;
    const isDark = theme === "dark";
    $(".theme-toggle__icon").textContent = isDark ? "🌙" : "☀️";
    $(".theme-toggle__label").textContent = isDark ? "Dark" : "Light";
    $('meta[name="theme-color"]').setAttribute("content", isDark ? "#0a0e18" : "#f4f6ff");
  }

  /* ---------- Export / Import ---------- */
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `semester-board-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Board exported — share it with your squad!");
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== "object") throw new Error("bad");
        state = data;
        backfill();
        save();
        applyTheme(state.settings?.theme || "dark");
        render();
        toast("Board imported successfully");
      } catch (e) {
        toast("Couldn't read that file");
      }
    };
    reader.readAsText(file);
  }

  /* ---------- Boot ---------- */
  function init() {
    load();
    applyTheme(state.settings.theme || "dark");

    // Navigation
    $$(".nav__item, .tabbar__item").forEach((b) => (b.onclick = () => setView(b.dataset.view)));

    // Primary action
    $("#primary-action").onclick = () => VIEWS[current].action.fn();

    // Theme
    $("#theme-toggle").onclick = () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
      save();
    };

    // Export / import
    $("#export-btn").onclick = exportData;
    $("#import-btn").onclick = () => $("#import-input").click();
    $("#import-input").onchange = (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ""; };

    // Deep link via hash
    const start = (location.hash || "").replace("#", "");
    setView(VIEWS[start] ? start : "week");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
