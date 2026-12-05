<script setup lang="ts">
import { computed } from 'vue'
import type { Reaction } from '../domain/types'
import type { NotebookState } from '../domain/types'

const props = withDefaults(
  defineProps<{
    reactions: Reaction[]
    state: NotebookState
    title?: string
  }>(),
  { title: 'Buku catatan ilmuwan' },
)

const total = computed(() => props.reactions.length)
const discoveredCount = computed(() => props.state.discovered.length)
const fillWidth = computed(
  () => (total.value === 0 ? 0 : (discoveredCount.value / total.value) * 256),
)

const discoveredItems = computed(() =>
  props.state.discovered.map((id) => props.reactions.find((r) => r.id === id)),
)
</script>

<template>
  <details class="notebook-panel" aria-labelledby="notebook-title">
    <summary class="notebook-summary">
      <h2 id="notebook-title" class="notebook-title">{{ props.title }}</h2>
      <span class="chevron" aria-hidden="true">›</span>
    </summary>

    <div class="notebook-body">
      <p class="notebook-progress-label">
        Ditemukan {{ discoveredCount.value }} dari {{ total.value }}
      </p>
      <div
        class="notebook-progress"
        role="progressbar"
        aria-label="Progres penemuan"
        aria-valuemin="0"
        :aria-valuemax="total.value"
        :aria-valuenow="discoveredCount.value"
      >
        <div class="notebook-track">
          <div
            class="notebook-fill"
            :style="{ width: fillWidth.value + 'px' }"
            aria-hidden="true"
          ></div>
        </div>
      </div>

      <template v-if="discoveredCount.value === 0">
        <p class="notebook-empty">Belum ada penemuan. Coba campur dua bahan!</p>
      </template>

      <template v-else>
        <ul class="notebook-list" role="list">
          <li
            v-for="(reaction, idx) in discoveredItems"
            :key="reaction?.id ?? idx"
            class="notebook-item"
            :data-unknown="reaction ? undefined : 'true'"
            aria-label="Belum ditemukan"
          >
            <span class="item-text">{{ reaction?.resultName ?? '???' }}</span>
          </li>
        </ul>
      </template>
    </div>
  </details>
</template>

<style scoped>
.notebook-panel {
  min-width: 0;
  padding: var(--space-4);
  background: var(--color-surface);
  border: var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow-wrap: anywhere;
}

.notebook-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 0;
  margin: 0 0 var(--space-3) 0;
  cursor: pointer;
  list-style: none;
  border: none;
  background: transparent;
  font: inherit;
  color: inherit;
  -webkit-appearance: none;
  appearance: none;
}

.notebook-summary::-webkit-details-marker {
  display: none;
}

.notebook-title {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.chevron {
  color: var(--color-ink-muted);
}

.notebook-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.notebook-progress-label {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}

.notebook-progress {
  position: relative;
  width: 100%;
  max-width: 256px;
  height: 8px;
  background: var(--color-accent-soft);
  border-radius: var(--radius-pill);
  overflow: hidden;
}

.notebook-track {
  position: relative;
  width: 100%;
  height: 100%;
}

.notebook-fill {
  position: absolute;
  inset: 0;
  width: 0;
  background: var(--color-primary);
  border-radius: var(--radius-pill);
  transition: width var(--duration-base) var(--ease-out);
}

.notebook-empty {
  margin: 0;
  color: var(--color-ink-muted);
  line-height: var(--leading-relaxed);
}

.notebook-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.notebook-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 2.5rem;
  padding: var(--space-1) var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.notebook-item[data-unknown] {
  background: var(--color-surface-soft);
  justify-content: center;
  color: var(--color-ink-muted);
}

.item-text {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  overflow-wrap: anywhere;
}
</style>
