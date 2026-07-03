const STORAGE_KEY = "campusmate-state-v1";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PRIORITIES = ["High", "Medium", "Low"];

const emptyTemplate = document.querySelector("#emptyStateTemplate");
const state = loadState();

const elements = {
  navLinks: document.querySelectorAll("[data-view-link]"),
  views: document.querySelectorAll("[data-view]"),
  todayLabel: document.querySelector("#todayLabel"),
  focusLabel: document.querySelector("#focusLabel"),
  openTasksCount: document.querySelector("#openTasksCount"),
  doneTasksCount: document.querySelector("#doneTasksCount"),
  classesCount: document.querySelector("#classesCount"),
  resourcesCount: document.querySelector("#resourcesCount"),
  upcomingTasks: document.querySelector("#upcomingTasks"),
  todayClasses: document.querySelector("#todayClasses"),
  weekGrid: document.querySelector("#weekGrid"),
  taskBoard: document.querySelector("#taskBoard"),
  classList: document.querySelector("#classList"),
  resourceGrid: document.querySelector("#resourceGrid"),
  friendBoard: document.querySelector("#friendBoard"),
  taskForm: document.querySelector("#taskForm"),
  planForm: document.querySelector("#planForm"),
  classForm: document.querySelector("#classForm"),
  resourceForm: document.querySelector("#resourceForm"),
  friendForm: document.querySelector("#friendForm"),
  seedButton: document.querySelector("[data-seed-demo]"),
};

function loadState() {
  const fallback = {
    tasks: [],
    plans: [],
    classes: [],
    resources: [],
    friends: [],
  };

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function emptyState() {
  return emptyTemplate.content.firstElementChild.cloneNode(true);
}

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function formatDate(dateString) {
  if (!dateString) return "No date";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

function todayName() {
  return new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date());
}

function sortByDayAndTime(items) {
  return [...items].sort((a, b) => {
    const dayDiff = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
    if (dayDiff !== 0) return dayDiff;
    return (a.time || "").localeCompare(b.time || "");
  });
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done);

    const priorityDiff = PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
    if (priorityDiff !== 0) return priorityDiff;

    return new Date(a.due) - new Date(b.due);
  });
}

function activateView(viewName) {
  elements.views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === viewName);
  });

  elements.navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.viewLink === viewName);
  });
}

function render() {
  renderShell();
  renderDashboard();
  renderPlans();
  renderTasks();
  renderClasses();
  renderResources();
  renderFriends();
}

function renderShell() {
  const today = todayName();
  const openTasks = state.tasks.filter((task) => !task.done);

  elements.todayLabel.textContent = today;
  elements.focusLabel.textContent = `${openTasks.length} focus item${openTasks.length === 1 ? "" : "s"} waiting`;
  elements.openTasksCount.textContent = openTasks.length;
  elements.doneTasksCount.textContent = state.tasks.filter((task) => task.done).length;
  elements.classesCount.textContent = state.classes.length;
  elements.resourcesCount.textContent = state.resources.length;
}

function renderDashboard() {
  elements.upcomingTasks.replaceChildren();
  const upcoming = sortTasks(state.tasks)
    .filter((task) => !task.done)
    .slice(0, 5);

  if (!upcoming.length) {
    elements.upcomingTasks.append(emptyState());
  } else {
    upcoming.forEach((task) => {
      elements.upcomingTasks.append(
        miniItem(task.title, `${task.subject} • Due ${formatDate(task.due)}`, task.priority),
      );
    });
  }

  elements.todayClasses.replaceChildren();
  const classes = sortByDayAndTime(state.classes).filter((item) => item.day === todayName());

  if (!classes.length) {
    elements.todayClasses.append(emptyState());
  } else {
    classes.forEach((item) => {
      elements.todayClasses.append(
        miniItem(item.name, `${item.time} • ${item.location || "Location TBC"}`, item.day),
      );
    });
  }
}

