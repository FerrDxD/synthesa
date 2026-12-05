<script setup lang="ts">
import type { Mission } from '../domain/types'

const props = withDefaults(
  defineProps<{
    mission: Mission | undefined
    noAlternative?: boolean
    missionCompleted?: boolean
  }>(),
  { noAlternative: false, missionCompleted: false },
)

const emit = defineEmits<{ skip: [] }>()
</script>

<template>
  <section class="mission-card" aria-labelledby="mission-label">
    <p id="mission-label" class="mission-label">Misi</p>

    <template v-if="props.mission">
      <p class="mission-text">{{ props.mission.text }}</p>
      <p v-if="props.missionCompleted" class="mission-complete" role="status">Misi selesai!</p>
      <button
        type="button"
        class="mission-skip"
        aria-label="Lewati misi ini"
        @click="emit('skip')"
      >
        Lewati
      </button>
    </template>

    <template v-else-if="props.noAlternative">
      <p class="mission-text">Semua misi selesai. Bebas bereksperimen!</p>
      <p class="mission-note">Belum ada misi lain. Coba misi ini dulu.</p>
    </template>

    <template v-else>
      <p class="mission-text mission-text--done">Semua misi selesai. Bebas bereksperimen!</p>
    </template>
  </section>
</template>

<style scoped>
.mission-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
  padding: var(--space-4);
  background: var(--color-accent-soft);
  border: var(--border-strong);
  border-color: var(--color-accent);
  border-radius: var(--radius-md);
}

.mission-card:has(.mission-text--done) {
  background: var(--color-success-soft);
  border-color: var(--color-success);
}

.mission-label {
  margin: 0;
  color: var(--color-accent-ink);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

.mission-text {
  margin: 0;
  font-weight: var(--weight-bold);
  overflow-wrap: anywhere;
}

.mission-text--done {
  color: var(--color-success);
}

.mission-note {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

.mission-complete {
  margin: 0;
  color: var(--color-success);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}

.mission-skip {
  align-self: stretch;
  min-height: var(--tap-min);
  margin-top: var(--space-1);
  padding: var(--space-2) var(--space-4);
  background: var(--color-surface);
  border: var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--color-ink);
  font-weight: var(--weight-bold);
}
</style>
