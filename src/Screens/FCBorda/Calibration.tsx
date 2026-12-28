"use client"

import { useState } from "react"
import {
  FCBordaAction,
  Feature,
  FeatureAction,
  nextPair,
  StageAction,
  startRound,
} from "../../state/fcborda"
import Choosing from "./Choosing"

type FeatureCalibrationProps = {
  features: Feature[]
  dispatch: React.Dispatch<FCBordaAction<FeatureAction | StageAction>>
}

export default function Calibration({
  features,
  dispatch,
}: FeatureCalibrationProps) {
  const [round, setRound] = useState(() => startRound(features))
  const { iterable, pair, layout, number, total } = round

  const pick = (index: 0 | 1) => {
    dispatch({
      type: "FEATURE_WEIGHT_UP",
      payload: { name: pair[index].name, value: 1 },
    })
    if (iterable.hasNext) setRound(nextPair(iterable))
    else dispatch({ type: "STAGE_NEXT" })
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
      names={[pair[0].name, pair[1].name]}
      layout={layout}
      onPick={pick}
      onRestart={restart}
      onBack={() => dispatch({ type: "STAGE_FIRST_WITHOUT_RESET" })}
    />
  )
}
