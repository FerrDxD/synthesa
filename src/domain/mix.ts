import type { Ingredient, MixOutcome, Reaction } from './types'

/** Pasangan bahan tanpa urutan: `[a,b].sort()`. */
function samePair(a: string, b: string, x: string, y: string): boolean {
  return [a, b].sort().join('|') === [x, y].sort().join('|')
}

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Rata-rata kanal RGB, dibulatkan. Output `#rrggbb`. */
export function blendHex(c1: string, c2: string): string {
  const [r1, g1, b1] = toRgb(c1)
  const [r2, g2, b2] = toRgb(c2)
  const channel = (a: number, b: number) =>
    Math.round((a + b) / 2)
      .toString(16)
      .padStart(2, '0')
  return `#${channel(r1, r2)}${channel(g1, g2)}${channel(b1, b2)}`.toLowerCase()
}

/**
 * Campur dua bahan. Urutan `aId`/`bId` tidak berpengaruh.
 * `aId === bId` → `none` dengan warna bahan itu.
 * Pasangan tanpa reaksi → `none` dengan `blendHex`.
 */
export function mix(
  ingredients: Ingredient[],
  reactions: Reaction[],
  aId: string,
  bId: string,
): MixOutcome {
  const a = ingredients.find((i) => i.id === aId)
  const b = ingredients.find((i) => i.id === bId)
  const colorA = a?.color ?? '#000000'
  const colorB = b?.color ?? '#000000'

  if (aId === bId) {
    return { kind: 'none', blendColor: colorA }
  }

  const reaction = reactions.find((r) => samePair(r.a, r.b, aId, bId))
  if (reaction) {
    return { kind: 'reaction', reaction }
  }

  return { kind: 'none', blendColor: blendHex(colorA, colorB) }
}
