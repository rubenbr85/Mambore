import { afterEach, describe, expect, it, vi } from "vitest";
import {
  emptyFormState,
  emptyIngredient,
  emptyStep,
  moveIngredient,
  moveStep,
  moveTarget,
  parseOptionalInt,
  toFormState,
  toggleIngredientKey,
  toRecipePayload,
  toTotalSeconds,
  type RecipeFormState,
} from "@/lib/recipe-form";
import type { RecipeDetail } from "@/types/recipe";

function filledState(overrides: Partial<RecipeFormState> = {}): RecipeFormState {
  return {
    ...emptyFormState(1),
    title: " Crema ",
    totalTimeMinutes: "30",
    ingredients: [{ ...emptyIngredient(), rawText: " 500 g de calabaza " }],
    steps: [
      { ...emptyStep(), description: "Trocear", speed: "5", minutes: "0", seconds: "10" },
      { ...emptyStep(), description: "Cocinar", jar: "Principal", temperature: "100", minutes: "20" },
    ],
    ...overrides,
  };
}

function detail(): RecipeDetail {
  return {
    id: "r1",
    title: "Crema",
    imageUrl: null,
    difficulty: { id: 2, code: "MEDIUM", name: "Media" },
    totalTimeMinutes: 30,
    description: "Suave",
    referenceUrl: "https://ejemplo.com/crema",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    ingredients: [{ id: "i1", rawText: "sal", normalized: null, position: 1 }],
    steps: [
      { id: "s1", stepNumber: 1, description: "Cocinar", jar: null, blade: "Picadora", speed: 3, temperature: 90, power: null, timeSeconds: 125, ingredients: [] },
    ],
  };
}

describe("parseOptionalInt", () => {
  it.each([
    ["5", 5],
    [" 12 ", 12],
    ["0", 0],
    ["7.9", 7],
  ])("whenParse_given%s_then%s", (input, expected) => {
    expect(parseOptionalInt(input)).toBe(expected);
  });

  it.each(["", "   ", "abc"])("whenParse_givenEmptyOrInvalid%s_thenNull", (input) => {
    expect(parseOptionalInt(input)).toBeNull();
  });
});

describe("toTotalSeconds", () => {
  it("whenConvert_givenMinutesAndSeconds_thenTotal", () => {
    expect(toTotalSeconds("2", "5")).toBe(125);
  });

  it("whenConvert_givenOnlyMinutes_thenMinutesInSeconds", () => {
    expect(toTotalSeconds("3", "")).toBe(180);
  });

  it("whenConvert_givenOnlySeconds_thenSeconds", () => {
    expect(toTotalSeconds("", "45")).toBe(45);
  });

  it("whenConvert_givenBothEmpty_thenNull", () => {
    expect(toTotalSeconds("", "")).toBeNull();
  });

  it("whenConvert_givenZeroes_thenZero", () => {
    expect(toTotalSeconds("0", "0")).toBe(0);
  });
});

