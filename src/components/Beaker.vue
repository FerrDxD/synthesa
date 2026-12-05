<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { BenchPhase } from '../composables/useBench'
import type { EffectSpec, Ingredient, MixOutcome } from '../domain/types'
import { planEffects } from '../fx/effects'
import type { Particle } from '../fx/particles'
import { drawParticles, MAX_PARTICLES, spawnParticles, stepParticles } from '../fx/particles'

const props = defineProps<{
  slots: [string | null, string | null]
  ingredients: Ingredient[]
  outcome: MixOutcome | null
  phase: BenchPhase
  reduceMotion: boolean
}>()

const emit = defineEmits<{ finished: [] }>()

const stageEl = ref<HTMLDivElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)

let ctx2d: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let rafId: number | null = null
let lastTs = 0
let spawned = false
let resizeObserver: ResizeObserver | null = null
let finishedEmitted = false

// Cairan mengikuti isi gelas (DESIGN §5.3): kosong transparan, satu slot warna
// bahan ±30%, dua slot warna hasil/campuran ±46%.
const _liquidColor = computed<string>(() => {
  const outcome = props.outcome
  if (outcome) {
    return outcome.kind === 'reaction' ? outcome.reaction.resultColor : outcome.blendColor
  }
  const id = props.slots[0] ?? props.slots[1]
  if (id) {
    return props.ingredients.find((i) => i.id === id)?.color ?? 'var(--color-surface-soft)'
  }
  return 'transparent'
})

const _liquidHeight = computed<string>(() => {
  if (props.outcome) return '46%'
  return props.slots[0] !== null || props.slots[1] !== null ? '30%' : '0%'
})

function effectsFor(outcome: MixOutcome): EffectSpec[] {
  const reduceMotion = props.reduceMotion
  if (outcome.kind === 'reaction') {
    return planEffects(outcome.reaction.effects, { reduceMotion })
  }
  return planEffects(
    [{ name: 'colorShift', intensity: 0.25, durationMs: 2000, color: outcome.blendColor }],
    { reduceMotion },
  )
}

function originX(): number {
  const c = canvasEl.value
  return c ? c.clientWidth / 2 : 0
}
function originY(): number {
  const c = canvasEl.value
  return c ? c.clientHeight * 0.6 : 0
}

const INSIDE_KINDS = new Set(['bubbles', 'sediment'])

function getCtx(): CanvasRenderingContext2D | null {
  if (ctx2d) return ctx2d
  const canvas = canvasEl.value
  if (!canvas) return null
  try {
    ctx2d = canvas.getContext('2d')
  } catch {
    ctx2d = null // jsdom / perangkat tanpa canvas
  }
  return ctx2d // null → lewati gambar
}

function resizeCanvas(): void {
  const canvas = canvasEl.value
  const stage = stageEl.value
  if (!canvas || !stage) return
  const rect = stage.getBoundingClientRect()
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
  const w = Math.max(1, Math.round(rect.width))
  const h = Math.max(1, Math.round(rect.height))
  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  const ctx = getCtx()
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function spawnForPlaying(): void {
  if (props.phase !== 'playing' || !props.outcome || spawned) return
  const effs = effectsFor(props.outcome)
  const origin = { x: originX(), y: originY() }
  for (const spec of effs) {
    particles.push(...spawnParticles(spec, origin, Math.random))
  }
  // total partikel ≤ MAX_PARTICLES; buang tertua lebih dulu
  if (particles.length > MAX_PARTICLES) {
    particles = particles.slice(particles.length - MAX_PARTICLES)
  }
  spawned = true
}

function drawFrame(ts: number): void {
  const dt = lastTs ? ts - lastTs : 16
  lastTs = ts

  spawnForPlaying()
  particles = stepParticles(particles, dt)
  if (particles.length > MAX_PARTICLES) {
    particles = particles.slice(particles.length - MAX_PARTICLES)
  }

  const ctx = getCtx()
  if (ctx) {
    const canvas = canvasEl.value
    const w = canvas?.clientWidth ?? 0
    const h = canvas?.clientHeight ?? 0
    ctx.clearRect(0, 0, w, h)

    // Urutan (DESIGN §6.5): latar panggung & cairan (CSS) → partikel dalam gelas → garis/kilau → luapan.
    const inside = particles.filter((p) => INSIDE_KINDS.has(p.kind))
    const overflow = particles.filter((p) => !INSIDE_KINDS.has(p.kind))

    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, h * 0.85) // kliping dasar dalam gelas; luapan di atas tidak dipotong keluar panggung (panggung clip)
    ctx.clip()
    drawParticles(ctx, inside)
    ctx.restore()

    drawParticles(ctx, overflow)
  }

  const playing = props.phase === 'playing' || particles.length > 0
  if (playing && !(typeof document !== 'undefined' && document.hidden)) {
    rafId = requestAnimationFrame(drawFrame)
  } else {
    rafId = null // hentikan loop saat idle
  }
}

