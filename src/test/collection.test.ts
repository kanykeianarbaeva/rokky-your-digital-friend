import { describe, it, expect } from "vitest";
import { PETS, pickReward } from "@/lib/collection";
describe("collection rewards", () => {
  it("has 9 pets with Rokky first", () => { expect(PETS).toHaveLength(9); expect(PETS[0]?.id).toBe("rokky"); });
  it("never gives an already unlocked pet", () => {
    for (let r = 0; r < 1; r += 0.05) expect(pickReward(["rokky", "mochi"], r)?.id).not.toMatch(/^(rokky|mochi)$/);
  });
  it("returns null (bonus stars) when all are unlocked", () => {
    expect(pickReward(PETS.map((p) => p.id), 0.5)).toBeNull();
  });
});
