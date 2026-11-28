import { describe, expect, it } from "vitest";

import { SHOWCASE_INTERVAL_MS, showcaseSlides } from "@/components/storva/store-showcase";

describe("Home page photo slider", () => {
  it("moves to the next photo every 4 seconds", () => {
    expect(SHOWCASE_INTERVAL_MS).toBe(4000);
  });

  it("shows all five store photos", () => {
    expect(showcaseSlides).toHaveLength(5);
  });
});
