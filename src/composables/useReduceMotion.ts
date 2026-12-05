import type { Ref } from 'vue'
import { computed, ref, shallowReadonly, watch } from 'vue'
import type { Store } from '../storage/store'
import { browserStorage, loadSettings, saveSettings } from '../storage/store'

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'

export interface UseReduceMotion {
  reduceMotion: Readonly<Ref<boolean>>
  override: Readonly<Ref<boolean | null>>
  setOverride: (value: boolean | null) => void
}

function systemReduceMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCE_QUERY).matches
}

/** Gabungan preferensi sistem + override pemain; simpan `synthesa:settings:v1`. */
export function useReduceMotion(): UseReduceMotion {
  const storage: Store | null = browserStorage()
  const initialOverride = storage ? loadSettings(storage).reduceMotion : null

  const override = ref<boolean | null>(initialOverride)
  const system = ref<boolean>(systemReduceMotion())

  const reduceMotion = computed<boolean>(() => override.value ?? system.value)

  function syncHtml(): void {
    if (typeof document === 'undefined') {
      return
    }
    document.documentElement.setAttribute(
      'data-reduce-motion',
      reduceMotion.value ? 'true' : 'false',
    )
  }

  // Ikuti perubahan preferensi sistem bila tidak ada override.
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mql = window.matchMedia(REDUCE_QUERY)
    const onChange = (e: MediaQueryListEvent): void => {
      system.value = e.matches
    }
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange)
    }
  }

  watch(reduceMotion, syncHtml, { immediate: true })

  function setOverride(value: boolean | null): void {
    override.value = value
    if (storage) {
      saveSettings(storage, { reduceMotion: value })
    }
    syncHtml()
  }

  return {
    reduceMotion,
    override: shallowReadonly(override),
    setOverride,
  }
}
