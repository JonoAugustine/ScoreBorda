"use client"

import { LoadingScreen } from "@/components"
import { BordaProvider, useIsHydrated } from "@/state"
import {
  FCBorda,
  FCBordaAction,
  FCBordaCtx,
  FCBordaDispatchCtx,
  fcBordaReducer,
  FCBordaStage,
  loadCurrentBorda,
  newBorda,
  storeCurrentBorda,
  testFcBorda,
} from "@/state/fcborda"
import { PropsWithChildren, useContext, useEffect, useState } from "react"

/** Stores the borda after every change, so a reload picks up where it was. */
function Autosave() {
  const borda = useContext(FCBordaCtx)
  useEffect(() => void storeCurrentBorda(borda), [borda])
  return null
}

const firstBorda = () =>
  process.env.NODE_ENV === "development" ? testFcBorda(4) : newBorda()

function ResumedBorda({ children }: PropsWithChildren) {
  const [borda] = useState(() => loadCurrentBorda() ?? firstBorda())

  return (
    <BordaProvider<FCBorda, FCBordaStage, FCBordaAction>
      default={borda}
      bordaContext={FCBordaCtx}
      dispatchContext={FCBordaDispatchCtx}
      reducer={fcBordaReducer}
    >
      <Autosave />
      {children}
    </BordaProvider>
  )
}

export default function FCBordaLayout({ children }: PropsWithChildren) {
  // The server cannot see what this browser has stored.
  if (!useIsHydrated()) return <LoadingScreen title="Loading your borda" />
  return <ResumedBorda>{children}</ResumedBorda>
}
