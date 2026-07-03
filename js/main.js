import { store } from "./store.js";
import { icons } from "./icons.js";
import { initials, el } from "./utils.js";
import { runOnboarding } from "./onboarding.js";
import { renderToday } from "./views/today.js";
import { renderTasks, openQuickAdd as openQuickAddTask } from "./views/tasks.js";
import { renderTimetable, openClassEditor } from "./views/timetable.js";
import { renderFocus } from "./views/focus.js";
import { renderSquad, openSquadTaskEditor } from "./views/squad.js";
import { renderResources, openResourceEditor } from "./views/resources.js";
import { renderSettings } from "./views/settings.js";

const ROUTES = [
  { id: "today", label: "Today", icon: icons.today, title: "Today", subtitle: () => greetingSubtitle(), render: renderToday },
  { id: "tasks", label: "Tasks", icon: icons.tasks, title: "Tasks", subtitle: () => "Everything you need to get done.", render: renderTasks },
  { id: "timetable", label: "Timetable", icon: icons.timetable, title: "Timetable", subtitle: () => "Your week, mapped out.", render: renderTimetable },
  { id: "focus", label: "Focus", icon: icons.focus, title: "Focus", subtitle: () => "Heads down, distractions out.", render: renderFocus },
  { id: "squad", label: "Squad", icon: icons.squad, title: "Squad", subtitle: () => "Survive uni together.", render: renderSquad },
  { id: "resources", label: "Resources", icon: icons.resources, title: "Resources", subtitle: () => "Notes, links and past papers.", render: renderResources },
  { id: "settings", label: "Settings", icon: icons.settings, title: "Settings", subtitle: () => "Make Quad yours.", render: renderSettings },
];

function greetingSubtitle() {
  const name = store.get().profile.name || "there";
  return `Welcome back, ${name}.`;
}

function applyTheme() {
  const { theme, accent } = store.get().profile;
  document.documentElement.setAttribute("data-theme", theme || "light");
  document.documentElement.setAttribute("data-accent", accent || "coral");
  const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && themeColor) meta.content = themeColor;
  const sunIcon = document.getElementById("themeIconSun");
  const moonIcon = document.getElementById("themeIconMoon");
  // Note: SVG elements don't reliably reflect the `.hidden` IDL property to
  // the `hidden` attribute, so we set/remove it explicitly.
  if (sunIcon && moonIcon) {
    sunIcon.toggleAttribute("hidden", theme === "dark");
    moonIcon.toggleAttribute("hidden", theme !== "dark");
  }
}

function currentRouteId() {
  const hash = window.location.hash.replace("#/", "");
  return ROUTES.some((r) => r.id === hash) ? hash : "today";
}

function buildNav() {
  const sidebarNav = document.querySelector(".sidebar-nav");
  const tabbar = document.getElementById("tabbar");
  sidebarNav.innerHTML = "";
  tabbar.innerHTML = "";

  ROUTES.filter((r) => r.id !== "settings").forEach((route) => {
    const item = el(`
      <button class="nav-item" type="button" data-route="${route.id}">
        <span class="nav-item-icon">${route.icon}</span>
        <span class="nav-item-label">${route.label}</span>
      </button>
    `);
    item.addEventListener("click", () => (window.location.hash = `#/${route.id}`));
    sidebarNav.appendChild(item);

    const tab = el(`
      <button class="tab-item" type="button" data-route="${route.id}">
        ${route.icon}
        <span>${route.label}</span>
      </button>
    `);
    tab.addEventListener("click", () => (window.location.hash = `#/${route.id}`));
    tabbar.appendChild(tab);
  });
}

function updateActiveNav(routeId) {
  document.querySelectorAll(".nav-item[data-route]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-route") === routeId));
  document.querySelectorAll(".tab-item[data-route]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-route") === routeId));
}

function updateProfileChip() {
  const { name } = store.get().profile;
  document.getElementById("profileName").textContent = name || "You";
  document.getElementById("profileAvatar").textContent = initials(name || "Q");
}

const main = document.getElementById("main");

function render() {
  const routeId = currentRouteId();
  const route = ROUTES.find((r) => r.id === routeId);
  document.getElementById("viewTitle").textContent = route.title;
  document.getElementById("viewSubtitle").textContent = route.subtitle();
  updateActiveNav(routeId);
  updateProfileChip();
  main.innerHTML = "";
  route.render(main);
  closeSidebar();
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarScrim").hidden = true;
}

function wireChrome() {
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("sidebarScrim");
  const menuToggle = document.getElementById("menuToggle");
  menuToggle.addEventListener("click", () => {
    const willOpen = !sidebar.classList.contains("open");
    sidebar.classList.toggle("open", willOpen);
    scrim.hidden = !willOpen;
    menuToggle.setAttribute("aria-expanded", String(willOpen));
  });
  scrim.addEventListener("click", closeSidebar);

  document.getElementById("themeToggle").addEventListener("click", () => {
    const current = store.get().profile.theme;
    store.updateProfile({ theme: current === "dark" ? "light" : "dark" });
  });

  document.getElementById("profileChip").addEventListener("click", () => {
    window.location.hash = "#/settings";
  });

  document.getElementById("quickAddBtn").addEventListener("click", () => {
    const routeId = currentRouteId();
    if (routeId === "timetable") openClassEditor();
    else if (routeId === "squad") openSquadTaskEditor();
    else if (routeId === "resources") openResourceEditor();
    else openQuickAddTask();
  });

  window.addEventListener("hashchange", render);
}

function boot() {
  wireChrome();
  buildNav();
  applyTheme();

  const app = document.getElementById("app");
  const state = store.get();

  store.subscribe(() => {
    applyTheme();
    updateProfileChip();
    render();
  });

  if (!state.profile.onboarded) {
    runOnboarding(() => {
      app.hidden = false;
      applyTheme();
      render();
    });
  } else {
    app.hidden = false;
    render();
  }
}

document.addEventListener("DOMContentLoaded", boot);
