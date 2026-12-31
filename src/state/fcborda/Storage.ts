import { FCBorda, FCBordaStage } from "./FCBorda"
import { Round } from "./Round"

const CURRENT_KEY = "sbBorda"
const SAVED_KEY = "sbSavedBordas"

/** Raise this when a change to FCBorda makes older saves unreadable. */
const VERSION = 1

type Json = Record<string, any>

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null

/** A list of uniquely named things, each with a whole, non negative count. */
const isEntityList = (value: unknown, count: "weight" | "score"): boolean =>
  Array.isArray(value) &&
  value.every(
    (e) =>
      isObject(e) &&
      typeof e.name === "string" &&
      Number.isInteger(e[count]) &&
      e[count] >= 0
  ) &&
  new Set(value.map((e) => e.name)).size === value.length

function isRoundOf(round: unknown, borda: Json): round is Round {
  if (!isObject(round)) return false
  const isScoring = borda.stage === FCBordaStage.SCORING
  const items: Json[] = isScoring ? borda.candidates : borda.features
  const names = new Set(items.map((e) => e.name))
  const pairs = (names.size * (names.size - 1)) / 2
  const within = (n: unknown, min: number, max: number) =>
    Number.isInteger(n) && (n as number) >= min && (n as number) <= max
  return (
    Array.isArray(round.order) &&
    round.order.length === names.size &&
    new Set(round.order).size === names.size &&
    round.order.every((name) => names.has(name)) &&
    within(round.number, 1, pairs) &&
    within(round.featureIndex, 0, isScoring ? borda.features.length - 1 : 0) &&
    typeof round.isFlipped === "boolean" &&
    (round.layout === "stacked" || round.layout === "side")
  )
}

/**
 * Reads one saved borda. Anything that does not hold together is refused whole:
 * resuming from half of it could count votes twice or crash a screen.
 */
function parseBorda(value: unknown): FCBorda | undefined {
  if (
    !isObject(value) ||
    typeof value._id !== "string" ||
    typeof value.name !== "string" ||
    !Number.isInteger(value.stage) ||
    value.stage < FCBordaStage.SETUP ||
    value.stage > FCBordaStage.COMPLETE ||
    !isEntityList(value.features, "weight") ||
    !isEntityList(value.candidates, "score")
  ) {
    return undefined
  }
  const isTooSmall = value.features.length < 2 || value.candidates.length < 2
  if (value.stage !== FCBordaStage.SETUP && isTooSmall) return undefined
  if (value.round !== undefined && !isRoundOf(value.round, value)) {
    return undefined
  }
  const date = new Date(value.date)
  return {
    ...(value as FCBorda),
    date: isNaN(date.getTime()) ? undefined : date,
  }
}

/** Reads what was stored under a key, if this version of the app wrote it. */
function read(key: string): unknown {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null")
    return isObject(stored) && stored.version === VERSION
      ? stored.data
      : undefined
  } catch {
    return undefined // blocked, or not JSON
  }
}

/** Returns whether it worked. Storage can be full or blocked. */
function write(key: string, data: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify({ version: VERSION, data }))
    return true
  } catch {
    return false
  }
}

/** The borda being worked on, as it was after the last choice. */
export const loadCurrentBorda = () => parseBorda(read(CURRENT_KEY))

export const storeCurrentBorda = (borda: FCBorda) => write(CURRENT_KEY, borda)

/** Finished bordas, newest first. */
export function loadResults(): FCBorda[] {
  const saved = read(SAVED_KEY)
  if (!Array.isArray(saved)) return []
  return saved.map(parseBorda).filter((borda) => borda !== undefined)
}

/** Saving the same borda again replaces it. */
export function saveResults(borda: FCBorda): boolean {
  const others = loadResults().filter((b) => b._id !== borda._id)
  return write(SAVED_KEY, [borda, ...others])
}

export function deleteResults(id: string): boolean {
  return write(
    SAVED_KEY,
    loadResults().filter((b) => b._id !== id)
  )
}
