/**
 * Plays a whole borda through the real page: real screens, real reducer, seeded
 * shuffles. Assertions read reducer state, not markup, so a redesign can change
 * how the screens look without touching this file. The one thing it asks of the
 * markup is that the two choices are the buttons in `.calibration-buttons`.
 */
import BordaPage from "@/app/borda/page"
import { BordaProvider } from "@/state"
import {
  FCBorda,
  FCBordaAction,
  FCBordaCtx,
  FCBordaDispatchCtx,
  fcBordaReducer,
  FCBordaStage,
} from "@/state/fcborda"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import { Dispatch, StrictMode, useContext } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { allPairs, deepFreeze, makeBorda, pairKey } from "./helpers/borda"
import { seedRandom } from "./helpers/random"

let borda: FCBorda
let dispatch: Dispatch<FCBordaAction>

function Probe() {
  const state = useContext(FCBordaCtx)
  const send = useContext(FCBordaDispatchCtx)
  // eslint-disable-next-line react-hooks/globals
  borda = state
  // eslint-disable-next-line react-hooks/globals
  dispatch = send
  return null
}

/** Freezes each state, so a screen that mutates it during render throws. */
const frozenReducer: typeof fcBordaReducer = (state, action) =>
  deepFreeze(fcBordaReducer(state, action))

function start(initial = makeBorda()) {
  render(
    <StrictMode>
      <BordaProvider<FCBorda, FCBordaStage, FCBordaAction>
        borda={deepFreeze(initial)}
        default={initial}
        bordaContext={FCBordaCtx}
        dispatchContext={FCBordaDispatchCtx}
        reducer={frozenReducer}
      >
        <Probe />
        <BordaPage />
      </BordaProvider>
    </StrictMode>
  )
}

const send = (action: FCBordaAction) => act(() => dispatch(action))

function choices(): HTMLButtonElement[] {
  const found = document.querySelectorAll<HTMLButtonElement>(
    ".calibration-buttons button"
  )
  expect(found).toHaveLength(2)
  return [...found]
}

/** The choice's name: its text without a keyboard hint, if it has one. */
function nameOf(button: HTMLButtonElement): string {
  const copy = button.cloneNode(true) as HTMLElement
  copy.querySelectorAll("kbd").forEach((k) => k.remove())
  return copy.textContent!.trim()
}

/** Answers until the stage changes. Returns the pairs in the order shown. */
function answerStage(preference: string[]): string[] {
  const stage = borda.stage
  const shown: string[] = []
  while (borda.stage === stage) {
    const buttons = choices()
    const names = buttons.map(nameOf)
    shown.push(pairKey(names[0], names[1]))
    if (shown.length > 100) throw Error("the stage never finished")
    const [a, b] = names.map((name) => preference.indexOf(name))
    fireEvent.click(buttons[a < b ? 0 : 1])
  }
  return shown
}

const scores = () =>
  Object.fromEntries(borda.candidates.map((c) => [c.name, c.score]))
const weights = () =>
  Object.fromEntries(borda.features.map((f) => [f.name, f.weight]))

beforeEach(() => {
  vi.spyOn(console, "debug").mockImplementation(() => {})
  vi.spyOn(console, "log").mockImplementation(() => {})
})
afterEach(cleanup)

const FEATURES = ["Price", "Commute", "Light", "Space"]
const CANDIDATES = ["Apartment", "Rowhouse", "Condo"]

