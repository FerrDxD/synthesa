<script setup lang="ts">
import { computed } from 'vue'
import type { MixOutcome } from '../domain/types'

const props = defineProps<{
  outcome: MixOutcome
  isNewDiscovery: boolean
}>()

const _reaction = computed(() =>
  props.outcome.kind === 'reaction' ? props.outcome.reaction : null,
)
</script>

<template>
  <article
    class="result-card"
    :class="{ 'result-card--none': outcome.kind === 'none' }"
    :data-new-discovery="props.isNewDiscovery && outcome.kind === 'reaction' ? 'true' : undefined"
  >
    <span class="result-bar" aria-hidden="true"></span>

    <template v-if="_reaction">
      <span v-if="props.isNewDiscovery" class="result-new">Penemuan baru!</span>
      <h3 class="result-name">{{ _reaction.resultName }}</h3>
      <span v-if="_reaction.formula" class="result-formula">{{ _reaction.formula }}</span>
      <p class="result-explanation">{{ _reaction.explanation }}</p>
      <p v-if="_reaction.hazard" class="result-hazard">
        <strong class="result-hazard__title">Jangan dicoba di rumah.</strong>
        <span>{{ _reaction.hazard }}</span>
      </p>
    </template>

    <template v-else>
      <h3 class="result-name">Tidak terjadi apa-apa, tapi tercampur rata.</h3>
    </template>
  </article>
</template>

<style scoped>
.result-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4);
  background: var(--color-surface);
  border: var(--border-subtle);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow-wrap: anywhere;
}

.result-card--none {
  background: var(--color-surface-soft);
}

.result-bar {
  display: block;
  height: 0.5rem;
  background: var(--color-accent);
  border-radius: var(--radius-xs);
}

.result-name {
  margin: 0;
  font-size: var(--text-xl);
  line-height: var(--leading-snug);
  letter-spacing: -0.01em;
}

.result-formula {
  align-self: flex-start;
  padding: 0.25rem var(--space-2);
  background: var(--color-primary-soft);
  border-radius: var(--radius-pill);
  color: var(--color-primary-strong);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
}

.result-explanation {
  margin: 0;
  color: var(--color-ink-muted);
  line-height: var(--leading-relaxed);
  max-width: 60ch;
}

.result-hazard {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0;
  padding: var(--space-3);
  background: var(--color-danger-soft);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-md);
}

.result-hazard__title {
  color: var(--color-danger);
  font-weight: var(--weight-bold);
}

.result-new {
  align-self: flex-start;
  padding: 0.25rem var(--space-2);
  background: var(--color-accent-soft);
  border-radius: var(--radius-pill);
  color: var(--color-accent-ink);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
}
</style>
