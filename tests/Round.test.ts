import { currentPair, nextPair, startRound } from "@/state/fcborda"
import { describe, expect, it } from "vitest"
import { allPairs, pairKey } from "./helpers/borda"
import { seedRandom } from "./helpers/random"

const ITEMS = ["A", "B", "C", "D"]

const start = (items: string[]) => startRound(items.map((name) => ({ name })))

function play(items: string[]) {
  const shown = []
  let round = start(items)
  while (true) {
    const { pair, total, isLast } = currentPair(round)
    shown.push({ pair, total, number: round.number, layout: round.layout })
    if (isLast) return shown
    round = nextPair(round)
  }
}

describe("rounds", () => {
  it("numbers every pair once, from 1 to the total", () => {
    seedRandom(1)
    const rounds = play(ITEMS)
    expect(rounds.map((r) => r.number)).toEqual([1, 2, 3, 4, 5, 6])
    expect(rounds.every((r) => r.total === 6)).toBe(true)
    expect(rounds.map((r) => pairKey(...r.pair)).sort()).toEqual(
      allPairs(ITEMS)
    )
  })

  it("gives no item or layout an edge from position", () => {
    seedRandom(1)
    const games = 500
    const first: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
    const stackedFirst: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 }
    let stacked = 0
    for (let i = 0; i < games; i++) {
      for (const { pair, layout } of play(ITEMS)) {
        first[pair[0]]++
        if (layout === "stacked") {
          stacked++
          stackedFirst[pair[0]]++
        }
      }
    }
    // Seeded, so these are fixed numbers. The margin only documents "about even".
    for (const item of ITEMS) {
      expect(first[item] / (games * 3)).toBeCloseTo(0.5, 1)
      expect(stackedFirst[item] / stacked).toBeCloseTo(0.25, 1)
    }
    expect(stacked / (games * 6)).toBeCloseTo(0.5, 1)
  })

  it("moves a repeated item between slots within one round", () => {
    // Without a flip per pair, the first item would hold one slot throughout.
    seedRandom(2)
    const [held] = currentPair(start(ITEMS)).pair
    const slots = new Set<number>()
    for (let i = 0; i < 20; i++) {
      for (const { pair } of play(ITEMS)) {
        if (pair.includes(held)) slots.add(pair.indexOf(held))
      }
    }
    expect(slots).toEqual(new Set([0, 1]))
  })
})
