import { voteValue } from "@/state/fcborda"
import { describe, expect, it } from "vitest"

const features = (votes: Record<string, number>) =>
  Object.entries(votes).map(([name, weight]) => ({ name, weight }))

/** Each feature's vote as a multiple of a plain, unweighted vote. */
const multipliers = (votes: Record<string, number>) => {
  const all = features(votes)
  const total = all.reduce((sum, f) => sum + f.weight, 0)
  return Object.fromEntries(all.map((f) => [f.name, voteValue(f, all) / total]))
}

describe("voteValue", () => {
  it("counts a vote on a feature with 30% of calibration as 130%", () => {
    expect(multipliers({ red: 3, blue: 5, yellow: 2 })).toEqual({
      red: 1.3,
      blue: 1.5,
      yellow: 1.2,
    })
  })

  it("depends on the share of votes, not the count", () => {
    expect(multipliers({ red: 30, blue: 50, yellow: 20 })).toEqual(
      multipliers({ red: 3, blue: 5, yellow: 2 })
    )
  })

  it("keeps a feature that won nothing at 100%, and tops out at 200%", () => {
    expect(multipliers({ red: 1, blue: 0 })).toEqual({ red: 2, blue: 1 })
  })

  it("is always a whole number, so ties stay exact", () => {
    const all = features({ red: 1, blue: 1, yellow: 1 })
    expect(all.map((f) => voteValue(f, all))).toEqual([4, 4, 4])
  })

  it("counts every vote as one when nothing was calibrated", () => {
    const all = features({ red: 0, blue: 0 })
    expect(all.map((f) => voteValue(f, all))).toEqual([1, 1])
  })
})
