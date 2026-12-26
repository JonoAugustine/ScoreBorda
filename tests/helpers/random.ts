import { vi } from "vitest"

/** mulberry32: a tiny PRNG, so the same seed always gives the same shuffle. */
export function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Replaces Math.random with a seeded sequence until mocks are restored. */
export function seedRandom(seed: number) {
  return vi.spyOn(Math, "random").mockImplementation(seeded(seed))
}
