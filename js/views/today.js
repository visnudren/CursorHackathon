import { store } from "../store.js";
import { el, formatFriendlyDate, isOverdue, formatTime12, ourDayToday, isoDate, initials, DAY_NAMES_FULL, todayDow, escapeHtml } from "../utils.js";
import { icons } from "../icons.js";
import { openQuickAdd } from "./tasks.js";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Still up?";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 22) return "Good evening";
  return "Good night";
}

function computeStreak(sessions) {
  const days = new Set(sessions.map((s) => s.date));
  let streak = 0;
  const d = new Date();
  for (;;) {
    const key = isoDate(d);
    if (days.has(key)) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return streak;
}

export function renderToday(root) {
  const state = store.get();
  const { tasks, classes, squad, sessions } = state;
  const name = state.profile.name || "there";

  const pending = tasks.filter((t) => t.status !== "done");
  const dueToday = pending.filter((t) => t.due === isoDate());
  const overdue = pending.filter((t) => t.due && isOverdue(t.due) && t.due !== isoDate());
  const upcoming = pending
    .filter((t) => t.due && t.due !== isoDate() && !isOverdue(t.due))
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 6);

  const todaysClasses = classes
    .filter((c) => c.day === ourDayToday())
    .sort((a, b) => a.start.localeCompare(b.start));

  const streak = computeStreak(sessions);
  const openSquadTasks = squad.tasks.filter((t) => !t.done);

  const view = el(`<div class="view"></div>`);

  const hero = el(`
    <div class="hero-card">
      <div class="hero-eyebrow">${DAY_NAMES_FULL[todayDow()]} · ${new Date().toLocaleDateString(undefined, { month: "long", day: "numeric" })}</div>
      <h2>${greeting()}, ${escapeHtml(name)}. ${headlineFor(dueToday.length, overdue.length)}</h2>
      <div class="hero-stats">
        <div>
          <div class="hero-stat-num">${dueToday.length}</div>
          <div class="hero-stat-label">Due today</div>
        </div>
        <div>
          <div class="hero-stat-num" style="${overdue.length ? "color:var(--danger)" : ""}">${overdue.length}</div>
          <div class="hero-stat-label">Overdue</div>
        </div>
        <div>
          <div class="hero-stat-num">${todaysClasses.length}</div>
          <div class="hero-stat-label">Classes today</div>
        </div>
        <div>
          <div class="hero-stat-num">${streak}${streak > 0 ? " 🔥" : ""}</div>
          <div class="hero-stat-label">Focus streak</div>
        </div>
      </div>
    </div>
  `);
  view.appendChild(hero);

  const grid = el(`<div class="today-grid"></div>`);

  // ---- Left column ----
  const left = el(`<div class="stack"></div>`);

  const taskPanel = el(`<div class="card panel"></div>`);
  taskPanel.appendChild(el(`
    <div class="section-heading">
      <h2>What needs you</h2>
      <button class="link-action" type="button" data-goto="tasks">Open tasks →</button>
    </div>
  `));
  const combined = [...overdue.map((t) => ({ t, tag: "overdue" })), ...dueToday.map((t) => ({ t, tag: "today" })), ...upcoming.map((t) => ({ t, tag: "upcoming" }))].slice(0, 7);
  const taskList = el(`<div class="panel-list"></div>`);
  if (combined.length === 0) {
    taskList.appendChild(emptyState("All clear", "No tasks on the horizon. Add one when something comes up.", "quickAddTask"));
  } else {
    combined.forEach(({ t, tag }) => taskList.appendChild(taskRow(t, tag)));
  }
  taskPanel.appendChild(taskList);
  left.appendChild(taskPanel);

  const classPanel = el(`<div class="card panel"></div>`);
  classPanel.appendChild(el(`
    <div class="section-heading">
      <h2>Today's classes</h2>
      <button class="link-action" type="button" data-goto="timetable">Full timetable →</button>
    </div>
  `));
  const classList = el(`<div class="panel-list"></div>`);
  if (todaysClasses.length === 0) {
    classList.appendChild(emptyState("No classes today", "Enjoy the free time — maybe a focus session?", null));
  } else {
    todaysClasses.forEach((c) => {
      const subject = store.getSubject(c.subjectId);
      const row = el(`
        <div class="mini-row">
          <span class="class-dot" style="background:var(--${subject ? subject.color : "sub-1"})"></span>
          <div style="flex:1;min-width:0;">
            <div class="mini-row-title">${escapeHtml(subject ? subject.name : "Class")}</div>
            <div class="mini-row-meta">${c.location ? "📍 " + escapeHtml(c.location) : "No location set"}</div>
          </div>
          <span class="mini-row-time">${formatTime12(c.start)}</span>
        </div>
      `);
      classList.appendChild(row);
    });
  }
  classPanel.appendChild(classList);
  left.appendChild(classPanel);

  grid.appendChild(left);

  // ---- Right column ----
  const right = el(`<div class="stack"></div>`);

  const focusPanel = el(`
    <div class="card panel" style="text-align:center;">
      <div class="section-heading" style="justify-content:center;">
        <h2>Focus streak</h2>
      </div>
      <div style="display:flex;justify-content:center;margin:6px 0 4px;">
        <span style="display:inline-flex;color:var(--accent);font-size:30px;">${icons.flame}</span>
      </div>
      <p style="font-size:13.5px;color:var(--ink-soft);margin-bottom:16px;">${streak > 0 ? `${streak} day${streak === 1 ? "" : "s"} in a row. Keep it going.` : "Start a focus session today to begin your streak."}</p>
      <button class="btn btn-primary btn-block" type="button" data-goto="focus">Start a focus session</button>
    </div>
  `);
  right.appendChild(focusPanel);

  const squadPanel = el(`<div class="card panel"></div>`);
  squadPanel.appendChild(el(`
    <div class="section-heading">
      <h2>Squad</h2>
      <button class="link-action" type="button" data-goto="squad">Open →</button>
    </div>
  `));
  if (squad.members.length === 0) {
    squadPanel.appendChild(emptyState("Fly solo, or invite friends", "Add your squad to coordinate group tasks together.", null));
  } else {
    const stack = el(`<div class="avatar-stack" style="margin-bottom:14px;"></div>`);
    squad.members.slice(0, 6).forEach((m) => stack.appendChild(el(`<span class="avatar avatar-sm" title="${escapeHtml(m.name)}">${initials(m.name)}</span>`)));
    squadPanel.appendChild(stack);
    const list = el(`<div class="panel-list"></div>`);
    if (openSquadTasks.length === 0) {
      list.appendChild(emptyState("Squad's all caught up", "No shared tasks pending right now.", null));
    } else {
      openSquadTasks.slice(0, 4).forEach((t) => {
        const member = squad.members.find((m) => m.id === t.assignee);
        list.appendChild(el(`
          <div class="mini-row">
            <span class="avatar avatar-sm">${member ? initials(member.name) : "?"}</span>
            <div style="flex:1;min-width:0;">
              <div class="mini-row-title">${escapeHtml(t.title)}</div>
              <div class="mini-row-meta">${member ? escapeHtml(member.name) : "Unassigned"}${t.due ? " · " + formatFriendlyDate(t.due) : ""}</div>
            </div>
          </div>
        `));
      });
    }
    squadPanel.appendChild(list);
  }
  right.appendChild(squadPanel);

  grid.appendChild(right);
  view.appendChild(grid);

  view.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.location.hash = `#/${btn.getAttribute("data-goto")}`;
    });
  });

  root.appendChild(view);
}

