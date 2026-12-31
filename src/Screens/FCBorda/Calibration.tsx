"use client"

import { useState } from "react"
import {
  currentPair,
  FCBordaAction,
  Feature,
  FeatureAction,
  nextPair,
  Round,
  RoundAction,
  StageAction,
  startRound,
} from "../../state/fcborda"
import Choosing from "./Choosing"

type FeatureCalibrationProps = {
  features: Feature[]
  /** Where to pick up from, if some pairs are already answered. */
  savedRound?: Round
  dispatch: React.Dispatch<
    FCBordaAction<FeatureAction | RoundAction | StageAction>
  >
}

export default function Calibration({
  features,
  savedRound,
  dispatch,
}: FeatureCalibrationProps) {
  const [round, setRound] = useState(() => savedRound ?? startRound(features))
  const { pair, total, isLast } = currentPair(round)
  const { number, layout } = round

  const pick = (index: 0 | 1) => {
    dispatch({
      type: "FEATURE_WEIGHT_UP",
      payload: { name: pair[index], value: 1 },
    })
    if (isLast) {
      dispatch({ type: "STAGE_NEXT" })
      return
    }
    const next = nextPair(round)
    setRound(next)
    dispatch({ type: "ROUND_SET", payload: next })
  }

  const restart = () => {
    dispatch({ type: "FEATURE_WEIGHT_CLEAR_ALL" })
    setRound(startRound(features))
  }

  return (
    <Choosing
      status={
        <>
          Calibrate · <span className="hide-phone">Pair </span>
          {number} of {total}
        </>
      }
      // Calibration fills the first half of the bar and scoring the second.
      progress={number / total / 2}
      question="Which matters more to you?"
      names={pair}
      layout={layout}
      onPick={pick}
      onRestart={restart}
      onBack={() => dispatch({ type: "STAGE_FIRST_WITHOUT_RESET" })}
    />
  )
}
