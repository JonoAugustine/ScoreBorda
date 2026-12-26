import { Split } from "@/components"
import Link from "next/link"

export default function NotFound() {
  return (
    <main className="landing">
      <header className="landing-intro not-found-intro">
        <p className="eyebrow">404</p>
        <h1>This page doesn{"'"}t exist</h1>
        <p>One last choice, then</p>
      </header>
      <Split>
        <Link href="/">
          <span className="split-name">Home</span>
        </Link>
        <Link href="/borda">
          <span className="split-name">Classic Borda</span>
        </Link>
      </Split>
    </main>
  )
}
