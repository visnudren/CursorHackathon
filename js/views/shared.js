import { store } from "../store.js";
import { escapeHtml } from "../utils.js";

export function subjectOptionsHTML(selectedId, includeNone = true) {
  const state = store.get();
  let html = includeNone ? `<option value="">No subject</option>` : "";
  html += state.subjects
    .map((s) => `<option value="${s.id}" ${s.id === selectedId ? "selected" : ""}>${escapeHtml(s.name)}</option>`)
    .join("");
  return html;
}

export const PRIORITY_META = {
  high: { label: "High priority", class: "priority-high" },
  med: { label: "Medium priority", class: "priority-med" },
  low: { label: "Low priority", class: "priority-low" },
};

export function priorityChipHTML(priority) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.med;
  return `<span class="chip ${meta.class}">${meta.label}</span>`;
}

export function subjectChipHTML(subjectId) {
  const subject = store.getSubject(subjectId);
  if (!subject) return `<span class="chip"><span class="chip-dot" style="background:var(--ink-faint)"></span>No subject</span>`;
  return `<span class="chip"><span class="chip-dot" style="background:var(--${subject.color})"></span>${escapeHtml(subject.name)}</span>`;
}
