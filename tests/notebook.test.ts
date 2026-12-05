import { describe, expect, it } from 'vitest'
import { completeMission, emptyState, recordMix } from '../src/domain/notebook'
import type { NotebookState, Reaction } from '../src/domain/types'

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

describe('emptyState', () => {
  it('state kosong', () => {
    expect(emptyState()).toEqual({ discovered: [], completedMissions: [] })
  })
})

describe('recordMix', () => {
  it('kind none tidak mengubah state', () => {
    const state: NotebookState = { discovered: ['soda-kue-cuka'], completedMissions: [] }
    const result = recordMix(state, { kind: 'none', blendColor: '#ffffff' })

    expect(result.isNewDiscovery).toBe(false)
    expect(result.state).toEqual(state)
    expect(result.state).not.toBe(state) // tidak mutasi, kembalikan salinan
  })

  it('reaksi baru → tambah ke discovered, isNewDiscovery true', () => {
    const result = recordMix(emptyState(), { kind: 'reaction', reaction })

    expect(result.isNewDiscovery).toBe(true)
    expect(result.state.discovered).toEqual(['soda-kue-cuka'])
  })

  it('reaksi sudah ada → isNewDiscovery false, tidak ganda', () => {
    const state: NotebookState = { discovered: ['soda-kue-cuka'], completedMissions: [] }
    const result = recordMix(state, { kind: 'reaction', reaction })

    expect(result.isNewDiscovery).toBe(false)
    expect(result.state.discovered).toEqual(['soda-kue-cuka'])
  })

  it('tidak memutasi argumen', () => {
    const state = emptyState()
    const snapshot = structuredClone(state)

    recordMix(state, { kind: 'reaction', reaction })

    expect(state).toEqual(snapshot)
  })
})

describe('completeMission', () => {
  it('menambah missionId ke completedMissions', () => {
    const result = completeMission(emptyState(), 'misi-busa')

    expect(result.completedMissions).toEqual(['misi-busa'])
  })

  it('tidak ganda', () => {
    const state: NotebookState = { discovered: [], completedMissions: ['misi-busa'] }

    expect(completeMission(state, 'misi-busa').completedMissions).toEqual(['misi-busa'])
  })

  it('tidak memutasi argumen', () => {
    const state = emptyState()

    completeMission(state, 'misi-busa')

    expect(state.completedMissions).toEqual([])
  })
})
