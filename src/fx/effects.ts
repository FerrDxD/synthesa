import type { EffectSpec } from '../domain/types'

/** Opsi perencanaan efek. */
export interface FxOptions {
  reduceMotion: boolean
}

const MIN_DURATION_MS = 2000
const MAX_DURATION_MS = 5000

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function clampDurationMs(ms: number): number {
  return Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, ms))
}

function normalize(spec: EffectSpec): EffectSpec {
  const out: EffectSpec = {
    name: spec.name,
    intensity: clamp01(spec.intensity),
    durationMs: clampDurationMs(spec.durationMs),
  }
  if (spec.color !== undefined) {
    out.color = spec.color
  }
  return out
}

/**
 * Rencanakan efek. `reduceMotion` membuang `flash`/`shake`, `boom` ≤ 0.4,
 * `sparks` ×0.5, `smoke`/`steam` ×0.7, `bubbles` ×0.8; `durationMs` tidak
 * diubah di luar jepitan 2000..5000. Input kosong → `colorShift` 0.35 / 2000.
 */
export function planEffects(specs: EffectSpec[], opts: FxOptions): EffectSpec[] {
  const normalized = specs.map(normalize)

  if (normalized.length === 0) {
    return [{ name: 'colorShift', intensity: 0.35, durationMs: MIN_DURATION_MS }]
  }

  if (!opts.reduceMotion) {
    return normalized
  }

  return normalized
    .filter((s) => s.name !== 'flash' && s.name !== 'shake')
    .map((s) => {
      if (s.name === 'boom') {
        return { ...s, intensity: Math.min(s.intensity, 0.4) }
      }
      if (s.name === 'sparks') {
        return { ...s, intensity: clamp01(s.intensity * 0.5) }
      }
      if (s.name === 'smoke' || s.name === 'steam') {
        return { ...s, intensity: clamp01(s.intensity * 0.7) }
      }
      if (s.name === 'bubbles') {
        return { ...s, intensity: clamp01(s.intensity * 0.8) }
      }
      return s
    })
}

/** `clamp(max(durationMs), 2000, 5000)`; kosong → 2000. */
export function totalDurationMs(specs: EffectSpec[]): number {
  if (specs.length === 0) {
    return MIN_DURATION_MS
  }
  const longest = Math.max(...specs.map((s) => s.durationMs))
  return clampDurationMs(longest)
}
