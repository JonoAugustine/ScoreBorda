import { FCBorda, FCBordaStage } from "@/state/fcborda"

export function makeBorda(
  features: string[] = ["Price", "Commute", "Light"],
  candidates: string[] = ["Apartment", "Rowhouse", "Condo"],
  stage: FCBordaStage = FCBordaStage.SETUP
): FCBorda {
  return {
    _id: "test-borda",
    name: "Place to live",
    stage,
    features: features.map((name) => ({ name, weight: 0 })),
    candidates: candidates.map((name) => ({ name, score: 0 })),
  }
}

/** Freezes a value all the way down, so any in place mutation throws. */
export function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(deepFreeze)
  }
  return value
}

/** Every unordered pair of names, as sorted "A|B" keys. */
export function allPairs(names: string[]): string[] {
  return names
    .flatMap((a, i) => names.slice(i + 1).map((b) => pairKey(a, b)))
    .sort()
}

export function pairKey(a: string, b: string): string {
  return [a, b].sort().join("|")
}
