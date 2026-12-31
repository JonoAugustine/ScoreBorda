import {
  deleteResults,
  FCBorda,
  FCBordaStage,
  loadCurrentBorda,
  loadResults,
  saveResults,
  startRound,
  storeCurrentBorda,
} from "@/state/fcborda"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { makeBorda } from "./helpers/borda"

beforeEach(() => localStorage.clear())

const at = (stage: FCBordaStage): FCBorda => ({
  ...makeBorda(undefined, undefined, stage),
  date: new Date("2026-01-02T03:04:05Z"),
})

const scoring = (): FCBorda => {
  const borda = at(FCBordaStage.SCORING)
  return { ...borda, round: startRound(borda.candidates, 2) }
}

describe("the current borda", () => {
  it("comes back exactly as it was stored", () => {
    for (const borda of [at(FCBordaStage.SETUP), scoring()]) {
      expect(storeCurrentBorda(borda)).toBe(true)
      expect(loadCurrentBorda()).toEqual(borda)
    }
  })

  it("is nothing when nothing is stored", () => {
    expect(loadCurrentBorda()).toBeUndefined()
  })

  it("is refused when it does not hold together", () => {
    const good = scoring()
    const round = good.round!
    const bad: Record<string, unknown> = {
      "not a borda": "hello",
      "unknown stage": { ...good, stage: 9 },
      "missing list": { ...good, features: undefined },
      "score that is not a number": {
        ...good,
        candidates: good.candidates.map((c) => ({ ...c, score: "1" })),
      },
      "too few to compare": { ...good, candidates: [], round: undefined },
      "repeated name": {
        ...good,
        candidates: [...good.candidates, good.candidates[0]],
      },
      "pair past the end": { ...good, round: { ...round, number: 4 } },
      "feature past the end": { ...good, round: { ...round, featureIndex: 3 } },
      "stranger in the round": {
        ...good,
        round: { ...round, order: ["Apartment", "Condo", "Tent"] },
      },
    }
    for (const [why, borda] of Object.entries(bad)) {
      storeCurrentBorda(borda as FCBorda)
      expect(loadCurrentBorda(), why).toBeUndefined()
    }
  })

  it("is ignored when it is not JSON or is from another version", () => {
    storeCurrentBorda(scoring())
    const [key] = Object.keys(localStorage)
    const stored = JSON.parse(localStorage.getItem(key)!)
    localStorage.setItem(key, JSON.stringify({ ...stored, version: 99 }))
    expect(loadCurrentBorda()).toBeUndefined()
    localStorage.setItem(key, "{oops")
    expect(loadCurrentBorda()).toBeUndefined()
  })

  it("survives blocked storage", () => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError")
    }
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked)
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked)
    expect(storeCurrentBorda(scoring())).toBe(false)
    expect(saveResults(at(FCBordaStage.COMPLETE))).toBe(false)
    expect(loadCurrentBorda()).toBeUndefined()
    expect(loadResults()).toEqual([])
  })
})

describe("saved results", () => {
  const finished = (_id: string): FCBorda => ({
    ...at(FCBordaStage.COMPLETE),
    _id,
  })
  const ids = () => loadResults().map((b) => b._id)

  it("lists the newest first and deletes one at a time", () => {
    for (const id of ["a", "b", "c"]) saveResults(finished(id))
    expect(ids()).toEqual(["c", "b", "a"])
    deleteResults("b")
    expect(ids()).toEqual(["c", "a"])
  })

  it("keeps one copy of a borda saved twice", () => {
    saveResults(finished("a"))
    saveResults(finished("a"))
    expect(ids()).toEqual(["a"])
  })

  it("stays apart from the current borda", () => {
    saveResults(finished("a"))
    storeCurrentBorda(scoring())
    expect(ids()).toEqual(["a"])
    expect(loadCurrentBorda()?.stage).toBe(FCBordaStage.SCORING)
  })
})
