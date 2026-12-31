import { nanoid } from "nanoid"
import { BaseBorda } from "../types"
import { Candidate, Feature } from "./FCBEntities"
import { Round } from "./Round"

export const enum FCBordaStage {
  SETUP = 0,
  CALIBRATION = 1,
  SCORING = 2,
  COMPLETE = 3,
}

export type FCBorda = BaseBorda<FCBordaStage> & {
  features: Feature[]
  candidates: Candidate[]
  /** Progress through the current stage. Unset until its first choice. */
  round?: Round
}

export const DEFAULT_NAME = "New Borda"

export function newBorda(): FCBorda {
  return {
    _id: nanoid(),
    date: new Date(),
    name: DEFAULT_NAME,
    stage: FCBordaStage.SETUP,
    features: [],
    candidates: [],
  }
}

export function testFcBorda(
  size: number = 5,
  stage: FCBordaStage = FCBordaStage.SETUP
): FCBorda {
  "use client"
  const zeroArray = [0]
  while (zeroArray.length < size) {
    zeroArray.push(0)
  }
  const _id = nanoid()
  return {
    _id,
    date: new Date(),
    name: `Test Borda ${_id}`,
    stage,
    features: zeroArray.map((_, i) => ({
      name: `Feature ${i}`,
      weight: 0,
    })),
    candidates: zeroArray.map((_, i) => ({
      name: `Candidate ${i}`,
      score: 0,
    })),
  }
}
