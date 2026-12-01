import { describe, it, expect } from "vitest";
import { completeStep, makePlan } from "@/lib/plan";
describe("step plan", () => {
  it("completing a step moves to the next one", () => {
    const r = completeStep(makePlan(["a", "b", "c"]));
    expect(r.finished).toBe(false); expect(r.plan.active).toBe(1); expect(r.plan.steps[0]?.done).toBe(true);
  });
  it("skips already-done steps after manual switching", () => {
    let p = completeStep(makePlan(["a", "b", "c"], 1)).plan; // b done, active c
    expect(p.active).toBe(2);
    p = completeStep(p).plan; // c done -> back to a
    expect(p.active).toBe(0);
  });
  it("closing the last step finishes the task", () => {
    const r = completeStep(completeStep(makePlan(["a", "b"])).plan);
    expect(r.finished).toBe(true);
  });
});
