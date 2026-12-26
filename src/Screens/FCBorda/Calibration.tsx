import { useState } from "react"
import {
  FCBordaAction,
  BordaIterable,
  Feature,
  FeatureAction,
  StageAction,
} from "../../state/fcborda"

type FeatureCalibrationProps = {
  features: Feature[]
  dispatch: React.Dispatch<FCBordaAction<FeatureAction | StageAction>>
}

/** Shuffles the features and takes the first pair, so no pair shows twice. */
function startRound(features: Feature[]) {
  const iterable = new BordaIterable<Feature>(features, true)
  return { iterable, pair: iterable.step() }
}

export default function Calibration({
  features,
  dispatch,
}: FeatureCalibrationProps) {
  const [{ iterable, pair }, setRound] = useState(() => startRound(features))
  const [left, right] = pair

  const nextPair = () => {
    if (iterable.hasNext) {
      setRound({ iterable, pair: iterable.step() })
    } else {
      dispatch({ type: "STAGE_NEXT" })
    }
  }

  const featureWeightUp = (name: string, value: number) =>
    dispatch({
      type: "FEATURE_WEIGHT_UP",
      payload: { name, value },
    })

  const addToLeft = () => {
    featureWeightUp(left.name, 1)
    nextPair()
  }

  const addToRight = () => {
    featureWeightUp(right.name, 1)
    nextPair()
  }

  const restart = () => {
    dispatch({ type: "FEATURE_WEIGHT_CLEAR_ALL" })
    setRound(startRound(features))
  }

  const backToSetup = () => {
    dispatch({ type: "FEATURE_WEIGHT_CLEAR_ALL" })
    dispatch({ type: "STAGE_BACK" })
  }

  return (
    <div className="screen calibration">
      <header>
        <h2>Feature Calibration</h2>
        <p>Click which feature is more important to you.</p>
        <p className="underline">Go with your first instinct.</p>
      </header>
      <section className="calibration-buttons">
        <button onClick={addToLeft}>{left.name}</button>
        <button onClick={addToRight}>{right.name}</button>
      </section>
      <div className="progress-buttons">
        <button
          onClick={backToSetup}
          style={{ alignSelf: "flex-start" }}
          className="warn"
        >
          Back to Setup
        </button>
        <button
          onClick={restart}
          style={{ alignSelf: "flex-start" }}
          className="invert"
        >
          Restart
        </button>
      </div>
    </div>
  )
}
