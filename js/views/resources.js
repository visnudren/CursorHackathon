import { store } from "../store.js";
import { el, escapeHtml } from "../utils.js";
import { icons } from "../icons.js";
import { openModal, confirmDialog, toast, openMenu } from "../ui.js";
import { subjectOptionsHTML } from "./shared.js";

const filterState = { subjectId: "", query: "" };

export function renderResources(root) {
  const state = store.get();
  const view = el(`<div class="view"></div>`);

  const toolbar = el(`
    <div class="toolbar">
      <div class="toolbar-filters">
        <div class="search-input-wrap">
          ${icons.search}
          <input class="input" id="resSearch" placeholder="Search resources…" />
        </div>
        <select class="select" id="resSubjectFilter" style="width:auto;">
          <option value="">All subjects</option>
          ${state.subjects.map((s) => `<option value="${s.id}" ${filterState.subjectId === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <button class="btn btn-primary" id="addResourceBtn" type="button">${icons.plus}<span>Add resource</span></button>
    </div>
  `);
  view.appendChild(toolbar);
  toolbar.querySelector("#resSearch").value = filterState.query;

  const grid = el(`<div class="resource-grid"></div>`);
  view.appendChild(grid);
  root.appendChild(view);

  function apply() {
    const q = filterState.query.trim().toLowerCase();
    const items = state.resources.filter((r) => {
      if (filterState.subjectId && r.subjectId !== filterState.subjectId) return false;
      if (q) {
        const hay = `${r.title} ${r.note} ${(r.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    grid.innerHTML = "";
    if (items.length === 0) {
      grid.appendChild(el(`
        <div class="card empty-state" style="padding:44px 20px;grid-column:1/-1;">
          <div class="empty-illustration" style="display:inline-flex;color:var(--ink-faint);">${icons.resources}</div>
          <h3>${state.resources.length === 0 ? "No resources yet" : "Nothing matches"}</h3>
          <p>${state.resources.length === 0 ? "Save useful links, notes and past papers your squad can reuse." : "Try a different search or subject filter."}</p>
        </div>
      `));
    } else {
      items.forEach((r) => grid.appendChild(resourceCard(r)));
    }
  }

  toolbar.querySelector("#resSearch").addEventListener("input", (e) => { filterState.query = e.target.value; apply(); });
  toolbar.querySelector("#resSubjectFilter").addEventListener("change", (e) => { filterState.subjectId = e.target.value; apply(); });
  toolbar.querySelector("#addResourceBtn").addEventListener("click", () => openResourceEditor());

  apply();
}

function resourceCard(r) {
  const subject = store.getSubject(r.subjectId);
  const color = subject ? subject.color : "sub-1";
  const card = el(`
    <div class="card resource-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;">
        <div class="resource-icon" style="background:color-mix(in srgb, var(--${color}) 22%, var(--surface));color:var(--${color});">${icons.link}</div>
        <button class="icon-btn" style="width:28px;height:28px;" data-action="menu">${icons.dots}</button>
      </div>
      <div class="resource-title"></div>
      ${r.note ? `<div class="resource-note"></div>` : ""}
      <div class="resource-tags"></div>
      ${r.url ? `<a class="resource-link" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">Open link ${icons.externalLink}</a>` : ""}
    </div>
  `);
  card.querySelector(".resource-title").textContent = r.title;
  if (r.note) card.querySelector(".resource-note").textContent = r.note;
  const tagsWrap = card.querySelector(".resource-tags");
  if (subject) tagsWrap.appendChild(el(`<span class="chip"><span class="chip-dot" style="background:var(--${color})"></span>${escapeHtml(subject.name)}</span>`));
  (r.tags || []).forEach((tag) => tagsWrap.appendChild(el(`<span class="chip">${escapeHtml(tag)}</span>`)));

  card.querySelector('[data-action="menu"]').addEventListener("click", (e) => {
    openMenu(e.currentTarget, [
      { label: "Edit", icon: icons.edit, onClick: () => openResourceEditor(r) },
      { label: "Delete", icon: icons.trash, danger: true, onClick: () => confirmDialog({
          title: "Delete resource?",
          message: `"${r.title}" will be removed.`,
          onConfirm: () => { store.removeResource(r.id); toast("Resource deleted"); },
        }) },
    ]);
  });

  return card;
}

export function openResourceEditor(existing = null) {
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="resTitle">Title</label>
        <input class="input" id="resTitle" placeholder="e.g. Week 6 lecture notes" maxlength="80" />
      </div>
      <div class="field">
        <label for="resUrl">Link <span style="text-transform:none;font-weight:400;">(optional)</span></label>
        <input class="input" id="resUrl" placeholder="https://…" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="resSubject">Subject</label>
          <select class="select" id="resSubject">${subjectOptionsHTML(existing ? existing.subjectId : null)}</select>
        </div>
        <div class="field">
          <label for="resTags">Tags <span style="text-transform:none;font-weight:400;">(comma separated)</span></label>
          <input class="input" id="resTags" placeholder="exam, revision" />
        </div>
      </div>
      <div class="field">
        <label for="resNote">Note</label>
        <textarea class="textarea" id="resNote" rows="2" placeholder="Why it's useful…"></textarea>
      </div>
    </div>
  `);
  if (existing) {
    body.querySelector("#resTitle").value = existing.title;
    body.querySelector("#resUrl").value = existing.url || "";
    body.querySelector("#resTags").value = (existing.tags || []).join(", ");
    body.querySelector("#resNote").value = existing.note || "";
  }

  const actions = [
    { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
    {
      label: existing ? "Save changes" : "Add resource",
      className: "btn-primary",
      onClick: (close) => {
        const title = body.querySelector("#resTitle").value.trim();
        if (!title) {
          body.querySelector("#resTitle").focus();
          return;
        }
        let url = body.querySelector("#resUrl").value.trim();
        if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
        const payload = {
          title,
          url,
          subjectId: body.querySelector("#resSubject").value || null,
          tags: body.querySelector("#resTags").value.split(",").map((t) => t.trim()).filter(Boolean),
          note: body.querySelector("#resNote").value.trim(),
        };
        if (existing) store.updateResource(existing.id, payload);
        else store.addResource(payload);
        toast(existing ? "Resource updated" : "Resource added");
        close();
      },
    },
  ];
  if (existing) {
    actions.unshift({
      label: "Delete",
      className: "btn-danger",
      onClick: (close) => confirmDialog({
        title: "Delete resource?",
        message: `"${existing.title}" will be removed.`,
        onConfirm: () => { store.removeResource(existing.id); toast("Resource deleted"); close(); },
      }),
    });
  }

  openModal({ title: existing ? "Edit resource" : "Add a resource", bodyNode: body, actions });
}
