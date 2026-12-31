"use client"

import { Calibration, Complete, EntitySetup, Scoring } from "@/Screens/FCBorda"
import {
  FCBorda,
  FCBordaAction,
  FCBordaCtx,
  FCBordaDispatchCtx,
  FCBordaStage,
} from "@/state/fcborda"
import { Dispatch, useContext } from "react"

export default function BordaPage() {
  const borda = useContext(FCBordaCtx)!
  const dispatch: Dispatch<FCBordaAction> = useContext(FCBordaDispatchCtx)!

  return ScreenController(borda, dispatch)
}

/** Renders the appropriate borda screen based on the state. */
function ScreenController(
  borda: FCBorda,
  dispatch: React.Dispatch<FCBordaAction>
) {
  const back = () => dispatch({ type: "STAGE_BACK" })

  switch (borda.stage) {
    case FCBordaStage.CALIBRATION:
      return (
        <Calibration
          features={borda.features}
          savedRound={borda.round}
          dispatch={dispatch}
        />
      )
    case FCBordaStage.SCORING:
      return (
        <Scoring
          features={borda.features}
          candidates={borda.candidates}
          savedRound={borda.round}
          dispatch={dispatch}
        />
      )
    case FCBordaStage.COMPLETE:
      return <Complete borda={borda} dispatch={dispatch} />
    case FCBordaStage.SETUP:
      return (
        <EntitySetup
          name={borda.name}
          features={borda.features}
          candidates={borda.candidates}
          dispatch={dispatch}
        />
      )
    default:
      return (
        <main className="status-screen">
          <h1>Unknown state: {borda.stage}</h1>
          <button className="button" onClick={back}>
            back
          </button>
          <button
            className="button"
            onClick={() => dispatch({ type: "STAGE_FIRST_WITH_RESET" })}
          >
            Feature & Candidate Setup
          </button>
        </main>
      )
  }
}