describe("toRecipePayload", () => {
  it("whenConvert_givenFilledForm_thenTrimmedPayloadWithNumbers", () => {
    // Given
    const state = filledState();
    // When
    const payload = toRecipePayload(state);
    // Then
    expect(payload.title).toBe("Crema");
    expect(payload.difficultyId).toBe(1);
    expect(payload.totalTimeMinutes).toBe(30);
    expect(payload.imageUrl).toBeNull();
    expect(payload.ingredients).toEqual([{ rawText: "500 g de calabaza", normalized: null }]);
  });

  it("whenConvert_givenSteps_thenNumberedByListOrderWithParsedMachineFields", () => {
    const payload = toRecipePayload(filledState());

    expect(payload.steps).toEqual([
      { stepNumber: 1, description: "Trocear", jar: null, blade: null, speed: 5, temperature: null, power: null, timeSeconds: 10, ingredientPositions: [] },
      { stepNumber: 2, description: "Cocinar", jar: "Principal", blade: null, speed: null, temperature: 100, power: null, timeSeconds: 1200, ingredientPositions: [] },
    ]);
  });

  it("whenConvert_givenBlankIngredients_thenDiscarded", () => {
    const state = filledState({ ingredients: [{ ...emptyIngredient(), rawText: "  " }, { ...emptyIngredient(), rawText: "sal" }] });

    expect(toRecipePayload(state).ingredients).toEqual([{ rawText: "sal", normalized: null }]);
  });

  it("whenConvert_givenEmptyDifficultyAndTime_thenZeroSoApiRejectsIt", () => {
    const payload = toRecipePayload(filledState({ difficultyId: "", totalTimeMinutes: "" }));

    expect(payload.difficultyId).toBe(0);
    expect(payload.totalTimeMinutes).toBe(0);
  });

  it("whenConvert_givenNoSteps_thenEmptySteps", () => {
    expect(toRecipePayload(filledState({ steps: [] })).steps).toEqual([]);
  });
});

describe("toFormState", () => {
  it("whenConvert_givenDetail_thenTextFieldsAndSplitTime", () => {
    // When
    const state = toFormState(detail());
    // Then
    expect(state.difficultyId).toBe("2");
    expect(state.totalTimeMinutes).toBe("30");
    expect(state.referenceUrl).toBe("https://ejemplo.com/crema");
    expect(state.imageUrl).toBe("");
    expect(state.steps[0]).toEqual(
      expect.objectContaining({ blade: "Picadora", jar: "", speed: "3", power: "", temperature: "90", minutes: "2", seconds: "5" }),
    );
  });

  it("whenRoundTrip_givenDetail_thenPayloadMatchesOriginalData", () => {
    const payload = toRecipePayload(toFormState(detail()));

    expect(payload.steps[0]).toEqual({
      stepNumber: 1,
      description: "Cocinar",
      jar: null,
      blade: "Picadora",
      speed: 3,
      temperature: 90,
      power: null,
      timeSeconds: 125,
      ingredientPositions: [],
    });
    expect(payload.ingredients).toEqual([{ rawText: "sal", normalized: null }]);
  });

  it("whenConvert_givenStepWithoutTime_thenEmptyTimeFields", () => {
    const base = detail();
    const state = toFormState({ ...base, steps: [{ ...base.steps[0], timeSeconds: null }] });

    expect(state.steps[0].minutes).toBe("");
    expect(state.steps[0].seconds).toBe("");
  });
});