describe.each([1, 2, 3, 4, 5])("a full borda, seed %i", (seed) => {
  beforeEach(() => {
    seedRandom(seed)
    start(makeBorda(FEATURES, CANDIDATES))
    send({ type: "STAGE_NEXT" })
  })

  it("asks about every pair once and totals the answers", () => {
    expect(answerStage(FEATURES).sort()).toEqual(allPairs(FEATURES))
    expect(borda.stage).toBe(FCBordaStage.SCORING)
    expect(weights()).toEqual({ Price: 3, Commute: 2, Light: 1, Space: 0 })

    const shown = answerStage(CANDIDATES)
    expect(borda.stage).toBe(FCBordaStage.COMPLETE)
    const perFeature = allPairs(CANDIDATES).length
    expect(shown).toHaveLength(FEATURES.length * perFeature)
    for (let i = 0; i < shown.length; i += perFeature) {
      expect(shown.slice(i, i + perFeature).sort()).toEqual(
        allPairs(CANDIDATES)
      )
    }

    // Of 6 calibration votes the features won 3, 2, 1 and 0, so their scoring
    // votes are worth 9, 8, 7 and 6: 30 for winning one pair on every feature.
    expect(scores()).toEqual({ Apartment: 60, Rowhouse: 30, Condo: 0 })
  })

  it("lets position carry no meaning: reversed taste reverses the result", () => {
    answerStage([...FEATURES].reverse())
    expect(weights()).toEqual({ Price: 0, Commute: 1, Light: 2, Space: 3 })
    answerStage([...CANDIDATES].reverse())
    expect(scores()).toEqual({ Apartment: 0, Rowhouse: 30, Condo: 60 })
  })
})

it("finishes the smallest borda, two of each", () => {
  seedRandom(1)
  start(makeBorda(["Price", "Light"], ["Condo", "Loft"]))
  send({ type: "STAGE_NEXT" })
  expect(answerStage(["Price", "Light"])).toHaveLength(1)
  expect(answerStage(["Loft", "Condo"])).toHaveLength(2)
  expect(borda.stage).toBe(FCBordaStage.COMPLETE)
  expect(scores()).toEqual({ Loft: 3, Condo: 0 })
})

describe("calibration weights", () => {
  const pick = (name: string) =>
    fireEvent.click(choices().find((button) => nameOf(button) === name)!)

  it("counts each vote on a feature with 30% of calibration as 130%", () => {
    // Five features make ten calibration votes: 4, 3, 2, 1 and 0.
    const colors = ["Blue", "Red", "Yellow", "Green", "Pink"]
    seedRandom(1)
    start(makeBorda(colors, ["Condo", "Loft"]))
    send({ type: "STAGE_NEXT" })
    answerStage(colors)
    expect(weights()).toMatchObject({ Red: 3 })

    const worth = Object.fromEntries(
      borda.features.map(({ name }) => {
        const before = scores().Loft
        pick("Loft")
        return [name, (scores().Loft - before) / 10]
      })
    )
    expect(worth).toEqual({
      Blue: 1.4,
      Red: 1.3,
      Yellow: 1.2,
      Green: 1.1,
      Pink: 1,
    })
  })

  it.each([
    ["Price", { Loft: 2, Condo: 1 }],
    ["Light", { Loft: 1, Condo: 2 }],
  ])("lets %s settle an even split when it matters more", (top, expected) => {
    seedRandom(1)
    start(makeBorda(["Price", "Light"], ["Condo", "Loft"]))
    send({ type: "STAGE_NEXT" })
    pick(top)
    for (const { name } of borda.features) {
      pick(name === "Price" ? "Loft" : "Condo")
    }
    expect(borda.stage).toBe(FCBordaStage.COMPLETE)
    expect(scores()).toEqual(expected)
  })
})