function miniItem(title, subtitle, badge) {
  const item = createElement("article", "mini-item");
  const copy = createElement("div");
  copy.append(createElement("strong", "", title), createElement("small", "", subtitle));
  item.append(copy, createElement("span", "pill", badge));
  return item;
}

function renderPlans() {
  elements.weekGrid.replaceChildren();

  DAYS.forEach((day) => {
    const column = createElement("article", "day-column");
    column.append(createElement("h3", "", day));

    const plans = sortByDayAndTime(state.plans).filter((plan) => plan.day === day);
    if (!plans.length) {
      const quiet = createElement("small", "", "Open for spontaneous campus life.");
      quiet.className = "muted";
      column.append(quiet);
    } else {
      plans.forEach((plan) => column.append(planCard(plan)));
    }

    elements.weekGrid.append(column);
  });
}

function planCard(plan) {
  const card = createElement("article", "plan-card");
  card.append(
    createElement("strong", "", plan.title),
    createElement("small", "", `${plan.time} ${plan.people ? `• ${plan.people}` : ""}`),
    actions([button("Remove", () => removeItem("plans", plan.id))]),
  );
  return card;
}

function renderTasks() {
  elements.taskBoard.replaceChildren();

  [
    ["Focus", (task) => !task.done && task.priority === "High"],
    ["Upcoming", (task) => !task.done && task.priority !== "High"],
    ["Done", (task) => task.done],
  ].forEach(([title, filter]) => {
    const column = createElement("article", "kanban-column");
    const tasks = sortTasks(state.tasks).filter(filter);
    const heading = createElement("h3");
    heading.append(createElement("span", "", title), createElement("span", "pill", tasks.length.toString()));
    column.append(heading);

    if (!tasks.length) {
      column.append(emptyState());
    } else {
      tasks.forEach((task) => column.append(taskCard(task)));
    }

    elements.taskBoard.append(column);
  });
}

function taskCard(task) {
  const card = createElement("article", `task-card${task.done ? " done" : ""}`);
  const meta = createElement("div", "task-meta");
  meta.append(
    createElement("span", `priority ${task.priority}`, task.priority),
    createElement("small", "", `${task.subject} • Due ${formatDate(task.due)}`),
  );

  card.append(
    createElement("strong", "", task.title),
    meta,
    actions([
      button(task.done ? "Reopen" : "Mark done", () => toggleTask(task.id)),
      button("Delete", () => removeItem("tasks", task.id)),
    ]),
  );
  return card;
}

function renderClasses() {
  elements.classList.replaceChildren();
  const classes = sortByDayAndTime(state.classes);

  if (!classes.length) {
    elements.classList.append(emptyState());
    return;
  }

  classes.forEach((item) => {
    const card = createElement("article", "timeline-item");
    card.append(
      createElement("span", "pill", item.day),
      createElement("strong", "", item.name),
      createElement("small", "", `${item.time} • ${item.location || "Location TBC"}`),
      actions([button("Remove", () => removeItem("classes", item.id))]),
    );
    elements.classList.append(card);
  });
}

function renderResources() {
  elements.resourceGrid.replaceChildren();

  if (!state.resources.length) {
    elements.resourceGrid.append(emptyState());
    return;
  }

  state.resources.forEach((resource) => {
    const card = createElement("article", "resource-card");
    const link = createElement("a", "", "Open resource →");
    link.href = resource.url;
    link.target = "_blank";
    link.rel = "noreferrer";

    card.append(
      createElement("span", "pill", resource.tag || "Shared"),
      createElement("strong", "", resource.title),
      createElement("small", "", resource.url),
      link,
      actions([button("Remove", () => removeItem("resources", resource.id))]),
    );
    elements.resourceGrid.append(card);
  });
}

