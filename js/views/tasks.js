import { store } from "../store.js";
import { el, escapeHtml, formatFriendlyDate, isOverdue } from "../utils.js";
import { icons } from "../icons.js";
import { openModal, confirmDialog, toast, openMenu } from "../ui.js";
import { subjectOptionsHTML, priorityChipHTML } from "./shared.js";

const COLUMNS = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];

const filterState = { subjectId: "", query: "" };

export function renderTasks(root) {
  const state = store.get();
  const view = el(`<div class="view"></div>`);

  const toolbar = el(`
    <div class="toolbar">
      <div class="toolbar-filters">
        <div class="search-input-wrap">
          ${icons.search}
          <input class="input" id="taskSearch" placeholder="Search tasks…" />
        </div>
        <select class="select" id="subjectFilter" style="width:auto;">
          <option value="">All subjects</option>
          ${state.subjects.map((s) => `<option value="${s.id}" ${filterState.subjectId === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <button class="btn btn-primary" id="newTaskBtn" type="button">${icons.plus}<span>New task</span></button>
    </div>
  `);
  view.appendChild(toolbar);

  toolbar.querySelector("#taskSearch").value = filterState.query;
  toolbar.querySelector("#taskSearch").addEventListener("input", (e) => {
    filterState.query = e.target.value;
    rerenderColumns();
  });
  toolbar.querySelector("#subjectFilter").addEventListener("change", (e) => {
    filterState.subjectId = e.target.value;
    rerenderColumns();
  });
  toolbar.querySelector("#newTaskBtn").addEventListener("click", () => openQuickAdd());

  const kanban = el(`<div class="kanban"></div>`);
  COLUMNS.forEach((col) => {
    const colNode = el(`
      <div class="kanban-col" data-col="${col.id}">
        <div class="kanban-col-head">
          <span>${col.label}</span>
          <span class="count">0</span>
        </div>
        <div class="kanban-col-body" data-drop="${col.id}"></div>
      </div>
    `);
    kanban.appendChild(colNode);
  });
  view.appendChild(kanban);
  root.appendChild(view);

  function filteredTasks() {
    const q = filterState.query.trim().toLowerCase();
    return store.get().tasks.filter((t) => {
      if (filterState.subjectId && t.subjectId !== filterState.subjectId) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function rerenderColumns() {
    const tasks = filteredTasks();
    COLUMNS.forEach((col) => {
      const body = kanban.querySelector(`[data-drop="${col.id}"]`);
      const head = kanban.querySelector(`.kanban-col[data-col="${col.id}"] .count`);
      const items = tasks
        .filter((t) => t.status === col.id)
        .sort((a, b) => (a.due || "9999-99").localeCompare(b.due || "9999-99"));
      head.textContent = items.length;
      body.innerHTML = "";
      if (items.length === 0) {
        body.appendChild(el(`<div class="empty-state" style="padding:22px 8px;"><p style="font-size:12.5px;">No tasks here${filterState.query || filterState.subjectId ? " matching your filters" : ""}.</p></div>`));
      } else {
        items.forEach((t) => body.appendChild(taskCard(t)));
      }
    });
  }

  function taskCard(t) {
    const overdue = t.due && isOverdue(t.due) && t.status !== "done";
    const card = el(`
      <div class="task-card ${t.status === "done" ? "done" : ""}" draggable="true" data-id="${t.id}">
        <div class="task-card-top">
          <span class="check ${t.status === "done" ? "checked" : ""}" data-action="toggle-done">${icons.check}</span>
          <span class="task-card-title"></span>
          <button class="icon-btn" style="width:26px;height:26px;flex-shrink:0;" data-action="menu">${icons.dots}</button>
        </div>
        <div class="task-card-meta"></div>
      </div>
    `);
    card.querySelector(".task-card-title").textContent = t.title;
    const meta = card.querySelector(".task-card-meta");
    const subject = store.getSubject(t.subjectId);
    if (subject) meta.innerHTML += `<span class="chip"><span class="chip-dot" style="background:var(--${subject.color})"></span>${escapeHtml(subject.name)}</span>`;
    meta.innerHTML += priorityChipHTML(t.priority);
    if (t.due) {
      meta.innerHTML += `<span class="chip task-card-due ${overdue ? "overdue" : ""}">${icons.clock}${formatFriendlyDate(t.due)}</span>`;
    }

    card.addEventListener("dragstart", (e) => {
      card.classList.add("dragging");
      e.dataTransfer.setData("text/plain", t.id);
      e.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));

    card.querySelector('[data-action="toggle-done"]').addEventListener("click", (e) => {
      e.stopPropagation();
      const newStatus = t.status === "done" ? "todo" : "done";
      store.updateTask(t.id, { status: newStatus });
    });

    card.querySelector('[data-action="menu"]').addEventListener("click", (e) => {
      e.stopPropagation();
      openMenu(e.currentTarget, [
        { label: "Edit", icon: icons.edit, onClick: () => openTaskEditor(t) },
        { label: "Mark as " + (t.status === "doing" ? "to do" : "in progress"), icon: icons.chevronRight, onClick: () => store.updateTask(t.id, { status: t.status === "doing" ? "todo" : "doing" }) },
        "divider",
        { label: "Delete", icon: icons.trash, danger: true, onClick: () => confirmDialog({
            title: "Delete task?",
            message: `"${t.title}" will be permanently removed.`,
            onConfirm: () => { store.removeTask(t.id); toast("Task deleted"); },
          }) },
      ]);
    });

    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-action]")) return;
      openTaskEditor(t);
    });

    return card;
  }

  kanban.querySelectorAll(".kanban-col-body").forEach((body) => {
    body.addEventListener("dragover", (e) => {
      e.preventDefault();
      body.classList.add("drag-over");
    });
    body.addEventListener("dragleave", () => body.classList.remove("drag-over"));
    body.addEventListener("drop", (e) => {
      e.preventDefault();
      body.classList.remove("drag-over");
      const id = e.dataTransfer.getData("text/plain");
      const status = body.getAttribute("data-drop");
      if (id) store.updateTask(id, { status });
    });
  });

  rerenderColumns();
}

export function openQuickAdd(presetStatus = "todo") {
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="taskTitle">Title</label>
        <input class="input" id="taskTitle" placeholder="e.g. Finish problem set 3" maxlength="120" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="taskSubject">Subject</label>
          <select class="select" id="taskSubject">${subjectOptionsHTML(null)}</select>
        </div>
        <div class="field">
          <label for="taskDue">Due date</label>
          <input class="input" id="taskDue" type="date" />
        </div>
      </div>
      <div class="field">
        <label>Priority</label>
        <div class="segmented" id="prioritySeg">
          <button type="button" data-val="low">Low</button>
          <button type="button" data-val="med" class="active">Medium</button>
          <button type="button" data-val="high">High</button>
        </div>
      </div>
      <div class="field">
        <label for="taskNotes">Notes <span style="text-transform:none;font-weight:400;">(optional)</span></label>
        <textarea class="textarea" id="taskNotes" rows="2" placeholder="Any extra detail…"></textarea>
      </div>
    </div>
  `);

  let priority = "med";
  body.querySelectorAll("#prioritySeg button").forEach((btn) => {
    btn.addEventListener("click", () => {
      priority = btn.getAttribute("data-val");
      body.querySelectorAll("#prioritySeg button").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  const { close } = openModal({
    title: "New task",
    subtitle: "Add something to track.",
    bodyNode: body,
    actions: [
      { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
      {
        label: "Add task",
        className: "btn-primary",
        onClick: () => {
          const title = body.querySelector("#taskTitle").value.trim();
          if (!title) {
            body.querySelector("#taskTitle").focus();
            body.querySelector("#taskTitle").style.borderColor = "var(--danger)";
            return;
          }
          store.addTask({
            title,
            subjectId: body.querySelector("#taskSubject").value || null,
            due: body.querySelector("#taskDue").value || null,
            priority,
            notes: body.querySelector("#taskNotes").value.trim(),
            status: presetStatus,
          });
          toast("Task added");
          close();
        },
      },
    ],
  });
}

export function openTaskEditor(task) {
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="editTitle">Title</label>
        <input class="input" id="editTitle" maxlength="120" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="editSubject">Subject</label>
          <select class="select" id="editSubject"></select>
        </div>
        <div class="field">
          <label for="editDue">Due date</label>
          <input class="input" id="editDue" type="date" />
        </div>
      </div>
      <div class="field">
        <label>Priority</label>
        <div class="segmented" id="editPrioritySeg">
          <button type="button" data-val="low">Low</button>
          <button type="button" data-val="med">Medium</button>
          <button type="button" data-val="high">High</button>
        </div>
      </div>
      <div class="field">
        <label>Status</label>
        <div class="segmented" id="editStatusSeg">
          <button type="button" data-val="todo">To do</button>
          <button type="button" data-val="doing">In progress</button>
          <button type="button" data-val="done">Done</button>
        </div>
      </div>
      <div class="field">
        <label for="editNotes">Notes</label>
        <textarea class="textarea" id="editNotes" rows="3"></textarea>
      </div>
    </div>
  `);
  body.querySelector("#editTitle").value = task.title;
  body.querySelector("#editSubject").innerHTML = subjectOptionsHTML(task.subjectId);
  body.querySelector("#editDue").value = task.due || "";
  body.querySelector("#editNotes").value = task.notes || "";

  let priority = task.priority;
  let status = task.status;
  const syncSeg = (id, val) => {
    body.querySelectorAll(`#${id} button`).forEach((b) => b.classList.toggle("active", b.getAttribute("data-val") === val));
  };
  syncSeg("editPrioritySeg", priority);
  syncSeg("editStatusSeg", status);
  body.querySelectorAll("#editPrioritySeg button").forEach((btn) => btn.addEventListener("click", () => { priority = btn.getAttribute("data-val"); syncSeg("editPrioritySeg", priority); }));
  body.querySelectorAll("#editStatusSeg button").forEach((btn) => btn.addEventListener("click", () => { status = btn.getAttribute("data-val"); syncSeg("editStatusSeg", status); }));

  openModal({
    title: "Edit task",
    bodyNode: body,
    actions: [
      { label: "Delete", className: "btn-danger", onClick: (close) => confirmDialog({
          title: "Delete task?",
          message: `"${task.title}" will be permanently removed.`,
          onConfirm: () => { store.removeTask(task.id); toast("Task deleted"); close(); },
        }) },
      {
        label: "Save changes",
        className: "btn-primary",
        onClick: (close) => {
          const title = body.querySelector("#editTitle").value.trim();
          if (!title) return;
          store.updateTask(task.id, {
            title,
            subjectId: body.querySelector("#editSubject").value || null,
            due: body.querySelector("#editDue").value || null,
            notes: body.querySelector("#editNotes").value.trim(),
            priority,
            status,
          });
          toast("Task updated");
          close();
        },
      },
    ],
  });
}