describe("buttons that move between stages", () => {
  const click = (name: RegExp) => {
    const button = [...document.querySelectorAll("button")].find((b) =>
      name.test(b.textContent!)
    )
    if (!button) throw Error(`no button matches ${name}`)
    fireEvent.click(button)
  }

  beforeEach(() => {
    seedRandom(1)
    start(makeBorda(FEATURES, CANDIDATES))
    send({ type: "STAGE_NEXT" })
  })

  it("restarts calibration from the first pair with clean weights", () => {
    fireEvent.click(choices()[0])
    fireEvent.click(choices()[0])
    click(/^restart$/i)
    expect(weights()).toEqual({ Price: 0, Commute: 0, Light: 0, Space: 0 })
    expect(answerStage(FEATURES)).toHaveLength(6)
    expect(weights()).toEqual({ Price: 3, Commute: 2, Light: 1, Space: 0 })
  })

  it("goes back to setup from calibration with clean weights", () => {
    fireEvent.click(choices()[0])
    click(/^back to setup$/i)
    expect(borda.stage).toBe(FCBordaStage.SETUP)
    expect(weights()).toEqual({ Price: 0, Commute: 0, Light: 0, Space: 0 })
  })

  it("restarts scoring from the first feature with clean scores", () => {
    answerStage(FEATURES)
    for (let i = 0; i < 4; i++) fireEvent.click(choices()[0])
    click(/^restart$/i)
    expect(scores()).toEqual({ Apartment: 0, Rowhouse: 0, Condo: 0 })
    expect(answerStage(CANDIDATES)).toHaveLength(12)
    expect(scores()).toEqual({ Apartment: 60, Rowhouse: 30, Condo: 0 })
  })

  it("goes back to setup from scoring with clean weights and scores", () => {
    answerStage(FEATURES)
    fireEvent.click(choices()[0])
    click(/^back to setup$/i)
    expect(borda.stage).toBe(FCBordaStage.SETUP)
    expect(scores()).toEqual({ Apartment: 0, Rowhouse: 0, Condo: 0 })
    expect(weights()).toEqual({ Price: 0, Commute: 0, Light: 0, Space: 0 })
  })

  it("keeps both lists when starting over with the same settings", () => {
    answerStage(FEATURES)
    answerStage(CANDIDATES)
    click(/same settings/i)
    expect(borda.stage).toBe(FCBordaStage.SETUP)
    expect(scores()).toEqual({ Apartment: 0, Rowhouse: 0, Condo: 0 })
    expect(borda.features.map((f) => f.name).sort()).toEqual(
      [...FEATURES].sort()
    )
  })

  it("empties both lists when starting over with new settings", () => {
    answerStage(FEATURES)
    answerStage(CANDIDATES)
    click(/new settings/i)
    expect(borda).toMatchObject({
      stage: FCBordaStage.SETUP,
      features: [],
      candidates: [],
    })
  })
})

describe("choosing", () => {
  beforeEach(() => {
    seedRandom(1)
    start(makeBorda(FEATURES, CANDIDATES))
    send({ type: "STAGE_NEXT" })
  })

  it("picks the left choice with ← and the right one with →", () => {
    for (const [key, index] of [
      ["ArrowLeft", 0],
      ["ArrowRight", 1],
    ] as const) {
      const name = nameOf(choices()[index])
      const before = weights()[name]
      fireEvent.keyDown(window, { key })
      expect(weights()[name]).toBe(before + 1)
    }
  })

  it("ignores held keys and browser shortcuts", () => {
    fireEvent.keyDown(window, { key: "ArrowLeft", repeat: true })
    fireEvent.keyDown(window, { key: "ArrowLeft", altKey: true })
    expect(Object.values(weights())).toEqual([0, 0, 0, 0])
  })

  it("keeps the two choices identical apart from name and arrow", () => {
    const shape = (button: HTMLButtonElement) => {
      const copy = button.cloneNode(true) as HTMLElement
      copy.querySelectorAll("span, kbd").forEach((e) => (e.textContent = ""))
      return copy.outerHTML
    }
    const compare = () => {
      const [a, b] = choices()
      expect(shape(a)).toBe(shape(b))
    }
    compare()
    answerStage(FEATURES)
    compare()
  })

  it("never shows weights or standings while choosing", () => {
    // Values no counter could produce, so a leak cannot hide among the numbers.
    for (const name of FEATURES) {
      send({ type: "FEATURE_WEIGHT_UP", payload: { name, value: 7531 } })
    }
    for (const name of CANDIDATES) {
      send({
        type: "CANDIDATE_FEATURE_SCORE_UP",
        payload: { name, value: 8642 },
      })
    }
    const expectHidden = () => {
      for (const n of Object.values({ ...weights(), ...scores() })) {
        expect(n).toBeGreaterThan(7000)
        expect(document.body.innerHTML).not.toContain(String(n))
      }
    }
    expectHidden()
    answerStage(FEATURES)
    expect(borda.stage).toBe(FCBordaStage.SCORING)
    expectHidden()
    fireEvent.click(choices()[0])
    expectHidden()
  })
})