function headlineFor(dueTodayCount, overdueCount) {
  if (overdueCount > 0) return `You've got ${overdueCount} overdue item${overdueCount === 1 ? "" : "s"} — let's clear them.`;
  if (dueTodayCount > 0) return `${dueTodayCount} thing${dueTodayCount === 1 ? "" : "s"} due today. You've got this.`;
  return "Nothing urgent — a good day to get ahead.";
}

function taskRow(t, tag) {
  const subject = store.getSubject(t.subjectId);
  const labelMap = { overdue: "Overdue", today: "Today", upcoming: null };
  const row = el(`
    <div class="mini-row">
      <span class="class-dot" style="background:var(--${subject ? subject.color : "sub-1"})"></span>
      <div style="flex:1;min-width:0;">
        <div class="mini-row-title">${escapeHtml(t.title)}</div>
        <div class="mini-row-meta">${subject ? escapeHtml(subject.name) : "No subject"}</div>
      </div>
      ${t.due ? `<span class="mini-row-time" style="${tag === "overdue" ? "color:var(--danger);background:var(--danger-soft);" : ""}">${labelMap[tag] || formatFriendlyDate(t.due)}</span>` : ""}
    </div>
  `);
  return row;
}

function emptyState(title, desc, action) {
  const wrap = el(`
    <div class="empty-state" style="padding: 28px 12px;">
      <div class="empty-illustration" style="display:inline-flex;color:var(--ink-faint);">${icons.empty}</div>
      <h3></h3>
      <p></p>
    </div>
  `);
  wrap.querySelector("h3").textContent = title;
  wrap.querySelector("p").textContent = desc;
  if (action === "quickAddTask") {
    const btn = el(`<button class="btn btn-outline btn-sm" type="button">Add a task</button>`);
    btn.addEventListener("click", () => openQuickAdd());
    wrap.appendChild(btn);
  }
  return wrap;
}