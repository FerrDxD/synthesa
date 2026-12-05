<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Beaker from './components/Beaker.vue'
import MissionCard from './components/MissionCard.vue'
import NotebookPanel from './components/NotebookPanel.vue'
import ResultCard from './components/ResultCard.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import Shelf from './components/Shelf.vue'
import { useBench } from './composables/useBench'
import type { SubmitResult } from './composables/useGameState'
import { useGameState } from './composables/useGameState'
import { useReduceMotion } from './composables/useReduceMotion'
import ingredientsData from './data/ingredients.json'
import reactionsData from './data/reactions.json'
import type { Ingredient, Mission, MixOutcome, Reaction } from './domain/types'

const ingredients: Ingredient[] = ingredientsData as Ingredient[]
const reactions: Reaction[] = reactionsData as Reaction[]

const gameState = useGameState()
const rm = useReduceMotion()
const lastResult = ref<SubmitResult | null>(null)
const completedDisplay = ref<{ mission: Mission; completed: true } | null>(null)
const bench = useBench({
  ingredients,
  reactions,
  reduceMotion: () => rm.reduceMotion.value,
  onOutcome: (outcome: MixOutcome) => {
    const activeMission = gameState.currentMission.value
    const result = gameState.submitOutcome(outcome)
    lastResult.value = result
    if (result.missionCompleted && activeMission) {
      completedDisplay.value = { mission: activeMission, completed: true }
    }
  },
})
const reduceMotionActive = computed(() => rm.reduceMotion.value)

const benchEl = ref<HTMLElement | null>(null)
const resultEl = ref<HTMLElement | null>(null)

const benchOutcome = computed(() => bench.outcome.value)
const mission = computed(() => gameState.currentMission.value)

const showingResult = computed(() => bench.phase.value === 'showing' && benchOutcome.value !== null)
const isNewDiscovery = computed(() => lastResult.value?.isNewDiscovery ?? false)
const shownMission = computed(() => completedDisplay.value?.mission ?? mission.value)
const showMissionCompleted = computed(() => completedDisplay.value !== null)
const noAlternative = computed(() => gameState.noAlternative.value)

function announce(message: string): void {
  const live = document.querySelector<HTMLElement>('#reaction-live')
  if (live) {
    live.textContent = message
  }
}

function isAtLeastHalfVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight
  const visible = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0)
  return visible >= rect.height / 2
}

function announceResult(): void {
  const outcome = bench.outcome.value
  if (!outcome) return
  announce(outcome.kind === 'reaction' ? outcome.reaction.resultName : 'Tidak terjadi reaksi.')
}

watch(
  () => bench.phase.value,
  (phase) => {
    const behavior = reduceMotionActive.value ? 'auto' : 'smooth'
    if (phase === 'playing') {
      if (benchEl.value && !isAtLeastHalfVisible(benchEl.value)) {
        benchEl.value.scrollIntoView({ block: 'nearest', behavior })
      }
      announce('Reaksi sedang berlangsung.')
    } else if (phase === 'showing') {
      if (resultEl.value && !isAtLeastHalfVisible(resultEl.value)) {
        resultEl.value.scrollIntoView({ block: 'nearest', behavior })
      }
      announceResult()
    } else {
      completedDisplay.value = null
      lastResult.value = null
    }
  },
)

function onClear(): void {
  bench.clear()
}

function onSkipMission(): void {
  completedDisplay.value = null
  lastResult.value = null
  gameState.skipMission()
}

function onReset(): void {
  completedDisplay.value = null
  lastResult.value = null
  gameState.reset()
}

function onToggleReduceMotion(): void {
  rm.setOverride(reduceMotionActive.value ? null : true)
}
</script>

