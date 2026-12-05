<script setup lang="ts">
import type { Ingredient } from '../domain/types'

const props = withDefaults(
  defineProps<{
    ingredients: Ingredient[]
    disabled: boolean
    slots?: [string | null, string | null]
  }>(),
  { slots: () => [null, null] },
)

const _emit = defineEmits<{ pick: [id: string] }>()

function selectedSlots(id: string): string {
  const slots: string[] = []
  if (props.slots[0] === id) slots.push('1')
  if (props.slots[1] === id) slots.push('2')
  return slots.join(' ')
}

function _ariaLabel(name: string, id: string): string {
  const sel = selectedSlots(id)
  return sel ? `Pilih ${name}, terpilih di slot ${sel}` : `Pilih ${name}`
}
</script>

<template>
  <section class="shelf" aria-labelledby="shelf-title">
    <h2 id="shelf-title">Rak bahan</h2>
    <ul class="shelf-grid" role="list">
      <li v-for="ingredient in ingredients" :key="ingredient.id">
        <button
          type="button"
          class="ingredient-button"
          :data-selected="selectedSlots(ingredient.id) || undefined"
          :disabled="disabled"
          :aria-disabled="disabled || undefined"
          :aria-label="_ariaLabel(ingredient.name, ingredient.id)"
          @click="_emit('pick', ingredient.id)"
        >
          <span
            class="ingredient-swatch"
            aria-hidden="true"
            :style="{ '--swatch': ingredient.color }"
          ></span>
          <span class="ingredient-name">{{ ingredient.name }}</span>
          <span v-if="selectedSlots(ingredient.id)" class="ingredient-badge" aria-hidden="true">{{
            selectedSlots(ingredient.id)
          }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.shelf {
  min-width: 0;
}

.shelf h2 {
  margin-bottom: var(--space-3);
  font-size: var(--text-lg);
}

.shelf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(5.25rem, 1fr));
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.shelf-grid li {
  min-width: 0;
}

.ingredient-button {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  width: 100%;
  min-width: var(--tap-min);
  min-height: 4.5rem;
  padding: var(--space-2);
  background: var(--color-surface);
  border: var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--color-ink);
  text-align: center;
  overflow-wrap: anywhere;
}

.ingredient-button:hover:not(:disabled) {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.ingredient-button[data-selected] {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
}

.ingredient-button:disabled {
  background: var(--color-disabled-bg);
  color: var(--color-disabled-ink);
  cursor: not-allowed;
}

.ingredient-swatch {
  width: 1.5rem;
  height: 1.5rem;
  background: var(--swatch, var(--color-surface-soft));
  border: 2px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.ingredient-name {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  line-height: var(--leading-snug);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ingredient-badge {
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  min-width: 1.25rem;
  padding: 0 0.25rem;
  background: var(--color-primary-soft);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-pill);
  color: var(--color-primary-strong);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}
</style>
