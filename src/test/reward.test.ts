import { describe, expect, it } from "vitest";

import { BONUS_STARS } from "@/lib/collection";
import { sessionReward } from "@/lib/reward";

describe("sessionReward", () => {
  it("pays stars and never an egg for a finished focus session", () => {
    expect(sessionReward()).toEqual({ stars: BONUS_STARS, egg: false });
  });
});
