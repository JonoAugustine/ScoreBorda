import { Candidate } from "./FCBEntities"

export type Gap = {
  /** This gap as a fraction of the distance from first place to last. */
  size: number
  isClear: boolean
}

export type Result = {
  name: string
  /** Position from 1. Tied candidates share a rank. */
  rank: number
  /** Percentage of all points awarded, rounded. */
  share: number
  /** Distance to the next candidate. Undefined for the last one. */
  gap?: Gap
}

/** A gap is a clear lead from this fraction of the best possible score. */
const CLEAR_LEAD = 0.2

/** How many pairs a set of this size makes. */
const pairsOf = (size: number) => (size * (size - 1)) / 2

/** How many choices a whole borda asks for: calibration, then scoring. */
export function choiceCount(features: number, candidates: number): number {
  return pairsOf(features) + features * pairsOf(candidates)
}

export function rankResults(candidates: Candidate[]): Result[] {
  const sorted = [...candidates].sort(
    (a, b) => b.score - a.score || a.name.localeCompare(b.name)
  )
  const total = sorted.reduce((sum, c) => sum + c.score, 0)
  const spread = sorted.length
    ? sorted[0].score - sorted[sorted.length - 1].score
    : 0
  // Winning every pair earns 2/n of all points, whatever each point is worth.
  const best = (2 * total) / sorted.length

  return sorted.map(({ name, score }, i) => {
    const next = sorted[i + 1]
    const distance = next && score - next.score
    return {
      name,
      rank: sorted.findIndex((c) => c.score === score) + 1,
      share: total ? Math.round((score / total) * 100) : 0,
      gap: next && {
        size: spread ? distance / spread : 0,
        isClear: distance > 0 && distance >= best * CLEAR_LEAD,
      },
    }
  })
}
