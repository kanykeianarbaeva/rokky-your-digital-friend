export type PlanStep = { title: string; done: boolean };
export type Plan = { steps: PlanStep[]; active: number };

export function makePlan(titles: string[], active = 0): Plan {
  const steps = titles.map((title) => ({ title, done: false }));
  return { steps, active: Math.min(Math.max(active, 0), Math.max(steps.length - 1, 0)) };
}

/** Marks the active step done and moves to the next unfinished one. */
export function completeStep(plan: Plan): { plan: Plan; finished: boolean } {
  const steps = plan.steps.map((s, i) => (i === plan.active ? { ...s, done: true } : s));
  const n = steps.length;
  for (let k = 1; k <= n; k++) {
    const i = (plan.active + k) % n;
    if (!steps[i]?.done) return { plan: { steps, active: i }, finished: false };
  }
  return { plan: { steps, active: plan.active }, finished: true };
}

export const doneCount = (p: Plan) => p.steps.filter((s) => s.done).length;
