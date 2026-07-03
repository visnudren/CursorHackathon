import { store } from "./store.js";
import { el, initials } from "./utils.js";
import { icons } from "./icons.js";

const ACCENTS = [
  { id: "coral", name: "Coral" },
  { id: "ocean", name: "Ocean" },
  { id: "plum", name: "Plum" },
  { id: "sunflower", name: "Sunflower" },
  { id: "sage", name: "Sage" },
];

export function runOnboarding(onDone) {
  const root = document.getElementById("onboarding");
  root.hidden = false;

  const draft = {
    name: "",
    university: "",
    accent: "coral",
    theme: "light",
    subjects: [],
    members: [],
  };

  let step = 0;
  const steps = [renderWelcome, renderVibe, renderSubjects, renderSquad];

  function apply() {
    document.documentElement.setAttribute("data-accent", draft.accent);
    document.documentElement.setAttribute("data-theme", draft.theme);
  }

  function paint() {
    root.innerHTML = "";
    const blob = el(`<div class="ob-bg-blob"></div>`);
    const shell = el(`<div class="ob-shell"></div>`);

    shell.appendChild(el(`
      <div class="ob-brand">
        <svg width="22" height="22" viewBox="0 0 32 32"><rect x="2" y="2" width="12" height="12" rx="4" fill="currentColor" opacity="0.9"/><rect x="18" y="2" width="12" height="12" rx="4" fill="currentColor" opacity="0.55"/><rect x="2" y="18" width="12" height="12" rx="4" fill="currentColor" opacity="0.55"/><rect x="18" y="18" width="12" height="12" rx="4" fill="currentColor" opacity="0.9"/></svg>
        <span>Quad</span>
      </div>
    `));

    const progress = el(`<div class="ob-progress"></div>`);
    steps.forEach((_, i) => {
      progress.appendChild(el(`<div class="ob-progress-seg ${i < step ? "done" : i === step ? "active" : ""}"></div>`));
    });
    shell.appendChild(progress);

    const stepNode = steps[step]();
    shell.appendChild(stepNode);

    root.appendChild(blob);
    root.appendChild(shell);
    apply();
  }

  function footer({ nextLabel = "Continue", onNext, showSkip = true, showBack = step > 0 } = {}) {
    const wrap = el(`<div class="ob-footer"></div>`);
    if (showSkip && step < steps.length - 1) {
      const skip = el(`<button class="ob-skip" type="button">Skip for now</button>`);
      skip.addEventListener("click", finish);
      wrap.appendChild(skip);
    } else {
      wrap.appendChild(el(`<span></span>`));
    }
    const right = el(`<div class="ob-footer-right"></div>`);
    if (showBack) {
      const back = el(`<button class="btn btn-ghost" type="button">Back</button>`);
      back.addEventListener("click", () => { step -= 1; paint(); });
      right.appendChild(back);
    }
    const next = el(`<button class="btn btn-primary" type="button"></button>`);
    next.innerHTML = `<span>${nextLabel}</span>${icons.chevronRight}`;
    next.addEventListener("click", () => {
      if (onNext && onNext() === false) return;
      if (step === steps.length - 1) finish();
      else { step += 1; paint(); }
    });
    right.appendChild(next);
    wrap.appendChild(right);
    return wrap;
  }

  function renderWelcome() {
    const wrap = el(`<div class="ob-step"></div>`);
    wrap.innerHTML = `
      <div class="ob-eyebrow">Welcome to Quad</div>
      <h1>Let's set you up to actually survive this semester.</h1>
      <p class="ob-desc">Two quick questions, then we'll get out of your way.</p>
    `;
    const fields = el(`<div class="ob-fields"></div>`);
    fields.innerHTML = `
      <div class="field">
        <label for="obName">Your first name</label>
        <input id="obName" class="input" placeholder="e.g. Amara" maxlength="40" />
      </div>
      <div class="field">
        <label for="obUni">University or course <span style="text-transform:none;font-weight:400;">(optional)</span></label>
        <input id="obUni" class="input" placeholder="e.g. UCL — Computer Science" maxlength="60" />
      </div>
    `;
    wrap.appendChild(fields);
    const nameInput = fields.querySelector("#obName");
    const uniInput = fields.querySelector("#obUni");
    nameInput.value = draft.name;
    uniInput.value = draft.university;
    nameInput.addEventListener("input", (e) => (draft.name = e.target.value));
    uniInput.addEventListener("input", (e) => (draft.university = e.target.value));

    wrap.appendChild(footer({
      showSkip: false,
      onNext: () => {
        draft.name = draft.name.trim();
        if (!draft.name) {
          nameInput.focus();
          nameInput.style.borderColor = "var(--danger)";
          return false;
        }
      },
    }));
    setTimeout(() => nameInput.focus(), 50);
    return wrap;
  }

  function renderVibe() {
    const wrap = el(`<div class="ob-step"></div>`);
    wrap.innerHTML = `
      <div class="ob-eyebrow">Make it yours</div>
      <h1>Pick your colour and mode.</h1>
      <p class="ob-desc">You can always change this later in Settings.</p>
    `;

    const swatchRow = el(`<div class="swatch-row" style="margin-bottom:32px;"></div>`);
    ACCENTS.forEach((a) => {
      const sw = el(`<button class="swatch" type="button" title="${a.name}" aria-label="${a.name}"></button>`);
      sw.style.background = `var(--accent)`;
      sw.setAttribute("data-accent-swatch", a.id);
      sw.innerHTML = icons.check;
      sw.addEventListener("click", () => {
        draft.accent = a.id;
        apply();
        swatchRow.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
        sw.classList.add("selected");
      });
      swatchRow.appendChild(sw);
    });
    wrap.appendChild(swatchRow);

    // color the swatches with their own accent regardless of current selection
    requestAnimationFrame(() => {
      swatchRow.querySelectorAll(".swatch").forEach((sw) => {
        const id = sw.getAttribute("data-accent-swatch");
        const probe = document.createElement("div");
        probe.setAttribute("data-accent", id);
        probe.style.display = "none";
        document.body.appendChild(probe);
        sw.style.background = getComputedStyle(probe).getPropertyValue("--accent") || "";
        probe.remove();
        if (id === draft.accent) sw.classList.add("selected");
      });
    });

    const themeCards = el(`<div class="ob-theme-cards"></div>`);
    [{ id: "light", label: "Light" }, { id: "dark", label: "Dark" }].forEach((t) => {
      const card = el(`
        <button class="ob-theme-card ${draft.theme === t.id ? "selected" : ""}" type="button">
          <div class="ob-theme-preview ${t.id}"></div>
          <strong>${t.label}</strong>
        </button>
      `);
      card.addEventListener("click", () => {
        draft.theme = t.id;
        apply();
        themeCards.querySelectorAll(".ob-theme-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
      });
      themeCards.appendChild(card);
    });
    wrap.appendChild(themeCards);

    wrap.appendChild(footer({}));
    return wrap;
  }

  function renderSubjects() {
    const wrap = el(`<div class="ob-step"></div>`);
    wrap.innerHTML = `
      <div class="ob-eyebrow">Your modules</div>
      <h1>What are you studying this term?</h1>
      <p class="ob-desc">Add your subjects or modules — we'll use these to colour-code your tasks and timetable.</p>
    `;

    const list = el(`<div class="ob-list"></div>`);
    function renderList() {
      list.innerHTML = "";
      draft.subjects.forEach((name, i) => {
        const row = el(`<div class="ob-list-item"></div>`);
        const dot = el(`<span class="chip-dot" style="background:var(--${["sub-1","sub-2","sub-3","sub-4","sub-5","sub-6","sub-7","sub-8"][i % 8]})"></span>`);
        row.appendChild(dot);
        const span = el(`<span style="flex:1;font-weight:600;font-size:14px;"></span>`);
        span.textContent = name;
        row.appendChild(span);
        const del = el(`<button class="icon-btn" style="width:30px;height:30px;">${icons.close}</button>`);
        del.addEventListener("click", () => { draft.subjects.splice(i, 1); renderList(); });
        row.appendChild(del);
        list.appendChild(row);
      });
    }
    renderList();
    wrap.appendChild(list);

    const addRow = el(`
      <div class="ob-add-row" style="margin-top:12px;">
        <input class="input" placeholder="e.g. Organic Chemistry" maxlength="40" />
        <button class="btn btn-outline" type="button">Add</button>
      </div>
    `);
    const input = addRow.querySelector("input");
    const addBtn = addRow.querySelector("button");
    const commit = () => {
      const v = input.value.trim();
      if (!v) return;
      draft.subjects.push(v);
      input.value = "";
      renderList();
      input.focus();
    };
    addBtn.addEventListener("click", commit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } });
    wrap.appendChild(addRow);

    wrap.appendChild(footer({}));
    return wrap;
  }

  function renderSquad() {
    const wrap = el(`<div class="ob-step"></div>`);
    wrap.innerHTML = `
      <div class="ob-eyebrow">Better with friends</div>
      <h1>Who's in your squad?</h1>
      <p class="ob-desc">Add friends you coordinate uni life with — group projects, shared deadlines, study sessions. You can manage this anytime from the Squad tab.</p>
    `;

    const list = el(`<div class="ob-list"></div>`);
    function renderList() {
      list.innerHTML = "";
      draft.members.forEach((name, i) => {
        const row = el(`<div class="ob-list-item"></div>`);
        row.appendChild(el(`<span class="avatar avatar-sm">${initials(name)}</span>`));
        const span = el(`<span style="flex:1;font-weight:600;font-size:14px;"></span>`);
        span.textContent = name;
        row.appendChild(span);
        const del = el(`<button class="icon-btn" style="width:30px;height:30px;">${icons.close}</button>`);
        del.addEventListener("click", () => { draft.members.splice(i, 1); renderList(); });
        row.appendChild(del);
        list.appendChild(row);
      });
    }
    renderList();
    wrap.appendChild(list);

    const addRow = el(`
      <div class="ob-add-row" style="margin-top:12px;">
        <input class="input" placeholder="Friend's name" maxlength="30" />
        <button class="btn btn-outline" type="button">Add</button>
      </div>
    `);
    const input = addRow.querySelector("input");
    const addBtn = addRow.querySelector("button");
    const commit = () => {
      const v = input.value.trim();
      if (!v) return;
      draft.members.push(v);
      input.value = "";
      renderList();
      input.focus();
    };
    addBtn.addEventListener("click", commit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } });
    wrap.appendChild(addRow);

    wrap.appendChild(footer({ nextLabel: "Enter Quad", showSkip: true }));
    return wrap;
  }

  function finish() {
    store.set((s) => {
      const subjects = draft.subjects.map((name, i) => ({
        id: `sub_${Date.now().toString(36)}_${i}`,
        name,
        color: ["sub-1","sub-2","sub-3","sub-4","sub-5","sub-6","sub-7","sub-8"][i % 8],
      }));
      const members = draft.members.map((name, i) => ({
        id: `mem_${Date.now().toString(36)}_${i}`,
        name,
      }));
      return {
        ...s,
        profile: {
          ...s.profile,
          name: draft.name || "there",
          university: draft.university,
          accent: draft.accent,
          theme: draft.theme,
          onboarded: true,
        },
        subjects: [...s.subjects, ...subjects],
        squad: { ...s.squad, members: [...s.squad.members, ...members] },
      };
    });
    root.hidden = true;
    root.innerHTML = "";
    onDone();
  }

  paint();
}
