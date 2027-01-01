import { describe, expect, it, vi } from "vitest";
import type { StepDto } from "@/types/recipe";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({ default: () => null }));

const { showsBottomNavigation } = await import("@/components/BottomNavigationLinks");
const { hasMachineSettings } = await import("@/components/MachineSettings");
const { stepValue } = await import("@/components/form/NumberStepper");

function step(overrides: Partial<StepDto> = {}): StepDto {
  return { id: "s1", stepNumber: 1, description: "x", jar: null, blade: null, speed: null, temperature: null, power: null, timeSeconds: null, ingredients: [], ...overrides };
}

describe("showsBottomNavigation", () => {
  it.each(["/", "/login"])("whenCheck_givenTopLevel%s_thenTrue", (path) => {
    expect(showsBottomNavigation(path)).toBe(true);
  });

  it.each(["/recipes/r1", "/recipes/r1/cook", "/recipes/new", "/recipes/r1/edit"])(
    "whenCheck_givenInnerPage%s_thenFalse",
    (path) => {
      expect(showsBottomNavigation(path)).toBe(false);
    },
  );
});

describe("hasMachineSettings", () => {
  it("whenCheck_givenNoSettings_thenFalse", () => {
    expect(hasMachineSettings(step())).toBe(false);
  });

  it("whenCheck_givenOnlyTime_thenFalseBecauseTimeGoesToTimer", () => {
    expect(hasMachineSettings(step({ timeSeconds: 60 }))).toBe(false);
  });

  it("whenCheck_givenSpeedZero_thenTrue", () => {
    expect(hasMachineSettings(step({ speed: 0 }))).toBe(true);
  });

  it("whenCheck_givenOnlyBlade_thenTrue", () => {
    expect(hasMachineSettings(step({ blade: "Picadora" }))).toBe(true);
  });
});

describe("stepValue", () => {
  it("whenStep_givenEmptyPlus_thenMin", () => {
    expect(stepValue("", 1, 0, 12)).toBe("0");
  });

  it("whenStep_givenEmptyMinus_thenStaysEmpty", () => {
    expect(stepValue("", -1, 0, 12)).toBe("");
  });

  it("whenStep_givenMiddle_thenAddsDelta", () => {
    expect(stepValue("5", 1, 0, 12)).toBe("6");
    expect(stepValue("5", -1, 0, 12)).toBe("4");
  });

  it("whenStep_givenLimits_thenClamped", () => {
    expect(stepValue("12", 1, 0, 12)).toBe("12");
    expect(stepValue("0", -1, 0, 12)).toBe("0");
  });

  it("whenStep_givenOutOfRangeText_thenClampedIntoRange", () => {
    expect(stepValue("40", 1, 0, 12)).toBe("12");
  });
});
