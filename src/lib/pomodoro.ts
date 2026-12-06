export type Mode = "focus" | "short" | "long";
export const MODE_MINUTES: Record<Mode, number> = { focus: 25, short: 5, long: 15 };
/** Focus lengths the user can pick from the dropdown, in minutes. */
export const FOCUS_CHOICES = [15, 25, 30, 60, 120] as const;
export const DEFAULT_FOCUS_MIN = 25;
/** True when a saved value is one of the allowed focus lengths. */
export const isFocusChoice = (m: unknown): m is number => (FOCUS_CHOICES as readonly number[]).includes(m as number);
/** Breaks keep their fixed length; only focus follows the user's choice. */
export const modeSeconds = (m: Mode, focusMin: number = DEFAULT_FOCUS_MIN) => (m === "focus" ? focusMin : MODE_MINUTES[m]) * 60;
export function formatTime(total: number) {
  const s = Math.max(0, Math.floor(total));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
export type Scene = "idle" | "studying" | "break" | "victory";
export function sceneFor(mode: Mode, running: boolean, victory: boolean): Scene {
  if (victory) return "victory";
  if (!running) return "idle";
  return mode === "focus" ? "studying" : "break";
}
