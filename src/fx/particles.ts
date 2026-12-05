import type { EffectName, EffectSpec } from '../domain/types'

/** Maksimum partikel hidup di panggung / per efek. */
export const MAX_PARTICLES = 400

export interface Particle {
  kind: EffectName
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

/** Efek tanpa partikel (`docs/DESIGN.md` §6.2). */
const NON_PARTICLE_KINDS: ReadonlySet<EffectName> = new Set([
  'colorShift',
  'flash',
  'shake',
  'glow',
])

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Jumlah partikel per kind; angka `docs/DESIGN.md` §6.4. */
function particleCount(kind: EffectName, intensity: number): number {
  const i = clamp01(intensity)
  switch (kind) {
    case 'bubbles':
      return clampInt(18 + 42 * i, 1, MAX_PARTICLES)
    case 'foam':
      return clampInt(20 + 30 * i, 1, MAX_PARTICLES)
    case 'smoke':
      return clampInt(14 + 22 * i, 1, MAX_PARTICLES)
    case 'steam':
      return clampInt(10 + 18 * i, 1, MAX_PARTICLES)
    case 'sparks':
      return clampInt(16 + 28 * i, 1, MAX_PARTICLES)
    case 'sediment':
      return clampInt(20 + 40 * i, 1, MAX_PARTICLES)
    case 'boom':
      return clampInt(12 + 18 * i, 1, MAX_PARTICLES)
    default:
      return 0
  }
}

/**
 * Bangkitkan partikel dari `spec` di `origin`. `rng` disuntikkan (0..1).
 * Tidak pernah > `MAX_PARTICLES`. Efek non-partikel → [].
 */
export function spawnParticles(
  spec: EffectSpec,
  origin: { x: number; y: number },
  rng: () => number,
): Particle[] {
  if (NON_PARTICLE_KINDS.has(spec.name)) {
    return []
  }

  const count = particleCount(spec.name, spec.intensity)
  const color = spec.color ?? '#ffffff'
  const life = Math.max(1, spec.durationMs)
  const baseSize = 1.5 + clamp01(spec.intensity) * 3
  const speed = 20 + clamp01(spec.intensity) * 120

  const particles: Particle[] = []
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2
    const dist = rng() * speed
    particles.push({
      kind: spec.name,
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * dist,
      vy: Math.sin(angle) * dist,
      life,
      maxLife: life,
      size: baseSize + rng() * 2,
      color,
    })
  }
  return particles.slice(0, MAX_PARTICLES)
}

/** Majukan `dtMs`; buang `life <= 0`. Fungsi murni. */
export function stepParticles(ps: Particle[], dtMs: number): Particle[] {
  const dt = dtMs / 1000
  const next: Particle[] = []
  for (const p of ps) {
    const life = p.life - dtMs
    if (life <= 0) {
      continue
    }
    next.push({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      life,
    })
  }
  return next
}

/**
 * Gambar bulat/lembut berwarna cerah; **tanpa teks**; opasitas dari `life`.
 * Additive `lighter` hanya `glow` + `sparks`. `ctx` `null`/gagal → lewati tanpa error.
 */
export function drawParticles(ctx: CanvasRenderingContext2D, ps: Particle[]): void {
  if (!ctx) {
    return
  }
  ctx.save()
  const previousComposite = ctx.globalCompositeOperation
  for (const p of ps) {
    const alpha = clamp01(p.maxLife > 0 ? p.life / p.maxLife : 0)
    if (alpha <= 0) {
      continue
    }
    const additive = p.kind === 'glow' || p.kind === 'sparks'
    ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over'
    ctx.globalAlpha = alpha * 0.85
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, Math.max(0.5, p.size * (0.5 + alpha * 0.5)), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = previousComposite
  ctx.globalAlpha = 1
  ctx.restore()
}
