import { BordaIterable, shuffleArray } from "@/state/fcborda"
import { describe, expect, it } from "vitest"
import { allPairs, pairKey } from "./helpers/borda"
import { seedRandom } from "./helpers/random"

const names = (n: number) => Array.from({ length: n }, (_, i) => `item ${i}`)

function drain(iterable: BordaIterable<string>): [string, string][] {
  const pairs: [string, string][] = []
  while (iterable.hasNext) pairs.push(iterable.step())
  return pairs
}

describe("BordaIterable", () => {
  it("walks pairs in a fixed order when it does not shuffle", () => {
    expect(drain(new BordaIterable(["A", "B", "C", "D"]))).toEqual([
      ["A", "B"],
      ["A", "C"],
      ["A", "D"],
      ["B", "C"],
      ["B", "D"],
      ["C", "D"],
    ])
  })

  it.each([2, 3, 4, 5, 10])("shows every pair of %i items once", (n) => {
    seedRandom(n)
    const iterable = new BordaIterable(names(n), true)
    expect(iterable.totalSteps).toBe((n * (n - 1)) / 2)

    const seen = drain(iterable).map(([a, b]) => pairKey(a, b))
    expect(seen.sort()).toEqual(allPairs(names(n)))
  })

  it("counts down the steps that remain", () => {
    const iterable = new BordaIterable(["A", "B", "C"])
    const remaining = [iterable.stepsRemaining]
    while (iterable.hasNext) {
      iterable.step()
      remaining.push(iterable.stepsRemaining)
    }
    expect(remaining).toEqual([3, 2, 1, 0])
  })

  it.each([0, 1])("has nothing to compare with %i items", (n) => {
    const iterable = new BordaIterable(names(n))
    expect(iterable.hasNext).toBe(false)
    expect(iterable.totalSteps).toBe(0)
    expect(() => iterable.step()).toThrow("No more pairs to compare")
  })

  it("throws when stepped past the last pair", () => {
    const iterable = new BordaIterable(["A", "B"])
    iterable.step()
    expect(() => iterable.step()).toThrow("No more pairs to compare")
  })

  it("never reorders the array it was given", () => {
    seedRandom(1)
    const items = Object.freeze(names(6)) as string[]
    expect(() => new BordaIterable(items, true)).not.toThrow()
  })
})

describe("shuffleArray", () => {
  it("keeps every item", () => {
    seedRandom(7)
    expect(shuffleArray(names(8)).sort()).toEqual(names(8))
  })

  it("repeats for the same seed and differs for another", () => {
    seedRandom(1)
    const first = shuffleArray(names(8))
    seedRandom(1)
    expect(shuffleArray(names(8))).toEqual(first)
    seedRandom(2)
    expect(shuffleArray(names(8))).not.toEqual(first)
  })

  it("can move an item into every position", () => {
    seedRandom(3)
    const landed = new Set<number>()
    for (let i = 0; i < 200; i++) {
      landed.add(shuffleArray(names(4)).indexOf("item 0"))
    }
    expect([...landed].sort()).toEqual([0, 1, 2, 3])
  })
})
