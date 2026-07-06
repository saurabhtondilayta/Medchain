import { useSyncExternalStore } from 'react'
import { load, subscribe } from './store.js'

// Re-renders the component whenever the MedChain store changes.
export function useDB() {
  return useSyncExternalStore(subscribe, load, load)
}
