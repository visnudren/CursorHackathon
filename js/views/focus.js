import { store } from "../store.js";
import { el, escapeHtml, formatClock, formatMinutes, isoDate, DAY_NAMES } from "../utils.js";
import { icons } from "../icons.js";
import { toast } from "../ui.js";
import { subjectOptionsHTML } from "./shared.js";

const RADIUS = 108;
const CIRC = 2 * Math.PI * RADIUS;
const PRESETS = [15, 25, 45, 60];

// Module-level state so the ticking timer survives view re-renders triggered
// by unrelated store updates (e.g. toggling the theme while focusing).
const timer = {
  running: false,
  remaining: 25 * 60,
  total: 25 * 60,
  subjectId: null,
  intervalId: null,
  mode: "focus",
};

function stopInterval() {
  if (timer.intervalId) {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
  }
}

export function renderFocus(root) {
  const state = store.get();
  stopInterval();

  const view = el(`<div class="view"></div>`);
  const layout = el(`<div class="focus-layout"></div>`);

  const timerCard = el(`
    <div class="card timer-card">
      <div class="segmented" id="modeSeg" style="margin-bottom:6px;">
        <button type="button" data-mode="focus">Focus</button>
        <button type="button" data-mode="break">Short break</button>
      </div>
      <div class="timer-ring-wrap">
        <svg viewBox="0 0 250 250" class="progress-ring">
          <circle class="track" cx="125" cy="125" r="${RADIUS}" stroke-width="12"></circle>
          <circle class="fill" cx="125" cy="125" r="${RADIUS}" stroke-width="12" stroke-dasharray="${CIRC}"></circle>
        </svg>
        <div class="timer-readout">
          <div class="timer-time" id="timerTime">25:00</div>
          <div class="timer-label" id="timerLabel">Ready when you are</div>
        </div>
      </div>
      <div class="timer-controls">
        <button class="icon-btn" id="resetBtn" title="Reset" aria-label="Reset">${icons.reset}</button>
        <button class="btn btn-primary" id="playPauseBtn" type="button"></button>
      </div>
      <div class="duration-picker" id="durationPicker">
        ${PRESETS.map((p) => `<button class="btn btn-outline btn-sm" data-min="${p}">${p} min</button>`).join("")}
      </div>
      <div class="field" style="max-width:260px;margin-top:22px;width:100%;">
        <label for="focusSubject">What are you working on?</label>
        <select class="select" id="focusSubject">${subjectOptionsHTML(timer.subjectId)}</select>
      </div>
    </div>
  `);
  layout.appendChild(timerCard);

  const sideStack = el(`<div class="stack"></div>`);

  const streakCard = el(`<div class="card panel"></div>`);
  const todaysSessions = state.sessions.filter((s) => s.date === isoDate());
  const totalToday = todaysSessions.reduce((sum, s) => sum + s.minutes, 0);
  streakCard.appendChild(el(`
    <div class="section-heading"><h2>This week</h2></div>
    <p style="color:var(--ink-soft);font-size:13.5px;margin-bottom:14px;">${totalToday > 0 ? `${formatMinutes(totalToday)} focused today. Nice.` : "No focus sessions logged today yet."}</p>
  `));
  streakCard.appendChild(buildWeekStrip(state.sessions));
  sideStack.appendChild(streakCard);

  const logCard = el(`<div class="card panel"></div>`);
  logCard.appendChild(el(`<div class="section-heading"><h2>Today's sessions</h2></div>`));
  if (todaysSessions.length === 0) {
    logCard.appendChild(el(`
      <div class="empty-state" style="padding:20px 8px;">
        <div class="empty-illustration" style="display:inline-flex;color:var(--ink-faint);">${icons.clock}</div>
        <h3>Nothing logged yet</h3>
        <p>Complete a focus session and it'll show up here.</p>
      </div>
    `));
  } else {
    todaysSessions.forEach((s) => {
      const subject = store.getSubject(s.subjectId);
      logCard.appendChild(el(`
        <div class="session-log-item">
          <span class="class-dot" style="background:var(--${subject ? subject.color : "sub-1"})"></span>
          <div style="flex:1;">
            <div style="font-weight:600;font-size:13.5px;">${escapeHtml(subject ? subject.name : "General focus")}</div>
          </div>
          <span class="chip">${formatMinutes(s.minutes)}</span>
        </div>
      `));
    });
  }
  sideStack.appendChild(logCard);

  layout.appendChild(sideStack);
  view.appendChild(layout);
  root.appendChild(view);

  // ---- Wire interactions ----
  const timeEl = timerCard.querySelector("#timerTime");
  const labelEl = timerCard.querySelector("#timerLabel");
  const fillCircle = timerCard.querySelector(".fill");
  const playPauseBtn = timerCard.querySelector("#playPauseBtn");
  const durationPicker = timerCard.querySelector("#durationPicker");
  const subjectSelect = timerCard.querySelector("#focusSubject");
  const modeSeg = timerCard.querySelector("#modeSeg");

  subjectSelect.value = timer.subjectId || "";
  subjectSelect.addEventListener("change", (e) => (timer.subjectId = e.target.value || null));

  function syncModeSeg() {
    modeSeg.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.getAttribute("data-mode") === timer.mode));
  }
  syncModeSeg();
  modeSeg.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (timer.running) return;
      timer.mode = btn.getAttribute("data-mode");
      const mins = timer.mode === "break" ? 5 : PRESETS[1];
      timer.total = mins * 60;
      timer.remaining = timer.total;
      syncModeSeg();
      markActivePreset();
      paintTime();
    });
  });

  function markActivePreset() {
    durationPicker.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("btn-primary", Number(b.getAttribute("data-min")) === timer.total / 60);
      b.classList.toggle("btn-outline", Number(b.getAttribute("data-min")) !== timer.total / 60);
    });
  }
  markActivePreset();

  durationPicker.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (timer.running) return;
      const mins = Number(btn.getAttribute("data-min"));
      timer.mode = "focus";
      timer.total = mins * 60;
      timer.remaining = mins * 60;
      syncModeSeg();
      markActivePreset();
      paintTime();
    });
  });

  durationPicker.style.opacity = timer.running ? "0.4" : "1";
  durationPicker.style.pointerEvents = timer.running ? "none" : "auto";

  function paintTime() {
    timeEl.textContent = formatClock(timer.remaining);
    const ratio = timer.remaining / timer.total;
    fillCircle.style.strokeDashoffset = String(CIRC * (1 - ratio));
    labelEl.textContent = timer.running
      ? timer.mode === "break" ? "Breathe. Stretch. Hydrate." : "Deep focus in progress"
      : timer.remaining === timer.total
        ? "Ready when you are"
        : "Paused";
    playPauseBtn.innerHTML = timer.running
      ? `${icons.pause}<span>Pause</span>`
      : `${icons.play}<span>${timer.remaining === timer.total ? "Start" : "Resume"}</span>`;
  }
  paintTime();

  function tick() {
    timer.remaining -= 1;
    if (timer.remaining <= 0) {
      completeSession();
      return;
    }
    paintTime();
  }

  function completeSession() {
    stopInterval();
    timer.running = false;
    const finishedMode = timer.mode;
    const finishedMinutes = Math.round(timer.total / 60);
    timer.remaining = timer.total;
    if (finishedMode === "focus") {
      store.addSession({ date: isoDate(), minutes: finishedMinutes, subjectId: timer.subjectId });
      toast(`Nice work — logged ${formatMinutes(finishedMinutes)} of focus.`, { icon: icons.flame });
    } else {
      toast("Break's over — ready for another round?");
    }
    // store.addSession triggers a global re-render via subscription.
  }

  function start() {
    if (timer.running) return;
    timer.running = true;
    durationPicker.style.opacity = "0.4";
    durationPicker.style.pointerEvents = "none";
    paintTime();
    timer.intervalId = setInterval(tick, 1000);
  }
  function pause() {
    timer.running = false;
    stopInterval();
    durationPicker.style.opacity = "1";
    durationPicker.style.pointerEvents = "auto";
    paintTime();
  }

  if (timer.running) {
    // Resume ticking against the freshly rendered DOM without losing elapsed time.
    timer.intervalId = setInterval(tick, 1000);
  }

  playPauseBtn.addEventListener("click", () => (timer.running ? pause() : start()));

  timerCard.querySelector("#resetBtn").addEventListener("click", () => {
    pause();
    timer.remaining = timer.total;
    paintTime();
  });
}

function buildWeekStrip(sessions) {
  const days = new Set(sessions.map((s) => s.date));
  const wrap = el(`<div class="streak-strip"></div>`);
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = isoDate(d);
    const filled = days.has(key);
    wrap.appendChild(el(`<div class="streak-day ${filled ? "filled" : ""}">${DAY_NAMES[d.getDay()][0]}</div>`));
  }
  return wrap;
}
