import { Split } from "@/components"
import Link from "next/link"

export default function Home() {
  return (
    <main className="landing">
      <header className="landing-intro home-intro">
        <h1>
          The ultimate decision making tool for the
          <br />
          <span className="troubled">troubled mind</span>
        </h1>
        <p className="hide-phone">
          ScoreBorda weighs your features and scores your candidates through a
          series of two way choices, so you never compare everything at once
        </p>
        <p className="only-phone">
          Weigh your features, then score your candidates through two way
          choices
        </p>
      </header>
      <Split>
        <Link href="/borda">
          <span className="split-name">Classic Borda</span>
          <span className="split-detail">
            Anything you can{"'"}t decide on: jobs, apartments, what to watch
          </span>
        </Link>
        <Link href="/malborda">
          <span className="split-name">MAL Borda</span>
          <span className="split-detail">
            Rank the shows on your MyAnimeList, two at a time
          </span>
        </Link>
      </Split>
    </main>
  )
}
