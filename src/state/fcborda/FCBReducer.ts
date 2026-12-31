import { BordaReducerType } from "../types"
import candidateReducer from "./CandidateReducer"
import {
  CandidateAction,
  FCBordaAction,
  FeatureAction,
  StageAction,
} from "./FCBAction"
import { type FCBorda } from "./FCBorda"
import stageReducer from "./FCBordaStageReducer"
import featureReducer from "./FeatureReducer"

function progressReducer(borda: FCBorda, action: FCBordaAction): FCBorda {
  switch (action.type) {
    case "ROUND_SET":
      return { ...borda, round: action.payload }
    case "NAME_SET":
      return { ...borda, name: action.payload }
    default:
      throw Error(`Unknown action type: ${action.type}`)
  }
}

export const fcBordaReducer: BordaReducerType<FCBorda, FCBordaAction> = (
  borda: FCBorda,
  action: FCBordaAction
): FCBorda => {
  switch (action.type.split("_")[0]) {
    case "FEATURE":
      return featureReducer(borda, action as FCBordaAction<FeatureAction>)
    case "CANDIDATE":
      return candidateReducer(borda, action as FCBordaAction<CandidateAction>)
    case "STAGE":
      return stageReducer(borda, action as FCBordaAction<StageAction>)
    case "ROUND":
    case "NAME":
      return progressReducer(borda, action)
    default:
      throw Error(`Unknown action type: ${action.type}`)
  }
}
