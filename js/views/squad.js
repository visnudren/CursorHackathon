import { store } from "../store.js";
import { el, escapeHtml, formatFriendlyDate, initials, isOverdue } from "../utils.js";
import { icons } from "../icons.js";
import { openModal, confirmDialog, toast, openMenu } from "../ui.js";

export function renderSquad(root) {
  const state = store.get();
  const view = el(`<div class="view"></div>`);

  const membersCard = el(`<div class="card panel"></div>`);
  membersCard.appendChild(el(`
    <div class="section-heading">
      <h2>Your squad</h2>
      <p style="color:var(--ink-soft);font-size:13px;">${state.squad.members.length} friend${state.squad.members.length === 1 ? "" : "s"}</p>
    </div>
  `));
  const membersRow = el(`<div class="squad-members"></div>`);
  state.squad.members.forEach((m) => {
    const pill = el(`
      <span class="member-pill">
        <span class="avatar avatar-sm">${initials(m.name)}</span>
        <span></span>
        <button aria-label="Remove ${escapeHtml(m.name)}">${icons.close}</button>
      </span>
    `);
    pill.querySelector("span:nth-child(2)").textContent = m.name;
    pill.querySelector("button").addEventListener("click", () => {
      confirmDialog({
        title: "Remove from squad?",
        message: `${m.name} will be unassigned from any shared tasks.`,
        onConfirm: () => { store.removeSquadMember(m.id); toast("Removed from squad"); },
      });
    });
    membersRow.appendChild(pill);
  });
  const addPill = el(`<button class="add-member-pill" type="button">${icons.plus}<span>Add friend</span></button>`);
  addPill.addEventListener("click", () => openAddMember());
  membersRow.appendChild(addPill);
  membersCard.appendChild(membersRow);
  view.appendChild(membersCard);

  const tasksSection = el(`<div style="margin-top:24px;"></div>`);
  tasksSection.appendChild(el(`
    <div class="toolbar" style="margin-bottom:16px;">
      <div>
        <h2 style="font-size:19px;">Shared tasks</h2>
        <p style="color:var(--ink-soft);font-size:13px;margin-top:2px;">Group projects and things you're splitting between you.</p>
      </div>
      <button class="btn btn-primary" id="addSquadTaskBtn" type="button">${icons.plus}<span>New shared task</span></button>
    </div>
  `));

  if (state.squad.tasks.length === 0) {
    tasksSection.appendChild(el(`
      <div class="card empty-state" style="padding:44px 20px;">
        <div class="empty-illustration" style="display:inline-flex;color:var(--ink-faint);">${icons.squad}</div>
        <h3>No shared tasks yet</h3>
        <p>Add a group project step or a chore and assign it to someone in your squad.</p>
      </div>
    `));
  } else {
    const list = el(`<div></div>`);
    const sorted = [...state.squad.tasks].sort((a, b) => Number(a.done) - Number(b.done) || (a.due || "9999").localeCompare(b.due || "9999"));
    sorted.forEach((t) => list.appendChild(squadTaskRow(t, state)));
    tasksSection.appendChild(list);
  }
  view.appendChild(tasksSection);
  root.appendChild(view);

  view.querySelector("#addSquadTaskBtn").addEventListener("click", () => openSquadTaskEditor());
}

function squadTaskRow(t, state) {
  const member = state.squad.members.find((m) => m.id === t.assignee);
  const overdue = t.due && !t.done && isOverdue(t.due);
  const row = el(`
    <div class="squad-task-row">
      <span class="check ${t.done ? "checked" : ""}" data-action="toggle">${icons.check}</span>
      <span class="squad-task-title ${t.done ? "done" : ""}"></span>
      ${t.due ? `<span class="chip task-card-due ${overdue ? "overdue" : ""}">${icons.clock}${formatFriendlyDate(t.due)}</span>` : ""}
      <span class="squad-task-assignee">
        <span class="avatar avatar-sm">${member ? initials(member.name) : "?"}</span>
        <span></span>
      </span>
      <button class="icon-btn" style="width:30px;height:30px;" data-action="menu">${icons.dots}</button>
    </div>
  `);
  row.querySelector(".squad-task-title").textContent = t.title;
  row.querySelector(".squad-task-assignee span:last-child").textContent = member ? member.name : "Unassigned";

  row.querySelector('[data-action="toggle"]').addEventListener("click", () => {
    store.updateSquadTask(t.id, { done: !t.done });
  });
  row.querySelector('[data-action="menu"]').addEventListener("click", (e) => {
    openMenu(e.currentTarget, [
      { label: "Edit", icon: icons.edit, onClick: () => openSquadTaskEditor(t) },
      { label: "Delete", icon: icons.trash, danger: true, onClick: () => confirmDialog({
          title: "Delete shared task?",
          message: `"${t.title}" will be removed for the whole squad.`,
          onConfirm: () => { store.removeSquadTask(t.id); toast("Task deleted"); },
        }) },
    ]);
  });
  return row;
}

function openAddMember() {
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="memberName">Friend's name</label>
        <input class="input" id="memberName" placeholder="e.g. Jordan" maxlength="30" />
      </div>
    </div>
  `);
  const { close } = openModal({
    title: "Add to squad",
    subtitle: "They'll show up as an assignee for shared tasks.",
    bodyNode: body,
    actions: [
      { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
      {
        label: "Add friend",
        className: "btn-primary",
        onClick: () => {
          const name = body.querySelector("#memberName").value.trim();
          if (!name) return;
          store.addSquadMember(name);
          toast(`${name} added to squad`);
          close();
        },
      },
    ],
  });
}

function memberOptionsHTML(selectedId) {
  const members = store.get().squad.members;
  return `<option value="">Unassigned</option>` + members.map((m) => `<option value="${m.id}" ${m.id === selectedId ? "selected" : ""}>${escapeHtml(m.name)}</option>`).join("");
}

export function openSquadTaskEditor(existing = null) {
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="stTitle">Task</label>
        <input class="input" id="stTitle" placeholder="e.g. Draft the slides" maxlength="120" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="stAssignee">Assign to</label>
          <select class="select" id="stAssignee">${memberOptionsHTML(existing ? existing.assignee : null)}</select>
        </div>
        <div class="field">
          <label for="stDue">Due date</label>
          <input class="input" id="stDue" type="date" />
        </div>
      </div>
    </div>
  `);
  body.querySelector("#stTitle").value = existing ? existing.title : "";
  body.querySelector("#stDue").value = existing ? existing.due || "" : "";

  const actions = [
    { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
    {
      label: existing ? "Save changes" : "Add shared task",
      className: "btn-primary",
      onClick: (close) => {
        const title = body.querySelector("#stTitle").value.trim();
        if (!title) return;
        const payload = {
          title,
          assignee: body.querySelector("#stAssignee").value || null,
          due: body.querySelector("#stDue").value || null,
        };
        if (existing) store.updateSquadTask(existing.id, payload);
        else store.addSquadTask(payload);
        toast(existing ? "Task updated" : "Shared task added");
        close();
      },
    },
  ];
  if (existing) {
    actions.unshift({
      label: "Delete",
      className: "btn-danger",
      onClick: (close) => confirmDialog({
        title: "Delete shared task?",
        message: `"${existing.title}" will be removed.`,
        onConfirm: () => { store.removeSquadTask(existing.id); toast("Task deleted"); close(); },
      }),
    });
  }

  openModal({ title: existing ? "Edit shared task" : "New shared task", bodyNode: body, actions });
}
