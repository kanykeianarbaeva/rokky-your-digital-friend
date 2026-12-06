import { BONUS_STARS } from "./collection";

/** What a finished focus session earns. */
export type SessionReward = { stars: number; egg: boolean };

/**
 * A finished focus session is effort, not a finished task: it always pays stars
 * and never hatches an egg. Eggs come only from completing a task — see
 * `toggleTask` in tasks.ts and the plan completion path in the app.
 */
export function sessionReward(): SessionReward {
  return { stars: BONUS_STARS, egg: false };
}
