import type { MixOutcome, NotebookState } from './types'

export function emptyState(): NotebookState {
  return { discovered: [], completedMissions: [] }
}

function clone(state: NotebookState): NotebookState {
  return { discovered: [...state.discovered], completedMissions: [...state.completedMissions] }
}

/**
 * Catat satu hasil campuran. Fungsi murni; hanya `kind:'reaction'` dicatat.
 * `isNewDiscovery` benar bila id reaksi belum ada di `discovered`.
 */
export function recordMix(
  state: NotebookState,
  outcome: MixOutcome,
): { state: NotebookState; isNewDiscovery: boolean } {
  if (outcome.kind !== 'reaction') {
    return { state: clone(state), isNewDiscovery: false }
  }

  const id = outcome.reaction.id
  const isNewDiscovery = !state.discovered.includes(id)
  const next = clone(state)
  if (isNewDiscovery) {
    next.discovered.push(id)
  }
  return { state: next, isNewDiscovery }
}

/** Tambah missionId ke `completedMissions` (tidak ganda). Fungsi murni. */
export function completeMission(state: NotebookState, missionId: string): NotebookState {
  const next = clone(state)
  if (!next.completedMissions.includes(missionId)) {
    next.completedMissions.push(missionId)
  }
  return next
}