describe("step ingredients", () => {
  const onion = { ...emptyIngredient(), rawText: "1 cebolla" };
  const blank = { ...emptyIngredient(), rawText: " " };
  const oil = { ...emptyIngredient(), rawText: "30 ml de aceite" };

  function positionsFor(ingredients: RecipeFormState["ingredients"], ingredientKeys: string[]): number[] {
    const state = filledState({ ingredients, steps: [{ ...emptyStep(), ingredientKeys }] });
    return toRecipePayload(state).steps[0].ingredientPositions;
  }

  it("whenConvert_givenSelectedKeys_thenPositionsInRecipeOrder", () => {
    expect(positionsFor([onion, oil], [oil.key, onion.key])).toEqual([1, 2]);
  });

  it("whenConvert_givenBlankIngredientBefore_thenPositionSkipsIt", () => {
    expect(positionsFor([onion, blank, oil], [oil.key])).toEqual([2]);
  });

  it("whenConvert_givenRemovedOrBlankedIngredient_thenNoLongerLinked", () => {
    expect(positionsFor([blank, oil], [onion.key, blank.key])).toEqual([]);
  });

  it("whenConvert_givenReorderedIngredients_thenStillLinkedToTheSameOne", () => {
    expect(positionsFor(moveIngredient([onion, oil], 0, 1), [onion.key])).toEqual([2]);
  });

  it("whenRoundTrip_givenLinkedStep_thenSamePositions", () => {
    // Given
    const base = detail();
    const pepper = { id: "i2", rawText: "pimienta", normalized: null, position: 2 };
    const linked = { ...base, ingredients: [...base.ingredients, pepper], steps: [{ ...base.steps[0], ingredients: [pepper] }] };
    // When
    const payload = toRecipePayload(toFormState(linked));
    // Then
    expect(payload.steps[0].ingredientPositions).toEqual([2]);
  });

  it("whenToggle_givenUnselectedKey_thenAdded", () => {
    expect(toggleIngredientKey(["a"], "b")).toEqual(["a", "b"]);
  });

  it("whenToggle_givenSelectedKey_thenRemoved", () => {
    expect(toggleIngredientKey(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("keys across server and browser", () => {
  /** Carga el módulo desde cero, como hacen por separado el servidor y el navegador. */
  async function loadModule(window: object | undefined) {
    vi.resetModules();
    vi.stubGlobal("window", window);
    return import("@/lib/recipe-form");
  }

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("whenAddIngredientInBrowser_givenStateFromServer_thenStepLinksUnchanged", async () => {
    // Given
    const base = detail();
    const recipe = { ...base, steps: [{ ...base.steps[0], ingredients: base.ingredients }] };
    const server = await loadModule(undefined);
    const state = server.toFormState(recipe);
    const browser = await loadModule({});
    // When
    const added = { ...browser.emptyIngredient(), rawText: "pimienta" };
    const payload = browser.toRecipePayload({ ...state, ingredients: [...state.ingredients, added] });
    // Then
    expect(payload.steps[0].ingredientPositions).toEqual([1]);
  });
});

describe("emptyFormState", () => {
  it("whenCreate_givenDefaultDifficulty_thenOneEmptyIngredientAndStep", () => {
    const state = emptyFormState(1);

    expect(state.difficultyId).toBe("1");
    expect(state.ingredients).toHaveLength(1);
    expect(state.steps).toHaveLength(1);
  });

  it("whenCreate_givenNoDifficulty_thenEmptyDifficulty", () => {
    expect(emptyFormState(null).difficultyId).toBe("");
  });

  it("whenCreate_givenTwoItems_thenUniqueKeys", () => {
    expect(emptyStep().key).not.toBe(emptyStep().key);
  });
});

describe("moveTarget / moveIngredient / moveStep", () => {
  it("whenMoveTarget_givenEdges_thenNull", () => {
    expect(moveTarget(3, 0, -1)).toBeNull();
    expect(moveTarget(3, 2, 1)).toBeNull();
  });

  it("whenMoveTarget_givenMiddle_thenNeighbour", () => {
    expect(moveTarget(3, 1, 1)).toBe(2);
  });

  it("whenMoveIngredient_givenDown_thenSwappedInNewList", () => {
    const items = [{ ...emptyIngredient(), rawText: "a" }, { ...emptyIngredient(), rawText: "b" }];

    const moved = moveIngredient(items, 0, 1);

    expect(moved.map((item) => item.rawText)).toEqual(["b", "a"]);
    expect(items.map((item) => item.rawText)).toEqual(["a", "b"]);
  });

  it("whenMoveIngredient_givenFirstUp_thenSameList", () => {
    const items = [emptyIngredient()];
    expect(moveIngredient(items, 0, -1)).toBe(items);
  });

  it("whenMoveStep_givenUp_thenSwapped", () => {
    const items = [{ ...emptyStep(), description: "a" }, { ...emptyStep(), description: "b" }];

    expect(moveStep(items, 1, -1).map((item) => item.description)).toEqual(["b", "a"]);
  });

  it("whenMoveStep_givenLastDown_thenSameList", () => {
    const items = [emptyStep(), emptyStep()];
    expect(moveStep(items, 1, 1)).toBe(items);
  });
});
