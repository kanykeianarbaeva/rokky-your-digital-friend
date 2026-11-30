export type Mode = "focus" | "short" | "long";
export const MODE_MINUTES: Record<Mode, number> = { focus: 25, short: 5, long: 15 };
export const modeSeconds = (m: Mode) => MODE_MINUTES[m] * 60;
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