<template>
  <header class="app-header">
    <div class="app-shell app-header__inner">
      <h1 class="app-brand">
        <a class="app-brand__link" href="#bench" aria-label="Synthesa, ke meja lab">
          <svg
            class="app-brand__logo"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="0" y="0" width="32" height="32" rx="9" fill="currentColor" />
            <path
              d="M13 7h6v6l4.5 8.5a3 3 0 0 1-2.6 4.5H11.1a3 3 0 0 1-2.6-4.5L13 13V7Z"
              fill="none"
              stroke="var(--color-bg)"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <path
              d="M12.5 7h7"
              stroke="var(--color-bg)"
              stroke-width="2"
              stroke-linecap="round"
            />
            <circle cx="16" cy="21" r="1.6" fill="var(--color-accent)" />
          </svg>
          <span class="app-brand__word">Synthesa</span>
        </a>
      </h1>
    </div>
  </header>

  <main class="app-main">
    <div class="app-shell">
      <div class="app-column app-column--left">
        <section id="bench" ref="benchEl" class="surface bench-card" :data-phase="bench.phase.value" aria-labelledby="bench-title">
        <div class="bench-header">
          <h2 id="bench-title">Meja lab</h2>
          <button
            type="button"
            class="bench-clear"
            :disabled="bench.phase.value === 'playing'"
            aria-label="Kosongkan gelas dan mulai lagi"
            @click="onClear"
          >
            Kosongkan
          </button>
        </div>

        <p class="bench-hint">{{ bench.phase.value === 'playing' ? 'Reaksi sedang berlangsung…' : 'Ketuk dua bahan untuk mencampurnya.' }}</p>

        <div class="beaker-wrapper">
          <Beaker
            :slots="bench.slots.value"
            :ingredients="ingredients"
            :outcome="benchOutcome"
            :phase="bench.phase.value"
            :reduce-motion="reduceMotionActive"
          />
        </div>

        <div class="slot-list">
          <span class="slot-chip" :data-selected="bench.slots.value[0] || undefined">{{ bench.slots.value[0] ?? 'Bahan pertama' }}</span>
          <span class="slot-chip" :data-selected="bench.slots.value[1] || undefined">{{ bench.slots.value[1] ?? 'Bahan kedua' }}</span>
        </div>
      </section>

      <section
        v-if="showingResult"
        ref="resultEl"
        class="result-dock"
        aria-live="polite"
        aria-atomic="true"
      >
        <ResultCard :outcome="bench.outcome.value as MixOutcome" :is-new-discovery="isNewDiscovery" />
      </section>
      </div>

      <div class="app-column app-column--right">
        <MissionCard
        :mission="shownMission"
        :no-alternative="noAlternative"
        :mission-completed="showMissionCompleted"
        @skip="onSkipMission"
      />

      <Shelf :ingredients="ingredients" :disabled="bench.phase.value === 'playing'" :slots="bench.slots.value" @pick="bench.pick" />

      <NotebookPanel :reactions="reactions" :state="gameState.state.value" />

      <SettingsPanel
        :reduce-motion="reduceMotionActive"
        @toggle-reduce-motion="onToggleReduceMotion"
        @reset="onReset"
      />
      </div>
    </div>
  </main>

  <footer class="app-footer">
    <div class="app-shell">
      <p>Sandbox untuk rasa penasaran. Bukan panduan praktik di dunia nyata.</p>
    </div>
  </footer>

  <div id="reaction-live" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
</template>

<style scoped>
.app-header {
  padding-top: env(safe-area-inset-top);
}

.app-header__inner {
  display: flex;
  align-items: center;
  min-height: 56px;
}

.app-main {
  padding-block: var(--space-4) var(--space-6);
}

.app-main .app-shell {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.app-column {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  min-width: 0;
}

.app-footer {
  padding-block: var(--space-4) var(--space-6);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.bench-card {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.bench-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.bench-header h2 {
  margin: 0;
  font-size: var(--text-lg);
}

.bench-clear {
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface);
  border: var(--border-strong);
  border-color: var(--color-border-strong);
  border-radius: var(--radius-sm);
  color: var(--color-ink);
  font-weight: var(--weight-bold);
  cursor: pointer;
  touch-action: manipulation;
}

.bench-clear:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.bench-hint {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.beaker-wrapper {
  width: 100%;
}

.slot-list {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.slot-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  min-height: var(--tap-min);
  padding: var(--space-1) var(--space-2);
  background: var(--color-surface);
  border: var(--border-subtle);
  border-radius: var(--radius-pill);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  overflow-wrap: anywhere;
}

.slot-chip[data-selected] {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary-strong);
}

.result-dock {
  min-width: 0;
}

@media (min-width: 768px) and (max-width: 959px) {
  .app-shell {
    width: min(100%, 45rem);
  }
}

@media (min-width: 960px) {
  .app-main {
    padding-block: var(--space-6);
  }

  .app-main .app-shell {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: var(--space-5);
  }

  .bench-card {
    position: sticky;
    top: 24px;
    align-self: start;
    width: 100%;
  }

  .app-header__inner {
    min-height: 72px;
  }
}
</style>
