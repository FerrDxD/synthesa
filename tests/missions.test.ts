import { describe, expect, it } from 'vitest'
import { isMissionMet, pickMission } from '../src/domain/missions'
import type { Mission, NotebookState, Reaction } from '../src/domain/types'

const missions: Mission[] = [
  { id: 'misi-busa', text: 'Bikin reaksi yang busanya meluap', tag: 'busa' },
  { id: 'misi-menyala', text: 'Buat reaksi yang menyala dalam gelap', tag: 'menyala' },
  { id: 'misi-ledakan', text: 'Bikin reaksi yang meletus', tag: 'ledakan' },
]

const reaction = (tags: string[]): Reaction => ({
  id: 'r',
  a: 'a',
  b: 'b',
  resultName: 'Hasil',
  resultColor: '#ffffff',
  effects: [{ name: 'glow', intensity: 0.5, durationMs: 2000 }],
  explanation: 'x',
  tags,
})

const state = (completedMissions: string[] = []): NotebookState => ({
  discovered: [],
  completedMissions,
})

describe('pickMission', () => {
  it('memilih misi yang belum selesai', () => {
    const picked = pickMission(missions, state(['misi-busa']), () => 0)

    expect(picked?.id).toBe('misi-menyala')
  })

  it('menghormati rng', () => {
    expect(pickMission(missions, state(), () => 0)?.id).toBe('misi-busa')
    expect(pickMission(missions, state(), () => 0.999)?.id).toBe('misi-ledakan')
  })

  it('tidak memilih skipId', () => {
    const picked = pickMission(missions, state(), () => 0, 'misi-busa')

    expect(picked?.id).not.toBe('misi-busa')
  })

  it('tanpa kandidat → undefined', () => {
    expect(pickMission(missions, state(missions.map((m) => m.id)), () => 0)).toBeUndefined()
    expect(pickMission([], state(), () => 0)).toBeUndefined()
    expect(pickMission([missions[0]], state(), () => 0, 'misi-busa')).toBeUndefined()
  })

  it('jangan menyimpulkan semua selesai tanpa memeriksa completedMissions', () => {
    const only = [missions[0]]

    // misi belum selesai tapi di-skip → undefined, bukan "semua selesai"
    expect(pickMission(only, state(), () => 0, 'misi-busa')).toBeUndefined()
    // misi belum selesai → dipilih
    expect(pickMission(only, state(), () => 0)?.id).toBe('misi-busa')
  })
})

describe('isMissionMet', () => {
  it('benar bila reaksi & tag cocok', () => {
    expect(isMissionMet(missions[0], { kind: 'reaction', reaction: reaction(['busa']) })).toBe(true)
  })

  it('salah bila tag tidak cocok', () => {
    expect(isMissionMet(missions[0], { kind: 'reaction', reaction: reaction(['menyala']) })).toBe(
      false,
    )
  })

  it('salah bila kind none', () => {
    expect(isMissionMet(missions[0], { kind: 'none', blendColor: '#ffffff' })).toBe(false)
  })
})
