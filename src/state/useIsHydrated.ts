"use client"

import { useSyncExternalStore } from "react"

const neverChanges = () => () => {}

/**
 * False on the server and while hydrating, then true. Wait for it before reading
 * localStorage and the like, so the first render matches the server's.
 */
export const useIsHydrated = () =>
  useSyncExternalStore(
    neverChanges,
    () => true,
    () => false
  )
