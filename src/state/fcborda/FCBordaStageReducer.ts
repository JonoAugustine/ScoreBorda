import { nanoid } from "nanoid"
import { FCBordaStage, newBorda, type FCBorda } from "./FCBorda"
import { FCBordaAction, StageAction } from "./FCBAction"

export default function stageReducer(
  borda: FCBorda,
  action: FCBordaAction<StageAction, undefined>
): FCBorda {
  switch (action.type) {
    case "STAGE_NEXT":
      return {
        ...borda,
        stage: borda.stage + 1,
        round: undefined,
      }
    case "STAGE_BACK":
      return {
        ...borda,
        stage: borda.stage - 1,
        round: undefined,
      }
    case "STAGE_FIRST_WITH_RESET":
      return newBorda()
    case "STAGE_FIRST_WITHOUT_RESET":
      return {
        ...borda,
        _id: nanoid(),
        date: new Date(),
        round: undefined,
        features: borda.features.map((f) => ({ ...f, weight: 0 })),
        candidates: borda.candidates.map((c) => ({
          ...c,
          featureScores: undefined,
          score: 0,
        })),
        stage: FCBordaStage.SETUP,
      }
    default:
      throw Error(`Unknown action type: ${action.type}`)
  }
}
