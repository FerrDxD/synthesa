export type EffectName =
  | 'colorShift'
  | 'bubbles'
  | 'smoke'
  | 'steam'
  | 'foam'
  | 'sparks'
  | 'flash'
  | 'boom'
  | 'glow'
  | 'shake'
  | 'sediment'

export interface EffectSpec {
  name: EffectName
  intensity: number
  color?: string
  durationMs: number
}

export interface Ingredient {
  id: string
  name: string
  color: string
  category: 'rumah-tangga' | 'lab-sekolah'
}

export interface Reaction {
  id: string
  a: string
  b: string
  resultName: string
  formula?: string
  resultColor: string
  effects: EffectSpec[]
  explanation: string
  tags: string[]
  hazard?: string
}

export interface Mission {
  id: string
  text: string
  tag: string
}

export type MixOutcome =
  | { kind: 'reaction'; reaction: Reaction }
  | { kind: 'none'; blendColor: string }

export interface NotebookState {
  discovered: string[]
  completedMissions: string[]
}

export interface Settings {
  reduceMotion: boolean | null
}
