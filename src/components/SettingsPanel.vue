<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    reduceMotion: boolean
    title?: string
    confirm?: boolean
    confirmDone?: boolean
  }>(),
  { title: 'Pengaturan', confirm: false, confirmDone: false },
)

const _emit = defineEmits<{ toggleReduceMotion: []; reset: [] }>()

const _toggleState = computed(() => (props.reduceMotion ? 'Aktif' : 'Nonaktif'))
</script>

<template>
  <details class="settings-panel" aria-labelledby="settings-title">
    <summary class="settings-summary">
      <h2 id="settings-title" class="settings-title">{{ props.title }}</h2>
      <span class="chevron" aria-hidden="true">›</span>
    </summary>

    <div class="settings-body">
      <p class="settings-title-text">{{ props.title }}</p>

      <div class="toggle-row">
        <label class="toggle-label">Kurangi kilatan dan getar</label>
        <button
          type="button"
          class="switch"
          :class="{ 'is-instant': reduceMotion }"
          role="switch"
          :aria-checked="reduceMotion ? 'true' : 'false'"
          :aria-label="`Kurangi kilatan dan getar, ${_toggleState}`"
          @click="_emit('toggleReduceMotion')"
        >
          <span class="switch-track" aria-hidden="true">
            <span class="switch-knob"></span>
          </span>
          <span class="toggle-state">{{ _toggleState }}</span>
        </button>
      </div>

      <p class="storage-note">Data bisa hilang jika data browser dibersihkan.</p>

      <template v-if="props.confirmDone">
        <div class="confirm-done" role="status" aria-live="polite">Progres dihapus.</div>
      </template>

      <template v-else-if="props.confirm">
        <p class="confirm-text">Hapus semua penemuan dan progres misi?</p>
        <button type="button" class="button-yes" @click="_emit('reset')">Ya, hapus</button>
        <button type="button" class="button-cancel" @click="_emit('reset')">Batal</button>
      </template>

      <template v-else>
        <button type="button" class="button-reset" @click="_emit('reset')">Reset progres</button>
      </template>
    </div>
  </details>
</template>

<style scoped>
.settings-panel {
  min-width: 0;
  padding: var(--space-4);
  background: var(--color-surface);
  border: var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow-wrap: anywhere;
}

.settings-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: 3.5rem;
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

.settings-summary::-webkit-details-marker {
  display: none;
}

.settings-title {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.chevron {
  color: var(--color-ink-muted);
}

.settings-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.settings-title-text {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  min-height: var(--tap-min);
}

.toggle-label {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-width: var(--tap-min);
  min-height: var(--tap-min);
  padding: var(--space-2);
  background: transparent;
  border: none;
  cursor: pointer;
  touch-action: manipulation;
}

.switch-track {
  position: relative;
  width: 48px;
  height: 28px;
  padding: 4px;
  background: var(--color-disabled-bg);
  border-radius: var(--radius-pill);
  transition: background-color var(--duration-base) var(--ease-out);
}

.switch-knob {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 20px;
  height: 20px;
  background: var(--color-surface);
  border-radius: var(--radius-pill);
  transition: left var(--duration-base) var(--ease-out);
}

.switch[aria-checked='true'] .switch-track {
  background: var(--color-primary);
}

.switch[aria-checked='true'] .switch-knob {
  left: 24px;
}

.switch.is-instant .switch-track,
.switch.is-instant .switch-knob {
  transition: none;
}

.toggle-state {
  margin-left: var(--space-2);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}

.storage-note {
  margin: 0;
  color: var(--color-ink-muted);
  font-size: var(--text-xs);
  line-height: var(--leading-relaxed);
}

.confirm-text {
  margin: 0;
  color: var(--color-danger);
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.confirm-done {
  color: var(--color-success);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}

.button-reset,
.button-yes,
.button-cancel {
  width: 100%;
  min-height: var(--tap-min);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
  touch-action: manipulation;
}

.button-reset {
  background: var(--color-surface);
  border: var(--border-strong);
  border-color: var(--color-danger);
  color: var(--color-danger);
}

.button-yes {
  background: var(--color-danger);
  border: none;
  color: var(--color-surface);
}

.button-cancel {
  background: var(--color-surface);
  border: var(--border-strong);
  color: var(--color-ink);
}
</style>
