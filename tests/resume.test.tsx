/** Plays bordas through the real layout and page, reloading along the way. */
import FCBordaLayout from "@/app/borda/layout"
import BordaPage from "@/app/borda/page"
import SavedPage from "@/app/borda/saved/page"
import {
  FCBordaStage,
  loadCurrentBorda,
  loadResults,
  storeCurrentBorda,
} from "@/state/fcborda"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { allPairs, makeBorda, pairKey } from "./helpers/borda"
import { seedRandom } from "./helpers/random"

const FEATURES = ["Price", "Commute", "Light", "Space"]
const CANDIDATES = ["Apartment", "Rowhouse", "Condo"]

const open = (page = <BordaPage />) =>
  render(
    <StrictMode>
      <FCBordaLayout>{page}</FCBordaLayout>
    </StrictMode>
  )

function reload() {
  cleanup()
  open()
}

const shown = () =>
  [...document.querySelectorAll(".calibration-buttons button")].map(
    (b) => b.querySelector("span")!.textContent!
  )

function answer(preference: string[]): string {
  const [a, b] = shown()
  fireEvent.click(
    screen.getByText(preference.indexOf(a) < preference.indexOf(b) ? a : b)
  )
  return pairKey(a, b)
}

const scores = () =>
  Object.fromEntries(
    loadCurrentBorda()!.candidates.map((c) => [c.name, c.score])
  )

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(console, "debug").mockImplementation(() => {})
  vi.spyOn(console, "log").mockImplementation(() => {})
  seedRandom(1)
})
afterEach(cleanup)

/** Starts calibrating, unless a stage further on is asked for. */
const begin = (stage = FCBordaStage.CALIBRATION) =>
  storeCurrentBorda(makeBorda(FEATURES, CANDIDATES, stage))

it("loses and repeats nothing when reloaded after every choice", () => {
  begin()
  open()
  const calibrated: string[] = []
  while (loadCurrentBorda()!.stage === FCBordaStage.CALIBRATION) {
    calibrated.push(answer(FEATURES))
    const next = shown()
    reload()
    // A stage's first pair is drawn when it opens, so only later ones are kept.
    if (loadCurrentBorda()!.round) expect(shown()).toEqual(next)
  }
  expect(calibrated.sort()).toEqual(allPairs(FEATURES))

  const scored: string[] = []
  while (loadCurrentBorda()!.stage === FCBordaStage.SCORING) {
    scored.push(answer(CANDIDATES))
    const next = shown()
    reload()
    if (loadCurrentBorda()!.round) expect(shown()).toEqual(next)
  }
  for (let i = 0; i < FEATURES.length; i++) {
    expect(scored.slice(i * 3, i * 3 + 3).sort()).toEqual(allPairs(CANDIDATES))
  }
  // The same totals as a borda played without a reload.
  expect(scores()).toEqual({ Apartment: 60, Rowhouse: 30, Condo: 0 })
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Apartment"
  )
})

it("starts a restarted stage clean after a reload", () => {
  begin()
  open()
  answer(FEATURES)
  answer(FEATURES)
  fireEvent.click(screen.getByText("Restart"))
  reload()
  expect(loadCurrentBorda()!.features.map((f) => f.weight)).toEqual([
    0, 0, 0, 0,
  ])
  expect(document.querySelector(".choosing-status")!.textContent).toContain(
    "1 of 6"
  )
})

it("does not touch storage while rendering on the server", () => {
  begin()
  const html = renderToString(
    <FCBordaLayout>
      <BordaPage />
    </FCBordaLayout>
  )
  expect(html).toContain("Loading your borda")
})

describe("naming and saving", () => {
  it("keeps a new name, and falls back when it is left blank", () => {
    storeCurrentBorda(makeBorda(FEATURES, CANDIDATES))
    open()
    const field = () => screen.getByLabelText<HTMLInputElement>("Borda name")
    fireEvent.change(field(), { target: { value: "Where to live" } })
    reload()
    expect(field().value).toBe("Where to live")
    fireEvent.change(field(), { target: { value: "  " } })
    fireEvent.blur(field())
    expect(field().value).toBe("New Borda")
  })

  it("saves results that can be seen, then deleted", () => {
    begin(FCBordaStage.COMPLETE)
    open()
    fireEvent.click(screen.getByText("Save results"))
    expect(screen.getByText("Saved")).toBeTruthy()
    expect(loadResults()).toHaveLength(1)

    cleanup()
    open(<SavedPage />)
    expect(screen.getByText("Place to live")).toBeTruthy()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false)
    fireEvent.click(screen.getByText("Delete"))
    expect(loadResults()).toHaveLength(1)
    confirm.mockReturnValue(true)
    fireEvent.click(screen.getByText("Delete"))
    expect(loadResults()).toEqual([])
    expect(screen.getByText(/Nothing saved yet/)).toBeTruthy()
  })

  it("keeps saved results when starting over, and saves the next apart", () => {
    begin(FCBordaStage.COMPLETE)
    open()
    fireEvent.click(screen.getByText("Save results"))
    fireEvent.click(screen.getByText("Start over with new settings"))
    expect(loadResults()).toHaveLength(1)
    expect(loadCurrentBorda()!._id).not.toBe(loadResults()[0]._id)
  })

  it("says so when the browser will not save", () => {
    begin(FCBordaStage.COMPLETE)
    open()
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError")
    })
    fireEvent.click(screen.getByText("Save results"))
    expect(screen.getByRole("status").textContent).toContain("didn't let")
    expect(screen.getByText("Save results")).toBeTruthy()
  })
})
