"use client"

import { useState } from "react"
import {
  Candidate,
  CandidateAction,
  FCBordaAction,
  Feature,
  nextPair,
  StageAction,
  startRound,
  voteValue,
} from "../../state/fcborda"
import Choosing from "./Choosing"

type ScoringProps = {
  candidates: Candidate[]
  features: Feature[]
  dispatch: React.Dispatch<FCBordaAction<CandidateAction | StageAction>>
}

// TODO option to have features in random order.
// e.g. F1 -> F2 -> F1 -> F4 -> F5 -> F1
export default function Scoring({
  candidates,
  features,
  dispatch,
}: ScoringProps) {
  const [featureIndex, setFeatureIndex] = useState(0)
  const [round, setRound] = useState(() => startRound(candidates))
  const { iterable, pair, layout, number, total } = round

  const pick = (index: 0 | 1) => {
    dispatch({
      type: "CANDIDATE_FEATURE_SCORE_UP",
      payload: {
        name: pair[index].name,
        value: voteValue(features[featureIndex], features),
      },
    })
    if (iterable.hasNext) {
      setRound(nextPair(iterable))
    } else if (featureIndex < features.length - 1) {
      // every pair is scored for this feature, so start on the next one
      setFeatureIndex(featureIndex + 1)
      setRound(startRound(candidates))
    } else {
      dispatch({ type: "STAGE_NEXT" })
    }
  }

  const restart = () => {
    dispatch({ type: "CANDIDATE_SCORE_CLEAR_ALL" })
    setFeatureIndex(0)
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
      names={[pair[0].name, pair[1].name]}
      layout={layout}
      onPick={pick}
      onRestart={restart}
      onBack={() => dispatch({ type: "STAGE_FIRST_WITHOUT_RESET" })}
    />
  )
}
