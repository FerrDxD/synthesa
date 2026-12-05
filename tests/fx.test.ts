import { describe, expect, it } from 'vitest'
import type { EffectSpec } from '../src/domain/types'
import { planEffects, totalDurationMs } from '../src/fx/effects'
import {
  drawParticles,
  MAX_PARTICLES,
  type Particle,
  spawnParticles,
  stepParticles,
} from '../src/fx/particles'

const spec = (name: EffectSpec['name'], intensity = 0.8, durationMs = 3000): EffectSpec => ({
  name,
  intensity,
  durationMs,
})

describe('planEffects', () => {
  it('reduceMotion membuang flash & shake', () => {
    const out = planEffects([spec('flash'), spec('shake'), spec('bubbles')], { reduceMotion: true })

    expect(out.map((s) => s.name)).toEqual(['bubbles'])
  })

  it('reduceMotion: boom ≤0.4, sparks ×0.5, smoke/steam ×0.7, bubbles ×0.8', () => {
    const out = planEffects(
      [spec('boom', 1), spec('sparks', 1), spec('smoke', 1), spec('steam', 1), spec('bubbles', 1)],
      { reduceMotion: true },
    )
    const byName = Object.fromEntries(out.map((s) => [s.name, s.intensity]))

    expect(byName.boom).toBe(0.4)
    expect(byName.sparks).toBe(0.5)
    expect(byName.smoke).toBe(0.7)
    expect(byName.steam).toBe(0.7)
    expect(byName.bubbles).toBe(0.8)
  })

  it('tidak mengubah durationMs di luar jepitan 2000..5000', () => {
    const [a] = planEffects([spec('bubbles', 0.5, 50)], { reduceMotion: true })
    const [b] = planEffects([spec('bubbles', 0.5, 99999)], { reduceMotion: false })

    expect(a.durationMs).toBe(2000)
    expect(b.durationMs).toBe(5000)
  })

  it('klamping intensity 0..1', () => {
    const [hi] = planEffects([spec('bubbles', 5)], { reduceMotion: false })
    const [lo] = planEffects([spec('bubbles', -1)], { reduceMotion: false })

    expect(hi.intensity).toBe(1)
    expect(lo.intensity).toBe(0)
  })

  it('reduceMotion:false → specs setelah normalisasi', () => {
    const out = planEffects([spec('flash', 1), spec('boom', 1)], { reduceMotion: false })

    expect(out.map((s) => s.name)).toEqual(['flash', 'boom'])
    expect(out[1].intensity).toBe(1)
  })

  it('input kosong → colorShift 0.35 / 2000', () => {
    expect(planEffects([], { reduceMotion: true })).toEqual([
      { name: 'colorShift', intensity: 0.35, durationMs: 2000 },
    ])
  })
})

describe('totalDurationMs', () => {
  it('clamp(max,2000,5000)', () => {
    expect(totalDurationMs([spec('bubbles', 0.5, 3000), spec('boom', 0.5, 4500)])).toBe(4500)
    expect(totalDurationMs([spec('bubbles', 0.5, 500)])).toBe(2000)
    expect(totalDurationMs([spec('bubbles', 0.5, 99999)])).toBe(5000)
    expect(totalDurationMs([])).toBe(2000)
  })
})

describe('spawnParticles', () => {
  it('tidak pernah > MAX_PARTICLES', () => {
    const out = spawnParticles(spec('sparks', 1, 3000), { x: 0, y: 0 }, () => 0.5)

    expect(out.length).toBeLessThanOrEqual(MAX_PARTICLES)
    expect(MAX_PARTICLES).toBe(400)
  })

  it('efek non-partikel → []', () => {
    expect(spawnParticles(spec('colorShift'), { x: 0, y: 0 }, () => 0.5)).toEqual([])
    expect(spawnParticles(spec('flash'), { x: 0, y: 0 }, () => 0.5)).toEqual([])
    expect(spawnParticles(spec('shake'), { x: 0, y: 0 }, () => 0.5)).toEqual([])
    expect(spawnParticles(spec('glow'), { x: 0, y: 0 }, () => 0.5)).toEqual([])
  })

  it('rng disuntikkan (deterministik)', () => {
    const a = spawnParticles(spec('bubbles', 0.5, 3000), { x: 1, y: 2 }, () => 0.25)
    const b = spawnParticles(spec('bubbles', 0.5, 3000), { x: 1, y: 2 }, () => 0.25)

    expect(a).toEqual(b)
    expect(a[0]?.x).toBe(1)
    expect(a[0]?.y).toBe(2)
  })

  it('origin partikel dipetakan dari {x,y}', () => {
    const out = spawnParticles(spec('sediment', 0.5, 3000), { x: 12, y: 34 }, () => 0.5)

    expect(out.every((p) => p.x === 12 && p.y === 34)).toBe(true)
  })
})

describe('stepParticles', () => {
  const base: Particle = {
    kind: 'bubbles',
    x: 0,
    y: 0,
    vx: 100,
    vy: 0,
    life: 100,
    maxLife: 100,
    size: 2,
    color: '#ffffff',
  }

  it('membuang partikel yang umurnya habis (life <= 0)', () => {
    const alive = stepParticles([base], 50)
    const dead = stepParticles([base], 100)
    const overshoot = stepParticles([base], 500)

    expect(alive.length).toBe(1)
    expect(dead.length).toBe(0)
    expect(overshoot.length).toBe(0)
  })

  it('memindahkan x += vx·dt/1000; y += vy·dt/1000', () => {
    const [p] = stepParticles([{ ...base, vx: 100, vy: -100, life: 1000, maxLife: 1000 }], 500)

    expect(p?.x).toBeCloseTo(50)
    expect(p?.y).toBeCloseTo(-50)
    expect(p?.life).toBe(500)
  })

  it('fungsi murni (tidak memutasi input)', () => {
    const input = [base]
    const snapshot = structuredClone(input)

    stepParticles(input, 50)

    expect(input).toEqual(snapshot)
  })
})

describe('drawParticles', () => {
  it('canvas ctx null → lewati gambar tanpa melempar error', () => {
    expect(() =>
      drawParticles(null as unknown as CanvasRenderingContext2D, [
        {
          kind: 'bubbles',
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          life: 1,
          maxLife: 1,
          size: 1,
          color: '#fff',
        },
      ]),
    ).not.toThrow()
  })
})
