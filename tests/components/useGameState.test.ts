import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameState } from '../../src/composables/useGameState'
import missionsData from '../../src/data/missions.json'
import type { Mission, Reaction } from '../../src/domain/types'

const missions = missionsData as Mission[]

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

describe('useGameState', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.spyOn(Math, 'random').mockReturnValue(0)
  })

  it('kind none tidak mengubah state', () => {
    const gs = useGameState()
    const before = { ...gs.state.value }

    const res = gs.submitOutcome({ kind: 'none', blendColor: '#ffffff' })

    expect(res).toEqual({ isNewDiscovery: false, missionCompleted: false })
    expect(gs.state.value).toEqual(before)
  })

  it('reaksi baru → discovered + isNewDiscovery + persist synthesa:v1', () => {
    const gs = useGameState()

    const res = gs.submitOutcome({ kind: 'reaction', reaction })

    expect(res.isNewDiscovery).toBe(true)
    expect(gs.state.value.discovered).toContain('soda-kue-cuka')
    expect(window.localStorage.getItem('synthesa:v1')).toContain('soda-kue-cuka')
  })

  it('reaksi sudah ada → isNewDiscovery false', () => {
    const gs = useGameState()
    gs.submitOutcome({ kind: 'reaction', reaction })

    expect(gs.submitOutcome({ kind: 'reaction', reaction }).isNewDiscovery).toBe(false)
  })

  it('isMissionMet → completeMission → missionCompleted + pickMission berikutnya', () => {
    const gs = useGameState()
    expect(gs.currentMission.value?.tag).toBe('busa') // misi-busa dipilih (rng=0)

    const res = gs.submitOutcome({ kind: 'reaction', reaction })

    expect(res.missionCompleted).toBe(true)
    expect(gs.state.value.completedMissions).toContain('misi-busa')
    expect(gs.currentMission.value?.id).not.toBe('misi-busa')
  })

  it('skipMission tanpa penalti', () => {
    const gs = useGameState()
    const first = gs.currentMission.value?.id
    const before = [...gs.state.value.completedMissions]

    gs.skipMission()

    expect(gs.currentMission.value?.id).not.toBe(first)
    expect(gs.state.value.completedMissions).toEqual(before)
  })

  it('skip misi terakhir yang tersisa → pertahankan misi + noAlternative', () => {
    // Sisakan satu misi (misi-ledakan) yang belum selesai.
    const completedMissions = missions.map((m) => m.id).filter((id) => id !== 'misi-ledakan')
    window.localStorage.setItem(
      'synthesa:v1',
      JSON.stringify({ discovered: [], completedMissions }),
    )
    const gs = useGameState()
    expect(gs.currentMission.value?.id).toBe('misi-ledakan')

    gs.skipMission()

    expect(gs.currentMission.value?.id).toBe('misi-ledakan')
    expect(gs.noAlternative.value).toBe(true)
  })

  it('reset membersihkan progres tanpa menghapus pengaturan', () => {
    window.localStorage.setItem('synthesa:settings:v1', JSON.stringify({ reduceMotion: true }))
    const gs = useGameState()
    gs.submitOutcome({ kind: 'reaction', reaction })

    gs.reset()

    expect(gs.state.value).toEqual({ discovered: [], completedMissions: [] })
    expect(window.localStorage.getItem('synthesa:v1') ?? '{}').not.toContain('soda-kue-cuka')
    expect(window.localStorage.getItem('synthesa:settings:v1')).toContain('reduceMotion')
  })

  it('skipMission aman; currentMission undefined tidak error', () => {
    const gs = useGameState()

    expect(() => gs.skipMission()).not.toThrow()
  })
})
