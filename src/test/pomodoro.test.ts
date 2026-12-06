import { describe, it, expect } from "vitest";
import { modeSeconds, formatTime, sceneFor, FOCUS_CHOICES, isFocusChoice } from "@/lib/pomodoro";
describe("pomodoro", () => {
  it("uses 25/5/15 minute sessions", () => {
    expect([modeSeconds("focus"), modeSeconds("short"), modeSeconds("long")]).toEqual([1500, 300, 900]);
  });
  it("formats mm:ss", () => expect(formatTime(1500)).toBe("25:00"));
  it("uses the chosen focus length but fixed break lengths", () => {
    expect(modeSeconds("focus", 15)).toBe(900);
    expect(modeSeconds("focus", 60)).toBe(3600);
    expect(modeSeconds("focus", 120)).toBe(7200);
    expect(modeSeconds("short", 120)).toBe(300);
    expect(modeSeconds("long", 120)).toBe(900);
  });
  it("only accepts the listed focus lengths", () => {
    expect(FOCUS_CHOICES).toEqual([15, 25, 30, 60, 120]);
    expect(isFocusChoice(60)).toBe(true);
    expect(isFocusChoice(7)).toBe(false);
    expect(isFocusChoice(undefined)).toBe(false);
  });
  it("picks Rokky's scene", () => {
    expect(sceneFor("focus", false, false)).toBe("idle");
    expect(sceneFor("focus", true, false)).toBe("studying");
    expect(sceneFor("short", true, false)).toBe("break");
    expect(sceneFor("focus", true, true)).toBe("victory");
  });
});
