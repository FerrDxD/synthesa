import type { Ref } from 'vue'
import { ref, shallowReadonly } from 'vue'
import missionsData from '../data/missions.json'
import { isMissionMet, pickMission } from '../domain/missions'
import { completeMission, emptyState, recordMix } from '../domain/notebook'
import type { Mission, MixOutcome, NotebookState } from '../domain/types'
import type { Store } from '../storage/store'
import { browserStorage, loadState, resetState, saveState } from '../storage/store'

const missions = missionsData as Mission[]

export interface SubmitResult {
  isNewDiscovery: boolean
  missionCompleted: boolean
}

export interface UseGameState {
  state: Readonly<Ref<NotebookState>>
  currentMission: Readonly<Ref<Mission | undefined>>
  noAlternative: Readonly<Ref<boolean>>
  submitOutcome: (outcome: MixOutcome) => SubmitResult
  skipMission: () => void
  reset: () => void
}

function rng(): number {
  return Math.random()
}

/** Satu-satunya pemilik `NotebookState` + misi aktif. Persistensi via `src/storage`. */
export function useGameState(): UseGameState {
  const storage: Store | null = browserStorage()

  const initial = storage ? loadState(storage) : emptyState()
  const state = ref<NotebookState>(initial)
  const currentMission = ref<Mission | undefined>(pickMission(missions, initial, rng))
  // true saat misi aktif tetap ada tetapi tidak ada misi lain (semua sudah selesai).
  const noAlternative = ref(false)

  function persist(next: NotebookState): void {
    if (storage) {
      saveState(storage, next)
    }
  }

  function submitOutcome(outcome: MixOutcome): SubmitResult {
    if (outcome.kind !== 'reaction') {
      return { isNewDiscovery: false, missionCompleted: false }
    }

    const recorded = recordMix(state.value, outcome)
    let next = recorded.state
    let missionCompleted = false

    const mission = currentMission.value
    if (mission && isMissionMet(mission, outcome)) {
      missionCompleted = true
      next = completeMission(next, mission.id)
      currentMission.value = pickMission(missions, next, rng)
      noAlternative.value = false
    }

    state.value = next
    persist(next)
    return { isNewDiscovery: recorded.isNewDiscovery, missionCompleted }
  }

  function skipMission(): void {
    const nextMission = pickMission(missions, state.value, rng, currentMission.value?.id)
    if (nextMission) {
      currentMission.value = nextMission
      noAlternative.value = false
    } else {
      // Pertahankan misi aktif; hanya tidak ada alternatif (DESIGN §5.6).
      noAlternative.value = currentMission.value !== undefined
    }
  }

  function reset(): void {
    const empty = emptyState()
    state.value = empty
    currentMission.value = pickMission(missions, empty, rng)
    noAlternative.value = false
    if (storage) {
      resetState(storage)
    }
  }

  return {
    state: shallowReadonly(state),
    currentMission: shallowReadonly(currentMission),
    noAlternative: shallowReadonly(noAlternative),
    submitOutcome,
    skipMission,
    reset,
  }
}
