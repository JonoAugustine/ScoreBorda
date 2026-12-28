import { FCBordaAction, fcBordaReducer, FCBordaStage } from "@/state/fcborda"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { deepFreeze, makeBorda } from "./helpers/borda"

/** Applies actions in order to frozen state, so a mutating reducer throws. */
const run = (
  borda: ReturnType<typeof makeBorda>,
  ...actions: FCBordaAction[]
) =>
  actions.reduce(
    (state, action) => deepFreeze(fcBordaReducer(state, action)),
    deepFreeze(borda)
  )

beforeEach(() => {
  vi.spyOn(console, "debug").mockImplementation(() => {})
})

describe("features", () => {
  it("adds to the end and removes by name", () => {
    const borda = run(
      makeBorda(["Price"]),
      { type: "FEATURE_NEW", payload: { name: "Light", weight: 0 } },
      { type: "FEATURE_NEW", payload: { name: "Space", weight: 0 } },
      { type: "FEATURE_REMOVE", payload: "Light" }
    )
    expect(borda.features.map((f) => f.name)).toEqual(["Price", "Space"])
  })

  it("weighs only the named feature", () => {
    const up = {
      type: "FEATURE_WEIGHT_UP",
      payload: { name: "Commute", value: 1 },
    } as const
    const borda = run(makeBorda(), up, up)
    expect(borda.features.map((f) => f.weight)).toEqual([0, 2, 0])
  })

  it("clears every weight and leaves candidates alone", () => {
    const borda = run(
      makeBorda(),
      { type: "FEATURE_WEIGHT_UP", payload: { name: "Price", value: 3 } },
      {
        type: "CANDIDATE_FEATURE_SCORE_UP",
        payload: { name: "Condo", value: 1 },
      },
      { type: "FEATURE_WEIGHT_CLEAR_ALL" }
    )
    expect(borda.features.map((f) => f.weight)).toEqual([0, 0, 0])
    expect(borda.candidates.map((c) => c.score)).toEqual([0, 0, 1])
  })
})

describe("candidates", () => {
  it("adds to the end and removes by name", () => {
    const borda = run(
      makeBorda([], ["Condo"]),
      { type: "CANDIDATE_NEW", payload: { name: "Loft", score: 0 } },
      { type: "CANDIDATE_REMOVE", payload: "Condo" }
    )
    expect(borda.candidates).toEqual([{ name: "Loft", score: 0 }])
  })

  it("scores only the named candidate", () => {
    const borda = run(makeBorda(), {
      type: "CANDIDATE_FEATURE_SCORE_UP",
      payload: { name: "Rowhouse", value: 2 },
    })
    expect(borda.candidates.map((c) => c.score)).toEqual([0, 2, 0])
  })
})

it("clears every score and leaves features alone", () => {
  const borda = run(
    makeBorda(),
    { type: "FEATURE_WEIGHT_UP", payload: { name: "Price", value: 3 } },
    {
      type: "CANDIDATE_FEATURE_SCORE_UP",
      payload: { name: "Condo", value: 1 },
    },
    { type: "CANDIDATE_SCORE_CLEAR_ALL" }
  )
  expect(borda.candidates.map((c) => c.score)).toEqual([0, 0, 0])
  expect(borda.features.map((f) => f.weight)).toEqual([3, 0, 0])
})

describe("stages", () => {
  it("runs setup, calibration, scoring, complete, and steps back", () => {
    let borda = makeBorda()
    const seen = [borda.stage]
    for (let i = 0; i < 3; i++) {
      borda = run(borda, { type: "STAGE_NEXT" })
      seen.push(borda.stage)
    }
    expect(seen).toEqual([
      FCBordaStage.SETUP,
      FCBordaStage.CALIBRATION,
      FCBordaStage.SCORING,
      FCBordaStage.COMPLETE,
    ])
    expect(run(borda, { type: "STAGE_BACK" }).stage).toBe(FCBordaStage.SCORING)
  })

  const finished = () =>
    run(
      makeBorda(undefined, undefined, FCBordaStage.COMPLETE),
      { type: "FEATURE_WEIGHT_UP", payload: { name: "Price", value: 2 } },
      {
        type: "CANDIDATE_FEATURE_SCORE_UP",
        payload: { name: "Condo", value: 2 },
      }
    )

  it("starts over with new settings by emptying both lists", () => {
    const borda = run(finished(), { type: "STAGE_FIRST_WITH_RESET" })
    expect(borda).toMatchObject({
      stage: FCBordaStage.SETUP,
      features: [],
      candidates: [],
    })
  })

  it("starts over with the same settings by zeroing weights and scores", () => {
    const borda = run(finished(), { type: "STAGE_FIRST_WITHOUT_RESET" })
    expect(borda.stage).toBe(FCBordaStage.SETUP)
    expect(borda._id).not.toBe("test-borda")
    expect(borda.name).toBe("Place to live")
    expect(borda.features).toEqual(makeBorda().features)
    expect(borda.candidates).toMatchObject(makeBorda().candidates)
  })
})

it("rejects unknown actions in every group", () => {
  for (const type of ["NOPE", "FEATURE_NOPE", "CANDIDATE_NOPE", "STAGE_NOPE"]) {
    expect(() => run(makeBorda(), { type } as any)).toThrow(
      "Unknown action type"
    )
  }
})
