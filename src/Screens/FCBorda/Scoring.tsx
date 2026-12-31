"use client"

import { useState } from "react"
import {
  Candidate,
  CandidateAction,
  currentPair,
  FCBordaAction,
  Feature,
  nextPair,
  Round,
  RoundAction,
  StageAction,
  startRound,
  voteValue,
} from "../../state/fcborda"
import Choosing from "./Choosing"

type ScoringProps = {
  candidates: Candidate[]
  features: Feature[]
  /** Where to pick up from, if some pairs are already answered. */
  savedRound?: Round
  dispatch: React.Dispatch<
    FCBordaAction<CandidateAction | RoundAction | StageAction>
  >
}

// TODO option to have features in random order.
// e.g. F1 -> F2 -> F1 -> F4 -> F5 -> F1
export default function Scoring({
  candidates,
  features,
  savedRound,
  dispatch,
}: ScoringProps) {
  const [round, setRound] = useState(() => savedRound ?? startRound(candidates))
  const { pair, total, isLast } = currentPair(round)
  const { featureIndex, number, layout } = round

  const pick = (index: 0 | 1) => {
    dispatch({
      type: "CANDIDATE_FEATURE_SCORE_UP",
      payload: {
        name: pair[index],
        value: voteValue(features[featureIndex], features),
      },
    })
    if (isLast && featureIndex === features.length - 1) {
      dispatch({ type: "STAGE_NEXT" })
      return
    }
    // once every pair is scored for this feature, start on the next one
    const next = isLast
      ? startRound(candidates, featureIndex + 1)
      : nextPair(round)
    setRound(next)
    dispatch({ type: "ROUND_SET", payload: next })
  }

  const restart = () => {
    dispatch({ type: "CANDIDATE_SCORE_CLEAR_ALL" })
    setRound(startRound(candidates))
  }

  const answered = featureIndex * total + number

  return (
    <Choosing
      status={
        <>
          Score · <span className="hide-phone">Feature </span>
          {featureIndex + 1} of {features.length} ·{" "}
          <span className="hide-phone">Pair </span>
          {number} of {total}
        </>
      }
      progress={0.5 + answered / (features.length * total) / 2}
      question={
        <>
          Which is better for{" "}
          <span className="highlight">{features[featureIndex].name}</span>?
        </>
      }
      names={pair}
      layout={layout}
      onPick={pick}
      onRestart={restart}
      onBack={() => dispatch({ type: "STAGE_FIRST_WITHOUT_RESET" })}
    />
  )
}
