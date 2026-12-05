import { describe, expect, it } from 'vitest'
import {
  loadSettings,
  loadState,
  resetState,
  SETTINGS_KEY,
  STORAGE_KEY,
  type Store,
  saveSettings,
  saveState,
} from '../src/storage/store'

function memoryStorage(
  initial: Record<string, string> = {},
): Store & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial))
  return {
    data,
    getItem: (k) => (data.has(k) ? (data.get(k) ?? null) : null),
    setItem: (k, v) => {
      data.set(k, v)
    },
    removeItem: (k) => {
      data.delete(k)
    },
  }
}

const throwingStorage: Store = {
  getItem: () => {
    throw new Error('storage error')
  },
  setItem: () => {
    throw new Error('quota')
  },
  removeItem: () => {
    throw new Error('storage error')
  },
}

const EMPTY = { discovered: [], completedMissions: [] }

describe('loadState', () => {
  it('no key → state kosong', () => {
    expect(loadState(memoryStorage())).toEqual(EMPTY)
  })

  it('roundtrip saveState → loadState', () => {
    const s = memoryStorage()
    saveState(s, { discovered: ['soda-kue-cuka'], completedMissions: ['misi-busa'] })

    expect(loadState(s)).toEqual({
      discovered: ['soda-kue-cuka'],
      completedMissions: ['misi-busa'],
    })
  })

  it('JSON rusak → kosong', () => {
    expect(loadState(memoryStorage({ [STORAGE_KEY]: '{not json' }))).toEqual(EMPTY)
  })

  it('bentuk tak dikenal → kosong', () => {
    const bad = [
      'null',
      '[]',
      '"x"',
      '{}',
      JSON.stringify({ discovered: 'x', completedMissions: [] }),
      JSON.stringify({ discovered: [], completedMissions: 'x' }),
      JSON.stringify({ discovered: [1], completedMissions: [] }),
      JSON.stringify({ discovered: [], completedMissions: [1] }),
      JSON.stringify({ discovered: [], completedMissions: [], extra: true }),
    ]
    for (const raw of bad) {
      expect(loadState(memoryStorage({ [STORAGE_KEY]: raw }))).toEqual(EMPTY)
    }
  })

  it('storage error → kosong, tidak melempar', () => {
    expect(() => loadState(throwingStorage)).not.toThrow()
    expect(loadState(throwingStorage)).toEqual(EMPTY)
  })

  it('tidak membaca kunci pengaturan', () => {
    const s = memoryStorage({ [SETTINGS_KEY]: JSON.stringify({ reduceMotion: true }) })

    expect(loadState(s)).toEqual(EMPTY)
  })
})

describe('saveState', () => {
  it('menulis JSON ke synthesa:v1', () => {
    const s = memoryStorage()
    saveState(s, { discovered: ['a'], completedMissions: ['m'] })

    expect(s.data.get(STORAGE_KEY)).toBe(
      JSON.stringify({ discovered: ['a'], completedMissions: ['m'] }),
    )
  })

  it('error storage (kuota/mode privat) tidak melempar', () => {
    expect(() => saveState(throwingStorage, EMPTY)).not.toThrow()
  })
})

describe('resetState', () => {
  it('hapus progres & kembalikan kosong', () => {
    const s = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ discovered: ['a'], completedMissions: [] }),
    })

    expect(resetState(s)).toEqual(EMPTY)
    expect(s.data.has(STORAGE_KEY)).toBe(false)
    expect(loadState(s)).toEqual(EMPTY)
  })

  it('idempoten', () => {
    const s = memoryStorage()

    expect(resetState(s)).toEqual(EMPTY)
    expect(resetState(s)).toEqual(EMPTY)
  })

  it('tidak menghapus kunci pengaturan', () => {
    const s = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ discovered: ['a'], completedMissions: [] }),
      [SETTINGS_KEY]: JSON.stringify({ reduceMotion: true }),
    })

    resetState(s)

    expect(s.data.has(SETTINGS_KEY)).toBe(true)
    expect(loadSettings(s)).toEqual({ reduceMotion: true })
  })

  it('storage error tidak melempar', () => {
    expect(() => resetState(throwingStorage)).not.toThrow()
    expect(resetState(throwingStorage)).toEqual(EMPTY)
  })
})

describe('settings', () => {
  it('default { reduceMotion: null }', () => {
    expect(loadSettings(memoryStorage())).toEqual({ reduceMotion: null })
  })

  it('roundtrip true/false/null', () => {
    const s = memoryStorage()
    for (const reduceMotion of [true, false, null] as const) {
      saveSettings(s, { reduceMotion })
      expect(loadSettings(s)).toEqual({ reduceMotion })
    }
  })

  it('menulis ke synthesa:settings:v1', () => {
    const s = memoryStorage()
    saveSettings(s, { reduceMotion: true })

    expect(s.data.get(SETTINGS_KEY)).toBe(JSON.stringify({ reduceMotion: true }))
  })

  it('JSON rusak / bentuk tak dikenal → default', () => {
    const bad = [
      '{x',
      'null',
      '[]',
      '{}',
      JSON.stringify({ reduceMotion: 'x' }),
      JSON.stringify({ reduceMotion: 1 }),
      JSON.stringify({ reduceMotion: true, extra: 1 }),
    ]
    for (const raw of bad) {
      expect(loadSettings(memoryStorage({ [SETTINGS_KEY]: raw }))).toEqual({ reduceMotion: null })
    }
  })

  it('storage error → default; saveSettings tidak melempar', () => {
    expect(() => loadSettings(throwingStorage)).not.toThrow()
    expect(loadSettings(throwingStorage)).toEqual({ reduceMotion: null })
    expect(() => saveSettings(throwingStorage, { reduceMotion: true })).not.toThrow()
  })

  it('reset progres tidak menghapus pengaturan', () => {
    const s = memoryStorage()
    saveState(s, { discovered: ['a'], completedMissions: [] })
    saveSettings(s, { reduceMotion: true })

    resetState(s)

    expect(loadSettings(s)).toEqual({ reduceMotion: true })
  })
})
