import { describe, it, expect } from "vitest";
import { addTask, clearDone, removeTask, selectTask, toggleTask, type TaskList } from "@/lib/tasks";
const base = (): TaskList => addTask(addTask(addTask({ tasks: [], active: null }, "a", "1"), "b", "2"), "c", "3");
describe("task list", () => {
  it("first added task becomes focus, empty titles ignored", () => {
    const l = base();
    expect(l.active).toBe("1"); expect(addTask(l, "  ").tasks.length).toBe(3);
  });
  it("tasks can be completed in any order", () => {
    const r = toggleTask(base(), "3");
    expect(r.completed).toBe(true); expect(r.list.active).toBe("1"); expect(r.list.tasks[2]?.done).toBe(true);
  });
  it("finishing the focused task moves focus to the next open one", () => {
    expect(toggleTask(base(), "1").list.active).toBe("2");
  });
  it("done tasks cannot be focused; removing/clearing keeps focus valid", () => {
    let l = toggleTask(base(), "2").list;
    expect(selectTask(l, "2").active).toBe("1");
    expect(removeTask(l, "1").active).toBe("3");
    l = clearDone(l); expect(l.tasks.map((t) => t.id)).toEqual(["1", "3"]);
  });
  it("re-checking an already completed task earns no second reward", () => {
    let l = toggleTask(base(), "1").list;
    l = toggleTask(l, "1").list;
    expect(l.tasks[0]?.done).toBe(false);
    expect(toggleTask(l, "1").completed).toBe(false);
  });
});
