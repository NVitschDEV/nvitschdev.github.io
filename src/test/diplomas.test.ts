import { describe, expect, it } from "vitest";
import { diplomas } from "@/content/site";

describe("Diploma completion status", () => {
  it("marks the ongoing Matura as unfinished", () => {
    expect(
      diplomas.filter((diploma) => diploma.inProgress).map((diploma) => diploma.title),
    ).toEqual(["Matura, focus Maths & Physics"]);
  });

  it("keeps the earned SAFS diploma completed", () => {
    expect(
      diplomas.find((diploma) => diploma.title === "SAFS Fitness Coach diploma")?.inProgress,
    ).toBe(false);
  });

  it("dates the SAFS diploma to 2025", () => {
    expect(diplomas.find((diploma) => diploma.title === "SAFS Fitness Coach diploma")?.year).toBe(
      "2025",
    );
  });
});
