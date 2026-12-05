import type { Mission, MixOutcome, NotebookState } from './types'

/**
 * Pilih misi acak yang belum selesai dan bukan `skipId`.
 * `rng` disuntikkan (0..1). Tanpa kandidat → `undefined`.
 */
export function pickMission(
  missions: Mission[],
  state: NotebookState,
  rng: () => number,
  skipId?: string,
): Mission | undefined {
  const candidates = missions.filter(
    (m) => !state.completedMissions.includes(m.id) && m.id !== skipId,
  )
  if (candidates.length === 0) {
    return undefined
  }
  const index = Math.floor(rng() * candidates.length)
  return candidates[Math.min(index, candidates.length - 1)]
}

/** Misi terpenuhi bila `outcome.kind==='reaction'` & `reaction.tags` memuat `mission.tag`. */
export function isMissionMet(mission: Mission, outcome: MixOutcome): boolean {
  return outcome.kind === 'reaction' && outcome.reaction.tags.includes(mission.tag)
}
