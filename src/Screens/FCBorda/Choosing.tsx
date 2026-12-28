"use client"

import { Split, Wordmark } from "@/components"
import { PairLayout } from "@/state/fcborda"
import { ReactNode, useEffect } from "react"

type ChoosingProps = {
  /** Where the user is, such as "Calibrate · Pair 3 of 6". */
  status: ReactNode
  /** How far through the borda this pair is, from 0 to 1. */
  progress: number
  question: ReactNode
  /** The two names, in the order they appear. */
  names: [string, string]
  layout: PairLayout
  onPick: (index: 0 | 1) => void
  onRestart: () => void
  onBack: () => void
}

/** One pair, full screen. Both halves must stay identical in every way. */
export default function Choosing({
  status,
  progress,
  question,
  names,
  layout,
  onPick,
  onRestart,
  onBack,
}: ChoosingProps) {
  useEffect(() => {
    const pickByKey = (e: KeyboardEvent) => {
      // A held key must not answer pair after pair, and Alt + ← is "back".
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key === "ArrowLeft") onPick(0)
      if (e.key === "ArrowRight") onPick(1)
    }
    window.addEventListener("keydown", pickByKey)
    return () => window.removeEventListener("keydown", pickByKey)
  }, [onPick])

  return (
    <main className="choosing">
      <Wordmark />
      <p className="choosing-status">{status}</p>
      <div className="choosing-actions">
        <button type="button" className="button" onClick={onRestart}>
          Restart
        </button>
        <button type="button" className="button" onClick={onBack}>
          Back to setup
        </button>
      </div>
      <div className="choosing-progress" aria-hidden="true">
        <div style={{ width: `${progress * 100}%` }} />
      </div>
      <header className="choosing-question">
        <h1>{question}</h1>
        <p>Go with your first instinct</p>
      </header>
      <Split className="calibration-buttons" layout={layout}>
        <button type="button" onClick={() => onPick(0)}>
          <span>{names[0]}</span>
          <kbd aria-hidden="true">←</kbd>
        </button>
        <button type="button" onClick={() => onPick(1)}>
          <span>{names[1]}</span>
          <kbd aria-hidden="true">→</kbd>
        </button>
      </Split>
    </main>
  )
}