function startLoop(): void {
  if (rafId !== null) return
  lastTs = 0
  rafId = requestAnimationFrame(drawFrame)
}

function stopLoop(): void {
  if (rafId !== null) cancelAnimationFrame(rafId)
  rafId = null
}

function onVisibility(): void {
  if (typeof document === 'undefined') return
  if (document.hidden) {
    stopLoop()
  } else if (props.phase === 'playing' || particles.length > 0) {
    startLoop()
  }
}

watch(
  () => props.phase,
  (phase, prev) => {
    if (phase === 'playing' && prev !== 'playing') {
      particles = []
      spawned = false
      finishedEmitted = false
      resizeCanvas()
      startLoop()
    }
    if (phase === 'showing' && !finishedEmitted) {
      finishedEmitted = true
      emit('finished')
    }
    if (phase === 'idle' || phase === 'filling') {
      particles = []
      stopLoop()
    }
  },
)

watch(
  () => props.outcome,
  () => {
    if (props.phase === 'playing') spawnForPlaying()
  },
)

onMounted(() => {
  resizeCanvas()
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)
  if (typeof ResizeObserver !== 'undefined' && stageEl.value) {
    resizeObserver = new ResizeObserver(() => resizeCanvas())
    resizeObserver.observe(stageEl.value)
  }
})

onBeforeUnmount(() => {
  stopLoop()
  if (typeof document !== 'undefined')
    document.removeEventListener('visibilitychange', onVisibility)
  resizeObserver?.disconnect()
  resizeObserver = null
  particles = []
})
</script>

<template>
  <div
    ref="stageEl"
    class="beaker-stage on-dark"
    :aria-busy="phase === 'playing' || undefined"
  >
    <div class="beaker" aria-hidden="true">
      <div
        class="beaker-liquid"
        :class="{ 'is-instant': reduceMotion }"
        :style="{ background: _liquidColor, height: _liquidHeight }"
      ></div>
    </div>
    <canvas ref="canvasEl" class="beaker-fx" aria-hidden="true" focusable="false"></canvas>
    <div class="beaker-glass" aria-hidden="true"></div>
    <span class="sr-only" role="status">
      {{ phase === 'playing' ? 'Reaksi sedang berlangsung.' : '' }}
    </span>
  </div>
</template>

<style scoped>
.beaker-stage {
  position: relative;
  display: grid;
  place-items: end center;
  min-height: clamp(var(--beaker-stage-min), 58vw, var(--beaker-stage-max));
  min-width: 0;
  overflow: clip;
  background: var(--gradient-stage);
  border: 1px solid var(--color-stage-1);
  border-radius: 20px;
}

.beaker {
  position: relative;
  width: min(58%, 15rem);
  height: 72%;
  min-height: 10rem;
  margin-bottom: var(--space-4);
  border: 5px solid var(--color-border-strong);
  border-top-width: 0;
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  overflow: hidden;
  z-index: var(--z-stage);
}

.beaker::before {
  content: '';
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  height: 5px;
  background: var(--color-border-strong);
  border-radius: var(--radius-pill);
}

.beaker-liquid {
  position: absolute;
  inset: auto 0 0 0;
  height: 48%;
  background: var(--color-surface-soft);
  transition: background-color var(--duration-base) var(--ease-out);
  z-index: var(--z-liquid);
}

.beaker-liquid.is-instant {
  transition: none;
}

.beaker-fx {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: var(--z-fx);
}

.beaker-glass {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(248, 250, 252, 0.12);
  z-index: var(--z-glass);
}

.beaker-glass::after {
  content: '';
  position: absolute;
  top: 12%;
  bottom: 18%;
  left: 14%;
  width: 8%;
  border-radius: var(--radius-pill);
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.35), transparent);
}
</style>
