"use client"

import Link from "next/link"
import { CSSProperties, useState } from "react"
import {
  choiceCount,
  FCBorda,
  FCBordaAction,
  loadResults,
  rankResults,
  saveResults,
  StageAction,
} from "../../state/fcborda"

type CompleteProps = {
  borda: FCBorda
  dispatch: React.Dispatch<FCBordaAction<StageAction>>
}

export default function Complete({ borda, dispatch }: CompleteProps) {
  const [showNumbers, setShowNumbers] = useState(false)
  const [saving, setSaving] = useState<"idle" | "saved" | "failed">(() =>
    loadResults().some((b) => b._id === borda._id) ? "saved" : "idle"
  )
  const results = rankResults(borda.candidates)
  const isTied = results.filter((r) => r.rank === 1).length > 1

  return (
    <main className="results">
      <header className="results-pick">
        <p className="eyebrow">
          <span className="hide-phone">Step 4 of 4 · Results</span>
          <span className="only-phone">Results · {borda.name}</span>
        </p>
        <h1>{results[0].name}</h1>
        <p>
          {isTied ? "Tied for your top pick" : "Your top pick"}
          <span className="hide-phone"> for {borda.name}</span>, from{" "}
          {choiceCount(borda.features.length, borda.candidates.length)} choices
        </p>
      </header>

      <section className="results-distance">
        <h2>How far apart they finished</h2>
        <ol>
          {results.map(({ name, rank, share, gap }) => (
            <li
              key={name}
              data-first={rank === 1}
              style={{ "--gap": gap?.size } as CSSProperties}
            >
              <div className="results-row">
                <span className="results-rank">{rank}</span>
                <span className="results-name" title={name}>
                  {name}
                </span>
                {showNumbers && <span className="results-share">{share}%</span>}
              </div>
              {gap && (
                <div className="results-gap" data-clear={gap.isClear}>
                  {gap.isClear ? "Clear lead" : "Close call"}
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className="hide-phone">
          The further apart two names sit, the clearer your preference was
        </p>
        <div className="results-numbers">
          <button
            type="button"
            className="button"
            onClick={() => setShowNumbers(!showNumbers)}
          >
            {showNumbers ? "Hide the numbers" : "See exactly how they did"}
          </button>
          {showNumbers && <span>Share of all points</span>}
        </div>
      </section>

      <div className="results-actions">
        <button
          type="button"
          className="button primary"
          onClick={() => dispatch({ type: "STAGE_FIRST_WITH_RESET" })}
        >
          Start over with new settings
        </button>
        <button
          type="button"
          className="button"
          onClick={() => dispatch({ type: "STAGE_FIRST_WITHOUT_RESET" })}
        >
          <span className="sentence">
            <span className="hide-phone">Start over with the </span>same
            settings
          </span>
        </button>
        <button
          type="button"
          className="button"
          onClick={() => setSaving(saveResults(borda) ? "saved" : "failed")}
        >
          {saving === "saved" ? "Saved" : "Save results"}
        </button>
        <p role="status">
          {saving === "saved" && (
            <>
              Saved in this browser.{" "}
              <Link href="/borda/saved">See saved results</Link>
            </>
          )}
          {saving === "failed" &&
            "This browser didn't let ScoreBorda save. Its storage may be full or turned off."}
        </p>
      </div>
    </main>
  )
}
