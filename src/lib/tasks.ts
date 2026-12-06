export type Task = { id: string; title: string; done: boolean; rewarded?: boolean };
export type TaskList = { tasks: Task[]; active: string | null };

const newId = () => Math.random().toString(36).slice(2, 10);

/** Adds a task (trimmed, non-empty); the first open task becomes the focus automatically. */
export function addTask(l: TaskList, title: string, id = newId()): TaskList {
  const t = title.trim();
  if (!t) return l;
  const tasks = [...l.tasks, { id, title: t, done: false }];
  return { tasks, active: l.active ?? id };
}

/** Toggles done; finishing the focused task moves focus to the next open one.
 * `completed` is true only the first time a task is finished — one task earns one egg. */
export function toggleTask(l: TaskList, id: string): { list: TaskList; completed: boolean } {
  const cur = l.tasks.find((t) => t.id === id);
  if (!cur) return { list: l, completed: false };
  const tasks = l.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, rewarded: t.rewarded || !t.done } : t));
  let active = l.active;
  if (!cur.done && active === id) active = tasks.find((t) => !t.done)?.id ?? null;
  if (cur.done && active === null) active = id;
  return { list: { tasks, active }, completed: !cur.done && !cur.rewarded };
}

export function removeTask(l: TaskList, id: string): TaskList {
  const tasks = l.tasks.filter((t) => t.id !== id);
  const active = l.active === id ? tasks.find((t) => !t.done)?.id ?? null : l.active;
  return { tasks, active };
}

export function selectTask(l: TaskList, id: string): TaskList {
  const t = l.tasks.find((x) => x.id === id);
  return t && !t.done ? { ...l, active: id } : l;
}

export function clearDone(l: TaskList): TaskList {
  return removeTask({ ...l, tasks: l.tasks.filter((t) => !t.done) }, "");
}
