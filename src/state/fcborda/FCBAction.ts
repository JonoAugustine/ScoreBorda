export type FeatureAction =
  | "FEATURE_NEW"
  | "FEATURE_REMOVE"
  | "FEATURE_WEIGHT_UP"
  | "FEATURE_WEIGHT_CLEAR_ALL"

export type CandidateAction =
  | "CANDIDATE_NEW"
  | "CANDIDATE_REMOVE"
  | "CANDIDATE_FEATURE_SCORE_UP"
  | "CANDIDATE_SCORE_CLEAR_ALL"

export type StageAction =
  | "STAGE_NEXT"
  | "STAGE_BACK"
  | "STAGE_FIRST_WITH_RESET"
  | "STAGE_FIRST_WITHOUT_RESET"

export type RoundAction = "ROUND_SET"

export type NameAction = "NAME_SET"

export type FCBordaActionType =
  FeatureAction | CandidateAction | StageAction | RoundAction | NameAction

export type FCBordaAction<
  T extends FCBordaActionType = FCBordaActionType,
  P = any,
> = {
  type: T
  payload?: P
}
