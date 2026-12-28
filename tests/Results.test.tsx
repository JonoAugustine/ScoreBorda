import Complete from "@/Screens/FCBorda/Complete"
import { choiceCount, FCBordaStage, rankResults } from "@/state/fcborda"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { deepFreeze, makeBorda } from "./helpers/borda"

const scored = (scores: Record<string, number>) =>
  deepFreeze(Object.entries(scores).map(([name, score]) => ({ name, score })))

describe("rankResults", () => {
  it("orders by score, with shares and gaps", () => {
    const results = rankResults(scored({ Condo: 1, Apartment: 7, Rowhouse: 2 }))
    expect(results).toEqual([
      {
        name: "Apartment",
        rank: 1,
        share: 70,
        gap: { size: 5 / 6, isClear: true },
      },
      {
        name: "Rowhouse",
        rank: 2,
        share: 20,
        gap: { size: 1 / 6, isClear: false },
      },
      { name: "Condo", rank: 3, share: 10, gap: undefined },
    ])
  })

  it("shares a rank between ties and never calls a tie a lead", () => {
    const results = rankResults(scored({ B: 2, C: 0, A: 2 }))
    expect(results.map((r) => [r.name, r.rank])).toEqual([
      ["A", 1],
      ["B", 1],
      ["C", 3],
    ])
    expect(results[0].gap).toEqual({ size: 0, isClear: false })
  })

  it("handles everyone tied, and no points at all", () => {
    for (const score of [3, 0]) {
      const results = rankResults(scored({ A: score, B: score }))
      expect(results[0].gap).toEqual({ size: 0, isClear: false })
      expect(results.map((r) => r.rank)).toEqual([1, 1])
      expect(results.map((r) => r.share)).toEqual(score ? [50, 50] : [0, 0])
    }
  })

  it("judges gaps the same way whatever a point is worth", () => {
    const clear = (by: number) =>
      rankResults(scored({ A: 7 * by, B: 2 * by, C: by })).map(
        (r) => r.gap?.isClear
      )
    expect(clear(1)).toEqual(clear(10))
  })
})

it("counts the choices in a whole borda", () => {
  expect(choiceCount(4, 3)).toBe(18)
  expect(choiceCount(2, 2)).toBe(3)
})

describe("Results screen", () => {
  afterEach(cleanup)

  it("shows numbers only on request, and as shares of all points", () => {
    const borda = makeBorda(undefined, undefined, FCBordaStage.COMPLETE)
    borda.candidates = scored({ Apartment: 7, Rowhouse: 2, Condo: 1 })
    borda.features = borda.features.map((f) => ({ ...f, weight: 8642 }))
    render(<Complete borda={deepFreeze(borda)} dispatch={() => {}} />)

    const shares = () => document.querySelectorAll(".results-share")
    expect(screen.getByText("Clear lead")).toBeTruthy()
    expect(screen.getByText("Close call")).toBeTruthy()
    expect(shares()).toHaveLength(0)
    expect(document.body.textContent).not.toContain("%")

    fireEvent.click(screen.getByText("See exactly how they did"))
    expect([...shares()].map((s) => s.textContent)).toEqual([
      "70%",
      "20%",
      "10%",
    ])
    expect(document.body.textContent).not.toContain("8642")

    fireEvent.click(screen.getByText("Hide the numbers"))
    expect(shares()).toHaveLength(0)
  })
})
