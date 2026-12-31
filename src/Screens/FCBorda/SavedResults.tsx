"use client"

import Link from "next/link"
import { useState } from "react"
import { deleteResults, loadResults, rankResults } from "../../state/fcborda"

/** Every finished borda saved in this browser, newest first. */
export default function SavedResults() {
  const [bordas, setBordas] = useState(loadResults)

  const remove = (id: string, name: string) => {
    if (!window.confirm(`Delete ${name}? This can't be undone.`)) return
    deleteResults(id)
    setBordas(loadResults())
  }

  return (
    <main className="saved">
      <header>
        <h1>Saved results</h1>
        <Link href="/borda" className="button">
          Back to your borda
        </Link>
      </header>
      {bordas.length === 0 ? (
        <p>Nothing saved yet. Finish a borda, then choose Save results.</p>
      ) : (
        <ul>
          {bordas.map(({ _id, name, date, candidates }) => (
            <li key={_id}>
              <header>
                <h2>{name}</h2>
                {date && <span>{date.toLocaleDateString()}</span>}
              </header>
              <ol>
                {rankResults(candidates).map((r) => (
                  <li key={r.name} data-first={r.rank === 1}>
                    <span>{r.rank}</span> {r.name}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="button"
                aria-label={`Delete ${name}`}
                onClick={() => remove(_id, name)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
