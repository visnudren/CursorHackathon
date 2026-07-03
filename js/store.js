import { uid } from "./utils.js";

const STORAGE_KEY = "quad:v1";

export const SUBJECT_COLORS = ["sub-1", "sub-2", "sub-3", "sub-4", "sub-5", "sub-6", "sub-7", "sub-8"];

function nextSubjectColor(existingSubjects) {
  return SUBJECT_COLORS[existingSubjects.length % SUBJECT_COLORS.length];
}

function defaultState() {
  return {
    version: 1,
    profile: {
      name: "",
      university: "",
      accent: "coral",
      theme: "light",
      onboarded: false,
    },
    subjects: [],
    classes: [],
    tasks: [],
    sessions: [],
    squad: {
      members: [],
      tasks: [],
    },
    resources: [],
  };
}

function migrate(state) {
  const base = defaultState();
  return {
    ...base,
    ...state,
    profile: { ...base.profile, ...(state.profile || {}) },
    squad: { ...base.squad, ...(state.squad || {}) },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch (err) {
    console.warn("Quad: failed to load saved data, starting fresh.", err);
    return defaultState();
  }
}

function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Quad: failed to save data.", err);
  }
}

class Store {
  constructor() {
    this.state = load();
    this.listeners = new Set();
  }

  get() {
    return this.state;
  }

  set(updater) {
    const next = typeof updater === "function" ? updater(this.state) : { ...this.state, ...updater };
    this.state = next;
    persist(this.state);
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // ---- Convenience helpers ----

  getSubject(id) {
    return this.state.subjects.find((s) => s.id === id) || null;
  }

  addSubject(name, color) {
    const subject = {
      id: uid("sub"),
      name: name.trim(),
      color: color || nextSubjectColor(this.state.subjects),
    };
    this.set((s) => ({ ...s, subjects: [...s.subjects, subject] }));
    return subject;
  }

  updateSubject(id, patch) {
    this.set((s) => ({
      ...s,
      subjects: s.subjects.map((sub) => (sub.id === id ? { ...sub, ...patch } : sub)),
    }));
  }

  removeSubject(id) {
    this.set((s) => ({
      ...s,
      subjects: s.subjects.filter((sub) => sub.id !== id),
      classes: s.classes.filter((c) => c.subjectId !== id),
      tasks: s.tasks.map((t) => (t.subjectId === id ? { ...t, subjectId: null } : t)),
      resources: s.resources.map((r) => (r.subjectId === id ? { ...r, subjectId: null } : r)),
    }));
  }

  addClass(cls) {
    const record = { id: uid("cls"), ...cls };
    this.set((s) => ({ ...s, classes: [...s.classes, record] }));
    return record;
  }

  updateClass(id, patch) {
    this.set((s) => ({
      ...s,
      classes: s.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }

  removeClass(id) {
    this.set((s) => ({ ...s, classes: s.classes.filter((c) => c.id !== id) }));
  }

  addTask(task) {
    const record = {
      id: uid("task"),
      title: "",
      subjectId: null,
      due: null,
      priority: "med",
      status: "todo",
      notes: "",
      createdAt: Date.now(),
      ...task,
    };
    this.set((s) => ({ ...s, tasks: [record, ...s.tasks] }));
    return record;
  }

  updateTask(id, patch) {
    this.set((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }

  removeTask(id) {
    this.set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  }

  addSession(session) {
    const record = { id: uid("sess"), date: null, minutes: 0, subjectId: null, ...session };
    this.set((s) => ({ ...s, sessions: [record, ...s.sessions] }));
    return record;
  }

  addSquadMember(name) {
    const member = { id: uid("mem"), name: name.trim() };
    this.set((s) => ({ ...s, squad: { ...s.squad, members: [...s.squad.members, member] } }));
    return member;
  }

  removeSquadMember(id) {
    this.set((s) => ({
      ...s,
      squad: {
        ...s.squad,
        members: s.squad.members.filter((m) => m.id !== id),
        tasks: s.squad.tasks.map((t) => (t.assignee === id ? { ...t, assignee: null } : t)),
      },
    }));
  }

  addSquadTask(task) {
    const record = { id: uid("stask"), title: "", assignee: null, due: null, done: false, ...task };
    this.set((s) => ({ ...s, squad: { ...s.squad, tasks: [record, ...s.squad.tasks] } }));
    return record;
  }

  updateSquadTask(id, patch) {
    this.set((s) => ({
      ...s,
      squad: { ...s.squad, tasks: s.squad.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) },
    }));
  }

  removeSquadTask(id) {
    this.set((s) => ({ ...s, squad: { ...s.squad, tasks: s.squad.tasks.filter((t) => t.id !== id) } }));
  }

  addResource(resource) {
    const record = { id: uid("res"), title: "", url: "", subjectId: null, tags: [], note: "", ...resource };
    this.set((s) => ({ ...s, resources: [record, ...s.resources] }));
    return record;
  }

  updateResource(id, patch) {
    this.set((s) => ({
      ...s,
      resources: s.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }

  removeResource(id) {
    this.set((s) => ({ ...s, resources: s.resources.filter((r) => r.id !== id) }));
  }

  updateProfile(patch) {
    this.set((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }

  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  }

  importJSON(json) {
    const parsed = JSON.parse(json);
    this.set(migrate(parsed));
  }

  resetAll() {
    this.state = defaultState();
    persist(this.state);
    this.listeners.forEach((fn) => fn(this.state));
  }
}

export const store = new Store();
