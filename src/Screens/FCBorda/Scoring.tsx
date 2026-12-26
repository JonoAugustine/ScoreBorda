"use client"

import { useState } from "react"
import {
  BordaIterable,
  Candidate,
  CandidateAction,
  FCBordaAction,
  Feature,
  StageAction,
} from "../../state/fcborda"

type ScoringProps = {
  candidates: Candidate[]
  features: Feature[]
  dispatch: React.Dispatch<FCBordaAction<CandidateAction | StageAction>>
}

/** Shuffles the candidates and takes the first pair, so no pair is skipped. */
function startRound(candidates: Candidate[]) {
  const iterable = new BordaIterable<Candidate>(candidates, true)
  return { iterable, pair: iterable.step() }
}

// TODO option to have features in random order.
// e.g. F1 -> F2 -> F1 -> F4 -> F5 -> F1
export default function Scoring({
  candidates,
  features,
  dispatch,
}: ScoringProps) {
  const [featureIndex, setFeatureIndex] = useState(0)
  const [{ iterable, pair }, setRound] = useState(() => startRound(candidates))
  const [left, right] = pair

  const nextPair = () => {
    if (iterable.hasNext) {
      // next candidate pair
      setRound({ iterable, pair: iterable.step() })
    } else if (featureIndex >= features.length - 1) {
      // if all candidates have scored all features,
      // move to the next stage
      dispatch({ type: "STAGE_NEXT" })
    } else {
      // once all candidates have scored the current feature,
      // move to the next feature
      setFeatureIndex(featureIndex + 1)
      setRound(startRound(candidates))
    }
  }

  const featureScoreUp = (name: string, value: number) =>
    dispatch({
      type: "CANDIDATE_FEATURE_SCORE_UP",
      payload: { name, value },
    })

  const addToLeft = () => {
    featureScoreUp(left.name, 1)
    nextPair()
  }

  const addToRight = () => {
    featureScoreUp(right.name, 1)
    nextPair()
  }

  return (
    <div className="screen scoring">
      <header>
        <h2>
          Candidate Scoring:{" "}
          <span className="main text-no-wrap">
            {features[featureIndex].name}
          </span>
        </h2>
        <p>
          Click which Candidate is prefered for{" "}
          <span className="main text-no-wrap">
            {features[featureIndex].name}
          </span>
          .
        </p>
        <p className="underline">Go with your first instinct.</p>
      </header>
      <section className="calibration-buttons">
        <button onClick={addToLeft}>{left.name}</button>
        <button onClick={addToRight}>{right.name}</button>
      </section>
    </div>
  )
}
