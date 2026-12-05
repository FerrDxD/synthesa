import { readonly, ref } from 'vue'
import type { Ref } from 'vue'
import type { Ingredient, MixOutcome, Reaction } from '../domain/types'
import { mix } from '../domain/mix'
import { planEffects, totalDurationMs } from '../fx/effects'
import type { EffectSpec } from '../domain/types'

export type BenchPhase = 'idle' | 'filling' | 'playing' | 'showing'

export interface UseBenchDeps {
  ingredients: Ingredient[]
  reactions: Reaction[]
  reduceMotion: () => boolean
  onOutcome: (outcome: MixOutcome) => void
}

export interface UseBench {
  phase: Readonly<Ref<BenchPhase>>
  slots: Readonly<Ref<[string | null, string | null]>>
  outcome: Readonly<Ref<MixOutcome | null>>
  pick: (ingredientId: string) => void
  clear: () => void
}

function effectsFor(outcome: MixOutcome, reduceMotion: boolean): EffectSpec[] {
  if (outcome.kind === 'reaction') {
    return planEffects(outcome.reaction.effects, { reduceMotion })
  }
  // Pasangan tanpa reaksi: colorShift ringan ke blendColor.
  return planEffects(
    [{ name: 'colorShift', intensity: 0.25, durationMs: 2000, color: outcome.blendColor }],
    { reduceMotion },
  )
}

/** Mesin status satu siklus campuran: idle → filling → playing → showing. */
export function useBench(deps: UseBenchDeps): UseBench {
  const phase = ref<BenchPhase>('idle')
  const slots = ref<[string | null, string | null]>([null, null])
  const outcome = ref<MixOutcome | null>(null)

  let timer: ReturnType<typeof setTimeout> | null = null
  let generation = 0

  function cancelTimer(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function startMix(aId: string, bId: string): void {
    cancelTimer()
    const myGeneration = ++generation

    const next = mix(deps.ingredients, deps.reactions, aId, bId)
    outcome.value = next
    slots.value = [aId, bId]
    phase.value = 'playing'

    const duration = totalDurationMs(effectsFor(next, deps.reduceMotion()))
    timer = setTimeout(() => {
      if (myGeneration !== generation) {
        return
      }
      timer = null
      phase.value = 'showing'
      deps.onOutcome(next)
    }, duration)
  }

  function pick(ingredientId: string): void {
    if (phase.value === 'playing') {
      return // diabaikan
    }

    const [slot1] = slots.value
    if (slot1 === null) {
      slots.value = [ingredientId, null]
      phase.value = 'filling'
      return
    }
    // slot1 terisi → isi slot2 & campur
    startMix(slot1, ingredientId)
  }

  function clear(): void {
    generation++ // batalkan callback yang tertunda
    cancelTimer()
    slots.value = [null, null]
    outcome.value = null
    phase.value = 'idle'
  }

  return {
    phase: readonly(phase),
    slots: readonly(slots),
    outcome: readonly(outcome),
    pick,
    clear,
  }
}
