"use client"

import { ChevronIcon, ErrorScreen, LoadingScreen } from "@/components"
import { AnimeWatchStatus, AnimeWatchStatusType } from "@/mal"
import { AnimeListCacheCtx } from "@/state/malborda"
import Image from "next/image"
import { useContext, useState } from "react"

const ANY = "any"
const SCORES = Array.from({ length: 10 }, (_, i) => 10 - i)

/** "plan_to_watch" -> "Plan to watch" */
const statusLabel = (status: AnimeWatchStatusType) =>
  status[0].toUpperCase() + status.slice(1).replaceAll("_", " ")

type FilterProps = {
  id: string
  label: string
  options: { value: string | number; label: string | number }[]
  onChange: (value: string) => void
}

function Filter({ id, label, options, onChange }: FilterProps) {
  return (
    <label htmlFor={id} className="filter">
      {label}
      <span className="filter-select">
        <select
          id={id}
          className="field"
          onChange={(e) => onChange(e.target.value)}
        >
          <option value={ANY}>Any</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronIcon size={16} />
      </span>
    </label>
  )
}

export function MalBordaSetup() {
  const { cache, status: loadStatus } = useContext(AnimeListCacheCtx)
  const [status, setStatus] = useState<AnimeWatchStatusType | undefined>()
  const [score, setScore] = useState<number | undefined>()

  if (loadStatus === "error") {
    return (
      <ErrorScreen
        title="Your list didn't load"
        detail="MyAnimeList didn't send ScoreBorda your shows"
      >
        <button
          type="button"
          className="button primary"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </ErrorScreen>
    )
  }

  if (loadStatus !== "complete") {
    return (
      <LoadingScreen
        title="Loading your list"
        detail="Fetching the shows on your MyAnimeList"
      />
    )
  }

  const shows = cache
    .filter({ status })
    .filter((s) => score === undefined || s.list_status?.score === score)
  const count = `${shows.length} ${shows.length === 1 ? "show" : "shows"}`

  return (
    <main className="mal-setup">
      <header>
        <div>
          <p className="eyebrow">
            MAL Borda · Setup<span className="only-phone"> · {count}</span>
          </p>
          <h1>Pick shows from your list</h1>
        </div>
        <div className="mal-filters">
          <Filter
            id="status"
            label="Status"
            options={AnimeWatchStatus.map((s) => ({
              value: s,
              label: statusLabel(s),
            }))}
            onChange={(v) =>
              setStatus(v === ANY ? undefined : (v as AnimeWatchStatusType))
            }
          />
          <Filter
            id="score"
            label="Your score"
            options={SCORES.map((s) => ({ value: s, label: s }))}
            onChange={(v) => setScore(v === ANY ? undefined : Number(v))}
          />
          <span className="mal-count hide-phone">{count}</span>
        </div>
      </header>
      {shows.length === 0 ? (
        <p>No shows match these filters</p>
      ) : (
        <ul className="anime-grid">
          {shows.map(({ node }) => (
            <li key={node.id}>
              <span className="anime-cover">
                {node.main_picture?.medium && (
                  <Image
                    src={node.main_picture.medium}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 33vw, 150px"
                  />
                )}
              </span>
              <span>{node.title}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
