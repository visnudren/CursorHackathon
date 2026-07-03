import { store, SUBJECT_COLORS } from "../store.js";
import { el, escapeHtml } from "../utils.js";
import { icons } from "../icons.js";
import { confirmDialog, toast, openModal } from "../ui.js";

const ACCENTS = [
  { id: "coral", name: "Coral" },
  { id: "ocean", name: "Ocean" },
  { id: "plum", name: "Plum" },
  { id: "sunflower", name: "Sunflower" },
  { id: "sage", name: "Sage" },
];

export function renderSettings(root) {
  const state = store.get();
  const view = el(`<div class="view"></div>`);
  const grid = el(`<div class="settings-grid"></div>`);

  // ---- Profile ----
  const profileCard = el(`<div class="card panel"></div>`);
  profileCard.innerHTML = `<div class="settings-section-title">Profile</div>`;
  const profileFields = el(`
    <div class="field-row">
      <div class="field">
        <label for="setName">First name</label>
        <input class="input" id="setName" maxlength="40" />
      </div>
      <div class="field">
        <label for="setUni">University / course</label>
        <input class="input" id="setUni" maxlength="60" />
      </div>
    </div>
  `);
  profileFields.querySelector("#setName").value = state.profile.name;
  profileFields.querySelector("#setUni").value = state.profile.university;
  const saveProfile = () => {
    store.updateProfile({
      name: profileFields.querySelector("#setName").value.trim() || "there",
      university: profileFields.querySelector("#setUni").value.trim(),
    });
  };
  profileFields.querySelectorAll("input").forEach((i) => {
    i.addEventListener("blur", saveProfile);
    i.addEventListener("keydown", (e) => { if (e.key === "Enter") i.blur(); });
  });
  profileCard.appendChild(profileFields);
  grid.appendChild(profileCard);

  // ---- Appearance ----
  const appearanceCard = el(`<div class="card panel"></div>`);
  appearanceCard.innerHTML = `<div class="settings-section-title">Appearance</div>`;
  const themeSeg = el(`
    <div class="segmented" style="margin-bottom:18px;">
      <button type="button" data-theme="light">Light</button>
      <button type="button" data-theme="dark">Dark</button>
    </div>
  `);
  themeSeg.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-theme") === state.profile.theme);
    b.addEventListener("click", () => {
      store.updateProfile({ theme: b.getAttribute("data-theme") });
      themeSeg.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
    });
  });
  appearanceCard.appendChild(themeSeg);

  const swatchRow = el(`<div class="swatch-row"></div>`);
  ACCENTS.forEach((a) => {
    const sw = el(`<button class="swatch ${state.profile.accent === a.id ? "selected" : ""}" type="button" title="${a.name}" data-accent="${a.id}">${icons.check}</button>`);
    sw.addEventListener("click", () => {
      store.updateProfile({ accent: a.id });
      swatchRow.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("selected", s === sw));
    });
    swatchRow.appendChild(sw);
  });
  appearanceCard.appendChild(swatchRow);
  requestAnimationFrame(() => {
    swatchRow.querySelectorAll(".swatch").forEach((sw) => {
      const id = sw.getAttribute("data-accent");
      const probe = document.createElement("div");
      probe.setAttribute("data-accent", id);
      probe.style.display = "none";
      document.body.appendChild(probe);
      sw.style.background = getComputedStyle(probe).getPropertyValue("--accent");
      probe.remove();
    });
  });
  grid.appendChild(appearanceCard);

  // ---- Subjects ----
  const subjectsCard = el(`<div class="card panel"></div>`);
  subjectsCard.appendChild(el(`
    <div class="section-heading" style="margin-bottom:8px;">
      <div class="settings-section-title" style="margin-bottom:0;">Subjects & modules</div>
      <button class="link-action" type="button" id="addSubjectBtn">+ Add subject</button>
    </div>
  `));
  const subjectList = el(`<div></div>`);
  if (state.subjects.length === 0) {
    subjectList.appendChild(el(`<p style="color:var(--ink-soft);font-size:13.5px;padding:8px 0;">No subjects yet — add one to start colour-coding your tasks and timetable.</p>`));
  } else {
    state.subjects.forEach((s) => {
      const row = el(`
        <div class="subject-row">
          <span class="chip-dot" style="background:var(--${s.color});width:12px;height:12px;"></span>
          <input class="input" value="${escapeHtml(s.name)}" />
          <button class="icon-btn danger" style="width:32px;height:32px;">${icons.trash}</button>
        </div>
      `);
      const input = row.querySelector("input");
      const commit = () => {
        const v = input.value.trim();
        if (v && v !== s.name) store.updateSubject(s.id, { name: v });
      };
      input.addEventListener("blur", commit);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
      row.querySelector("button").addEventListener("click", () => {
        confirmDialog({
          title: `Remove ${s.name}?`,
          message: "Tasks, classes and resources using this subject will keep their content but lose the tag.",
          onConfirm: () => { store.removeSubject(s.id); toast("Subject removed"); },
        });
      });
      subjectList.appendChild(row);
    });
  }
  subjectsCard.appendChild(subjectList);
  grid.appendChild(subjectsCard);

  subjectsCard.querySelector("#addSubjectBtn").addEventListener("click", () => openAddSubject());

  // ---- Data ----
  const dataCard = el(`<div class="card panel"></div>`);
  dataCard.innerHTML = `<div class="settings-section-title">Your data</div><p style="color:var(--ink-soft);font-size:13.5px;margin-bottom:14px;">Everything lives only in this browser. Export a backup, or move it to another device.</p>`;
  const dataActions = el(`
    <div class="data-actions">
      <button class="btn btn-outline" id="exportBtn" type="button">${icons.download}<span>Export backup</span></button>
      <button class="btn btn-outline" id="importBtn" type="button">${icons.upload}<span>Import backup</span></button>
      <input type="file" id="importFile" accept="application/json" hidden />
    </div>
  `);
  dataCard.appendChild(dataActions);

  const dangerZone = el(`
    <div class="danger-zone" style="margin-top:20px;">
      <strong style="font-size:13.5px;">Reset everything</strong>
      <p style="color:var(--ink-soft);font-size:12.5px;margin:6px 0 12px;">Deletes all tasks, classes, sessions, squad data and resources. Cannot be undone.</p>
      <button class="btn btn-danger btn-sm" id="resetBtn" type="button">Reset all data</button>
    </div>
  `);
  dataCard.appendChild(dangerZone);
  grid.appendChild(dataCard);

  view.appendChild(grid);
  root.appendChild(view);

  dataActions.querySelector("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([store.exportJSON()], { type: "application/json" });
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = urlObj;
    a.download = `quad-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(urlObj);
    toast("Backup downloaded");
  });
  dataActions.querySelector("#importBtn").addEventListener("click", () => dataActions.querySelector("#importFile").click());
  dataActions.querySelector("#importFile").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJSON(reader.result);
        toast("Backup imported");
      } catch (err) {
        toast("That file couldn't be read");
      }
    };
    reader.readAsText(file);
  });
  dangerZone.querySelector("#resetBtn").addEventListener("click", () => {
    confirmDialog({
      title: "Reset all data?",
      message: "This wipes everything and starts over from onboarding. This can't be undone.",
      confirmLabel: "Reset everything",
      onConfirm: () => {
        store.resetAll();
        toast("All data cleared");
        location.reload();
      },
    });
  });
}

function openAddSubject() {
  const usedCount = store.get().subjects.length;
  const defaultColor = SUBJECT_COLORS[usedCount % SUBJECT_COLORS.length];
  const body = el(`
    <div class="modal-body">
      <div class="field">
        <label for="newSubjectName">Subject name</label>
        <input class="input" id="newSubjectName" placeholder="e.g. Microeconomics" maxlength="40" />
      </div>
      <div class="field">
        <label>Colour</label>
        <div class="swatch-row" id="colorRow"></div>
      </div>
    </div>
  `);
  let chosen = defaultColor;
  const row = body.querySelector("#colorRow");
  SUBJECT_COLORS.forEach((c) => {
    const sw = el(`<button class="swatch ${c === chosen ? "selected" : ""}" type="button" style="background:var(--${c})">${icons.check}</button>`);
    sw.addEventListener("click", () => {
      chosen = c;
      row.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("selected", s === sw));
    });
    row.appendChild(sw);
  });

  openModal({
    title: "Add a subject",
    bodyNode: body,
    actions: [
      { label: "Cancel", className: "btn-ghost", onClick: (c) => c() },
      {
        label: "Add subject",
        className: "btn-primary",
        onClick: (close) => {
          const name = body.querySelector("#newSubjectName").value.trim();
          if (!name) return;
          store.addSubject(name, chosen);
          toast("Subject added");
          close();
        },
      },
    ],
  });
}
