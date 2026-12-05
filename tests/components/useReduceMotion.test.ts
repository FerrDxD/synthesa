import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useReduceMotion } from '../../src/composables/useReduceMotion'

function setMatchMedia(matches: boolean | undefined): void {
  if (matches === undefined) {
    ;(window as unknown as { matchMedia: unknown }).matchMedia = undefined
    return
  }
  ;(window as unknown as { matchMedia: unknown }).matchMedia = vi.fn().mockImplementation(
    (query: string) =>
      ({
        matches,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
        onchange: null,
      }) as MediaQueryList,
  )
}

describe('useReduceMotion', () => {
  let originalMatchMedia: typeof window.matchMedia

  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.removeAttribute('data-reduce-motion')
    originalMatchMedia = window.matchMedia
  })
  afterEach(() => {
    ;(window as unknown as { matchMedia: unknown }).matchMedia = originalMatchMedia
    vi.unstubAllGlobals()
  })

  it('default null override; sistem menentukan; data-reduce-motion di <html>', () => {
    const { reduceMotion, override } = useReduceMotion()

    expect(override.value).toBeNull()
    expect(typeof reduceMotion.value).toBe('boolean')
    expect(['true', 'false']).toContain(document.documentElement.getAttribute('data-reduce-motion'))
  })

  it('tanpa matchMedia → false', () => {
    setMatchMedia(undefined)

    const { reduceMotion } = useReduceMotion()

    expect(reduceMotion.value).toBe(false)
  })

  it('prefers-reduced-motion system → true bila tidak ada override', () => {
    setMatchMedia(true)

    const { reduceMotion, override } = useReduceMotion()

    expect(override.value).toBeNull()
    expect(reduceMotion.value).toBe(true)
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('true')
  })

  it('setOverride(true) menimpa; persist synthesa:settings:v1', () => {
    setMatchMedia(false)
    const { reduceMotion, setOverride } = useReduceMotion()

    setOverride(true)

    expect(reduceMotion.value).toBe(true)
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('true')
    expect(window.localStorage.getItem('synthesa:settings:v1')).toContain('"reduceMotion":true')
  })

  it('setOverride(false) menimpa sistem; null→sistem', () => {
    setMatchMedia(true)
    const { reduceMotion, setOverride } = useReduceMotion()

    setOverride(false)
    expect(reduceMotion.value).toBe(false)
    expect(document.documentElement.getAttribute('data-reduce-motion')).toBe('false')

    setOverride(null)
    expect(reduceMotion.value).toBe(true) // kembali ke sistem
  })

  it('memuat override dari storage', () => {
    window.localStorage.setItem('synthesa:settings:v1', JSON.stringify({ reduceMotion: true }))

    const { override, reduceMotion } = useReduceMotion()

    expect(override.value).toBe(true)
    expect(reduceMotion.value).toBe(true)
  })
})
