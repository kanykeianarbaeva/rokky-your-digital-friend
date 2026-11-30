import { describe, it, expect } from "vitest";
import { modeSeconds, formatTime, sceneFor } from "@/lib/pomodoro";
describe("pomodoro", () => {
  it("uses 25/5/15 minute sessions", () => {
    expect([modeSeconds("focus"), modeSeconds("short"), modeSeconds("long")]).toEqual([1500, 300, 900]);
  });
  it("formats mm:ss", () => expect(formatTime(1500)).toBe("25:00"));
  it("picks Rokky's scene", () => {
    expect(sceneFor("focus", false, false)).toBe("idle");
    expect(sceneFor("focus", true, false)).toBe("studying");
    expect(sceneFor("short", true, false)).toBe("break");
    expect(sceneFor("focus", true, true)).toBe("victory");
  });
});
