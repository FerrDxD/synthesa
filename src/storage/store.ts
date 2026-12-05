import { emptyState } from '../domain/notebook'
import type { NotebookState, Settings } from '../domain/types'

/** Minimal storage contract (mis. `localStorage`). */
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Kunci persistensi progres. */
export const STORAGE_KEY = 'synthesa:v1'
/** Kunci persistensi pengaturan (terpisah dari progres). */
export const SETTINGS_KEY = 'synthesa:settings:v1'

const NOTEBOOK_KEYS = ['discovered', 'completedMissions'] as const
const SETTINGS_KEYS = ['reduceMotion'] as const

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string')
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((k) => (allowed as readonly string[]).includes(k))
}

function isNotebookState(value: unknown): value is NotebookState {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const v = value as Record<string, unknown>
  return (
    hasOnlyKeys(v, NOTEBOOK_KEYS) &&
    isStringArray(v.discovered) &&
    isStringArray(v.completedMissions)
  )
}

function isSettings(value: unknown): value is Settings {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const v = value as Record<string, unknown>
  return (
    hasOnlyKeys(v, SETTINGS_KEYS) &&
    (v.reduceMotion === null || typeof v.reduceMotion === 'boolean')
  )
}

/** Baca `NotebookState`. Bentuk tak dikenal/JSON rusak/error → state kosong. */
export function loadState(storage: Store): NotebookState {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) {
      return emptyState()
    }
    const parsed: unknown = JSON.parse(raw)
    if (isNotebookState(parsed)) {
      return {
        discovered: [...parsed.discovered],
        completedMissions: [...parsed.completedMissions],
      }
    }
  } catch {
    // JSON rusak / storage error → kosong
  }
  return emptyState()
}

/** Tulis `NotebookState`. Error storage (kuota/mode privat) tidak melempar. */
export function saveState(storage: Store, state: NotebookState): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // abaikan
  }
}

/** Hapus progres. Idempoten; **tidak** menyentuh kunci pengaturan. */
export function resetState(storage: Store): NotebookState {
  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    // abaikan
  }
  return emptyState()
}

const DEFAULT_SETTINGS: Settings = { reduceMotion: null }

/** Baca `Settings`. Bentuk tak dikenal/JSON rusak/error → `{ reduceMotion: null }`. */
export function loadSettings(storage: Store): Settings {
  try {
    const raw = storage.getItem(SETTINGS_KEY)
    if (raw === null) {
      return { ...DEFAULT_SETTINGS }
    }
    const parsed: unknown = JSON.parse(raw)
    if (isSettings(parsed)) {
      return { reduceMotion: parsed.reduceMotion }
    }
  } catch {
    // JSON rusak / storage error → default
  }
  return { ...DEFAULT_SETTINGS }
}

/** Tulis `Settings`. Error storage tidak melempar. */
export function saveSettings(storage: Store, settings: Settings): void {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // abaikan
  }
}

/**
 * Satu-satunya akses `localStorage`. `try/catch`; `null` bila tak tersedia.
 * `src/storage` satu-satunya modul yang menyentuh `localStorage`.
 */
export function browserStorage(): Store | null {
  try {
    if (typeof window === 'undefined') {
      return null
    }
    return window.localStorage
  } catch {
    return null
  }
}
