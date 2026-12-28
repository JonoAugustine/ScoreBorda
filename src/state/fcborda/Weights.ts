import { Feature } from "./FCBEntities"

/**
 * What one scoring vote on a feature is worth: 1 plus the feature's share of
 * all calibration votes. A feature with 30% of them makes each vote count 130%.
 *
 * The value is multiplied by the number of calibration votes, so 3 of 10 votes
 * gives 13 where a plain vote is 10. Every vote in a borda is scaled alike, so
 * rankings and shares are the same, and whole numbers keep ties exact.
 */
export function voteValue(feature: Feature, features: Feature[]): number {
  const votes = features.reduce((sum, f) => sum + f.weight, 0)
  return votes ? votes + feature.weight : 1
}
