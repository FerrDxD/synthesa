import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Ingredient, Reaction } from '../../src/domain/types'
import { useBench } from '../../src/composables/useBench'

const ingredients: Ingredient[] = [
  { id: 'soda-kue', name: 'Soda kue', color: '#f5f5f0', category: 'rumah-tangga' },
  { id: 'cuka', name: 'Cuka', color: '#e8f1d4', category: 'rumah-tangga' },
  { id: 'garam', name: 'Garam', color: '#ffffff', category: 'rumah-tangga' },
]

const reaction: Reaction = {
  id: 'soda-kue-cuka',
  a: 'soda-kue',
  b: 'cuka',
  resultName: 'Busa karbon dioksida',
  resultColor: '#f3f7ea',
  effects: [{ name: 'bubbles', intensity: 0.8, durationMs: 3500 }],
  explanation: 'Asam cuka bertemu soda kue dan melepaskan gas.',
  tags: ['busa'],
}

const reactions: Reaction[] = [reaction]

function makeBench(onOutcome = vi.fn(), reduceMotion = () => false) {
  return useBench({ ingredients, reactions, reduceMotion, onOutcome })
}

describe('useBench', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.runOnlyPendingTimers()
    vi.useRealTimers()
  })

  it('idle → filling → playing → showing', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    expect(bench.phase.value).toBe('idle')

    bench.pick('soda-kue')
    expect(bench.phase.value).toBe('filling')
    expect(bench.slots.value).toEqual(['soda-kue', null])

    bench.pick('cuka')
    expect(bench.phase.value).toBe('playing')
    expect(bench.slots.value).toEqual(['soda-kue', 'cuka'])
    expect(onOutcome).not.toHaveBeenCalled() // hasil belum saat efek mulai

    vi.advanceTimersByTime(3500)

    expect(bench.phase.value).toBe('showing')
    expect(onOutcome).toHaveBeenCalledTimes(1)
    expect(onOutcome).toHaveBeenCalledWith({ kind: 'reaction', reaction })
    expect(bench.outcome.value).toEqual({ kind: 'reaction', reaction })
  })

  it('pick diabaikan saat playing', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    bench.pick('soda-kue')
    bench.pick('cuka')
    const slots = [...bench.slots.value]
    bench.pick('garam') // diabaikan

    expect(bench.slots.value).toEqual(slots)

    vi.advanceTimersByTime(3500)
    expect(onOutcome).toHaveBeenCalledTimes(1)
  })

  it('pasangan tanpa reaksi → none + colorShift ≥2000, onOutcome kind none', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    bench.pick('garam')
    bench.pick('soda-kue')

    vi.advanceTimersByTime(1999)
    expect(bench.phase.value).toBe('playing')
    vi.advanceTimersByTime(1)

    expect(bench.phase.value).toBe('showing')
    expect(onOutcome).toHaveBeenCalledWith({ kind: 'none', blendColor: expect.any(String) })
  })

  it('bahan dengan dirinya sendiri → none', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    bench.pick('garam')
    bench.pick('garam')
    vi.advanceTimersByTime(2000)

    expect(onOutcome).toHaveBeenCalledWith({ kind: 'none', blendColor: '#ffffff' })
  })

  it('clear di tengah efek membatalkan timer & tak ada kartu basi', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    bench.pick('soda-kue')
    bench.pick('cuka')
    bench.clear()

    expect(bench.phase.value).toBe('idle')
    expect(bench.slots.value).toEqual([null, null])
    expect(bench.outcome.value).toBeNull()

    vi.advanceTimersByTime(10000)
    expect(onOutcome).not.toHaveBeenCalled()
  })

  it('clear idempoten & aman', () => {
    const bench = makeBench()

    bench.clear()
    bench.clear()
    bench.pick('soda-kue')
    bench.clear()
    bench.clear()

    expect(bench.phase.value).toBe('idle')
    expect(bench.slots.value).toEqual([null, null])
  })

  it('campur berulang cepat tidak menimbulkan kartu basi', () => {
    const onOutcome = vi.fn()
    const bench = makeBench(onOutcome)

    bench.pick('soda-kue')
    bench.pick('cuka') // mulai A
    vi.advanceTimersByTime(100)
    bench.clear()
    bench.pick('garam')
    bench.pick('soda-kue') // mulai B
    vi.advanceTimersByTime(3500)

    expect(onOutcome).toHaveBeenCalledTimes(1) // hanya B
  })
})
