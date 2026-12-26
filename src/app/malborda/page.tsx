"use client"

import {
  AnimeListCacheProvider,
  MalBorda,
  MalBordaCtx,
  MalBordaDispatchCtx,
  MalBordaStage,
  MalUserCtx,
} from "@/state/malborda"
import { redirect } from "next/navigation"
import { useContext } from "react"
import { LoadingScreen } from "@/components/LoadingScreen"
import { MalBordaSetup } from "@/Screens/MALBorda"

export default function MalBordaPage() {
  const { user, loading } = useContext(MalUserCtx)
  const borda = useContext(MalBordaCtx)

  if (loading) return <LoadingScreen />

  if (!user) return redirect("/malborda/auth")

  return (
    <AnimeListCacheProvider>
      <ScreenController borda={borda} />
    </AnimeListCacheProvider>
  )
}

function ScreenController({ borda }: { borda: MalBorda }) {
  const dispatch = useContext(MalBordaDispatchCtx)
  const back = () => dispatch({ type: "STAGE_BACK" })

  switch (borda.stage) {
    case MalBordaStage.SETUP:
      return <MalBordaSetup />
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
            Setup
          </button>
        </main>
      )
  }
}
