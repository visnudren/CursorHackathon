import { store } from "../store.js";
import { el, formatTime12, minutesFromMidnight, ourDayToday } from "../utils.js";
import { icons } from "../icons.js";
import { openModal, confirmDialog, toast, openMenu } from "../ui.js";
import { subjectOptionsHTML } from "./shared.js";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOUR_HEIGHT = 58;

export function renderTimetable(root) {
  const view = el(`<div class="view"></div>`);
  const state = store.get();

  view.appendChild(el(`
    <div class="toolbar">
      <div class="toolbar-filters">
        <p style="color:var(--ink-soft);font-size:13.5px;">Your weekly classes, at a glance.</p>
      </div>
      <button class="btn btn-primary" id="addClassBtn" type="button">${icons.plus}<span>Add class</span></button>
    </div>
  `));

  if (state.classes.length === 0) {
    const empty = el(`
      <div class="card empty-state" style="padding:56px 24px;">
        <div class="empty-illustration" style="display:inline-flex;color:var(--ink-faint);">${icons.timetable}</div>
        <h3>No classes yet</h3>
        <p>Add your lectures, seminars and labs to see your week laid out.</p>
      </div>
    `);
    const btn = el(`<button class="btn btn-primary" type="button">${icons.plus}<span>Add your first class</span></button>`);
    btn.addEventListener("click", () => openClassEditor());
    empty.appendChild(btn);
    view.appendChild(empty);
  } else {
    view.appendChild(buildGrid(state));
  }

  root.appendChild(view);
  view.querySelector("#addClassBtn").addEventListener("click", () => openClassEditor());
}

function buildGrid(state) {
  const classes = state.classes;
  let minHour = 8;
  let maxHour = 18;
  classes.forEach((c) => {
    minHour = Math.min(minHour, Math.floor(minutesFromMidnight(c.start) / 60));
    maxHour = Math.max(maxHour, Math.ceil(minutesFromMidnight(c.end) / 60));
  });
  const totalHours = maxHour - minHour;
  const totalHeight = totalHours * HOUR_HEIGHT;
  const today = ourDayToday();

  const wrap = el(`<div class="timetable-wrap"></div>`);
  const table = el(`<div class="timetable" style="--hour-h:${HOUR_HEIGHT}px;"></div>`);

  const headerRow = el(`<div class="tt-header-row"><div class="tt-corner"></div></div>`);
  DAY_LABELS.forEach((label, i) => {
    headerRow.appendChild(el(`<div class="tt-day-head ${i === today ? "is-today" : ""}">${label}</div>`));
  });
  table.appendChild(headerRow);

  const bodyRow = el(`<div class="tt-body"></div>`);
  const timesCol = el(`<div class="tt-times" style="height:${totalHeight}px;"></div>`);
  for (let h = minHour; h <= maxHour; h++) {
    const top = (h - minHour) * HOUR_HEIGHT;
    const label = h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`;
    timesCol.appendChild(el(`<div class="tt-time-label" style="top:${top}px;">${label}</div>`));
  }
  bodyRow.appendChild(timesCol);

  for (let day = 0; day < 7; day++) {
    const col = el(`<div class="tt-daycol ${day === today ? "is-today-col" : ""}" style="height:${totalHeight}px;" data-day="${day}"></div>`);
    const dayClasses = classes.filter((c) => c.day === day);
    dayClasses.forEach((c) => {
      const subject = store.getSubject(c.subjectId);
      const color = subject ? subject.color : "sub-1";
      const startMin = minutesFromMidnight(c.start) - minHour * 60;
      const endMin = minutesFromMidnight(c.end) - minHour * 60;
      const top = (startMin / 60) * HOUR_HEIGHT;
      const height = Math.max(28, ((endMin - startMin) / 60) * HOUR_HEIGHT);
      const block = el(`
        <div class="tt-block" style="top:${top}px;height:${height}px;background:color-mix(in srgb, var(--${color}) 20%, var(--surface));border-left-color:var(--${color});">
          <div class="tt-block-title"></div>
          <div class="tt-block-time">${formatTime12(c.start)}–${formatTime12(c.end)}</div>
          ${c.location ? `<div class="tt-block-loc"></div>` : ""}
        </div>
      `);
      block.querySelector(".tt-block-title").textContent = subject ? subject.name : "Class";
      if (c.location) block.querySelector(".tt-block-loc").textContent = c.location;
      block.addEventListener("click", (e) => {
        openMenu(e.currentTarget, [
          { label: "Edit", icon: icons.edit, onClick: () => openClassEditor(c) },
          { label: "Delete", icon: icons.trash, danger: true, onClick: () => confirmDialog({
              title: "Remove class?",
              message: `This will remove ${subject ? subject.name : "this class"} from your timetable.`,
              onConfirm: () => { store.removeClass(c.id); toast("Class removed"); },
            }) },
        ]);
      });
      col.appendChild(block);
    });
    bodyRow.appendChild(col);
  }
  table.appendChild(bodyRow);
  wrap.appendChild(table);
  return wrap;
}

export function openClassEditor(existing = null) {
  const state = store.get();
  if (state.subjects.length === 0) {
    toast("Add a subject first, in Settings → Subjects");
    return;
  }
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="clsSubject">Subject</label>
        <select class="select" id="clsSubject">${subjectOptionsHTML(existing ? existing.subjectId : state.subjects[0].id, false)}</select>
      </div>
      <div class="field">
        <label for="clsDay">Day</label>
        <select class="select" id="clsDay">
          ${DAY_LABELS.map((d, i) => `<option value="${i}">${d}</option>`).join("")}
        </select>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="clsStart">Start time</label>
          <input class="input" id="clsStart" type="time" />
        </div>
        <div class="field">
          <label for="clsEnd">End time</label>
          <input class="input" id="clsEnd" type="time" />
        </div>
      </div>
      <div class="field">
        <label for="clsLocation">Location <span style="text-transform:none;font-weight:400;">(optional)</span></label>
        <input class="input" id="clsLocation" placeholder="e.g. Building 4, Room 201" maxlength="60" />
      </div>
    </div>
  `);
  body.querySelector("#clsDay").value = existing ? existing.day : ourDayToday();
  body.querySelector("#clsStart").value = existing ? existing.start : "09:00";
  body.querySelector("#clsEnd").value = existing ? existing.end : "10:00";
  body.querySelector("#clsLocation").value = existing ? existing.location || "" : "";

  const actions = [
    { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
    {
      label: existing ? "Save changes" : "Add to timetable",
      className: "btn-primary",
      onClick: (close) => {
        const start = body.querySelector("#clsStart").value;
        const end = body.querySelector("#clsEnd").value;
        if (!start || !end || end <= start) {
          toast("End time must be after start time");
          return;
        }
        const payload = {
          subjectId: body.querySelector("#clsSubject").value,
          day: Number(body.querySelector("#clsDay").value),
          start,
          end,
          location: body.querySelector("#clsLocation").value.trim(),
        };
        if (existing) store.updateClass(existing.id, payload);
        else store.addClass(payload);
        toast(existing ? "Class updated" : "Class added");
        close();
      },
    },
  ];
  if (existing) {
    actions.unshift({
      label: "Delete",
      className: "btn-danger",
      onClick: (close) => confirmDialog({
        title: "Remove class?",
        message: "This will remove it from your timetable.",
        onConfirm: () => { store.removeClass(existing.id); toast("Class removed"); close(); },
      }),
    });
  }

  openModal({ title: existing ? "Edit class" : "Add a class", bodyNode: body, actions });
}
