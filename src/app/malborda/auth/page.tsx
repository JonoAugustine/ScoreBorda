"use client"

import {
  generateCodeVerifier,
  generateMalAuthUrl,
  loadCodeVerifier,
  malLogin,
  saveCodeVerifier,
  saveIdToken,
} from "@/mal/frontend"
import { MalUserCtx, MalUserDispatchCtx } from "@/state/malborda"
import Link from "next/link"
import { redirect, RedirectType, useSearchParams } from "next/navigation"
import { useContext, useEffect, useState } from "react"
import { ErrorScreen, LoadingScreen } from "@/components/LoadingScreen"

export default function MalAuth() {
  const user = useContext(MalUserCtx)
  const [loading, setLoading] = useState(true)
  const [verifier, setVerifier] = useState<string | undefined>(undefined)
  const searchParams = useSearchParams()
  const code = searchParams.get("code")

  useEffect(() => {
    setVerifier(loadCodeVerifier())
    setLoading(false)
  }, [setVerifier, setLoading])

  if (loading || user.loading) return <LoadingScreen />

  if (user.user) {
    return redirect(window.location.origin + "/malborda", RedirectType.push)
  }

  return code && verifier ? (
    <MalAuthCallback code={code} verifier={verifier} />
  ) : (
    <MalLogin />
  )
}

function MalLogin() {
  const [authurl, setAuthUrl] = useState<string | undefined>(undefined)

  useEffect(() => {
    const verifier = generateCodeVerifier()
    saveCodeVerifier(verifier)
    const url = generateMalAuthUrl(verifier, `${location.origin}/malborda/auth`)
    setAuthUrl(url)
  }, [setAuthUrl])

  return (
    <main className="sign-in">
      <section>
        <p className="eyebrow">MAL Borda</p>
        <h1>Sign in with MyAnimeList</h1>
        <p>
          ScoreBorda reads your anime list so you can rank the shows on it, two
          at a time. It never changes your list.
        </p>
        <a href={authurl} className="button primary">
          Sign in to MyAnimeList
        </a>
        <Link href="/borda">Use Classic Borda instead</Link>
      </section>
    </main>
  )
}

function MalAuthCallback({
  code,
  verifier,
}: {
  code: string
  verifier: string
}) {
  const userCtx = useContext(MalUserCtx)
  const userDispatch = useContext(MalUserDispatchCtx)!
  const [error, setError] = useState<Error | undefined>()

  useEffect(() => {
    console.info("requesting access token")
    malLogin(code, verifier)
      .then(({ idToken, user }) => {
        saveIdToken(idToken)
        userDispatch({ type: "USER_SET", payload: user })
      })
      .catch((e) => {
        console.error(e)
        setError(e)
      })
  }, [code, verifier, userDispatch, setError])

  if (error) {
    return (
      <ErrorScreen
        title="Sign in didn't finish"
        detail="MyAnimeList didn't send ScoreBorda back a working sign in"
      >
        <Link href="/malborda/auth" className="button primary">
          Try again
        </Link>
      </ErrorScreen>
    )
  }

  return userCtx.user ? (
    redirect(window.location.origin + "/malborda")
  ) : (
    <LoadingScreen
      title="Signing you in"
      detail="Finishing up with MyAnimeList"
    />
  )
}