function renderFriends() {
  elements.friendBoard.replaceChildren();

  if (!state.friends.length) {
    elements.friendBoard.append(emptyState());
    return;
  }

  state.friends.forEach((moment) => {
    const card = createElement("article", "friend-card");
    card.append(
      createElement("span", "pill", moment.group),
      createElement("strong", "", moment.title),
      createElement("small", "", moment.notes || "No notes yet."),
      actions([button("Remove", () => removeItem("friends", moment.id))]),
    );
    elements.friendBoard.append(card);
  });
}

function actions(buttons) {
  const wrapper = createElement("div", "card-actions");
  wrapper.append(...buttons);
  return wrapper;
}

function button(label, onClick) {
  const control = createElement("button", "tiny-button", label);
  control.type = "button";
  control.addEventListener("click", onClick);
  return control;
}

function addItem(collection, item) {
  state[collection].push({ id: createId(), ...item });
  saveState();
  render();
}

function removeItem(collection, id) {
  state[collection] = state[collection].filter((item) => item.id !== id);
  saveState();
  render();
}

function toggleTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;

  task.done = !task.done;
  saveState();
  render();
}

function seedDemoData() {
  state.tasks = [
    {
      id: createId(),
      title: "Submit research proposal",
      subject: "Social Psychology",
      due: nextDate(2),
      priority: "High",
      done: false,
    },
    {
      id: createId(),
      title: "Polish portfolio case study",
      subject: "Interaction Design",
      due: nextDate(5),
      priority: "Medium",
      done: false,
    },
    {
      id: createId(),
      title: "Read chapter 6 notes",
      subject: "Data Ethics",
      due: nextDate(1),
      priority: "Low",
      done: true,
    },
  ];

  state.plans = [
    { id: createId(), title: "Library deep work", day: "Monday", time: "10:00", people: "Solo" },
    { id: createId(), title: "Group project sync", day: "Wednesday", time: "14:30", people: "Studio crew" },
    { id: createId(), title: "Campus coffee reset", day: "Friday", time: "16:00", people: "Friends" },
  ];

  state.classes = [
    { id: createId(), name: "Human Computer Interaction", day: "Monday", time: "09:00", location: "Studio B" },
    { id: createId(), name: "Statistics Lab", day: "Wednesday", time: "11:00", location: "Lab 3.14" },
    { id: createId(), name: "Design Critique", day: "Friday", time: "13:00", location: "Creative Hub" },
  ];

  state.resources = [
    { id: createId(), title: "Exam revision board", url: "https://example.com/revision", tag: "Finals" },
    { id: createId(), title: "Referencing cheat sheet", url: "https://example.com/references", tag: "Writing" },
  ];

  state.friends = [
    {
      id: createId(),
      title: "Accountability study block",
      group: "Library squad",
      notes: "Meet near the quiet zone, review blockers after 45 minutes.",
    },
    {
      id: createId(),
      title: "Society fair planning",
      group: "Campus buddies",
      notes: "Shortlist clubs, then dinner after.",
    },
  ];

  saveState();
  render();
}

function nextDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function bindForms() {
  elements.taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItem("tasks", { ...getFormData(event.currentTarget), done: false });
    event.currentTarget.reset();
  });

  elements.planForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItem("plans", getFormData(event.currentTarget));
    event.currentTarget.reset();
  });

  elements.classForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItem("classes", getFormData(event.currentTarget));
    event.currentTarget.reset();
  });

  elements.resourceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItem("resources", getFormData(event.currentTarget));
    event.currentTarget.reset();
  });

  elements.friendForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addItem("friends", getFormData(event.currentTarget));
    event.currentTarget.reset();
  });

  elements.seedButton.addEventListener("click", seedDemoData);
}

function bindNavigation() {
  elements.navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const viewName = link.dataset.viewLink;
      history.replaceState(null, "", `#${viewName}`);
      activateView(viewName);
    });
  });

  const initialView = location.hash.replace("#", "") || "dashboard";
  activateView(document.querySelector(`[data-view="${initialView}"]`) ? initialView : "dashboard");
}

bindNavigation();
bindForms();
render();
