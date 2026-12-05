import { describe, expect, it } from 'vitest'
import ingredientsData from '../src/data/ingredients.json'
import missionsData from '../src/data/missions.json'
import reactionsData from '../src/data/reactions.json'
import type { Ingredient, Mission, Reaction } from '../src/domain/types'

const ingredients = ingredientsData as Ingredient[]
const reactions = reactionsData as Reaction[]
const missions = missionsData as Mission[]

const EFFECT_NAMES: string[] = [
  'colorShift',
  'bubbles',
  'smoke',
  'steam',
  'foam',
  'sparks',
  'flash',
  'boom',
  'glow',
  'shake',
  'sediment',
]

const MISSION_TAGS: string[] = ['busa', 'menyala', 'berubah-warna', 'asap', 'ledakan']

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
const KEBAB_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const FORBIDDEN_COPY = /\b(gram|ml|liter|°c|suhu|resep|langkah|cara membuat)\b/i
const FORMULA_EQUATION = /[=→+]/

const ingredientIds = new Set(ingredients.map((ingredient) => ingredient.id))
const reactionTags = new Set(reactions.flatMap((reaction) => reaction.tags))

function pairKey(a: string, b: string): string {
  return [a, b].sort().join('|')
}

function sentenceCount(text: string): number {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0).length
}

describe('ingredients.json', () => {
  it('has at least 20 ingredients with unique kebab-case ids', () => {
    expect(ingredients.length).toBeGreaterThanOrEqual(20)

    const ids = ingredients.map((ingredient) => ingredient.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(KEBAB_ID)
    }
  })

  it('uses a valid category, hex color, and non-empty name for every ingredient', () => {
    for (const ingredient of ingredients) {
      expect(['rumah-tangga', 'lab-sekolah']).toContain(ingredient.category)
      expect(ingredient.color).toMatch(HEX_COLOR)
      expect(ingredient.name.trim().length).toBeGreaterThan(0)
    }
  })
})

describe('reactions.json', () => {
  it('has at least 40 reactions with unique ids and unordered pairs', () => {
    expect(reactions.length).toBeGreaterThanOrEqual(40)

    const ids = reactions.map((reaction) => reaction.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(KEBAB_ID)
    }

    const pairs = reactions.map((reaction) => pairKey(reaction.a, reaction.b))
    expect(new Set(pairs).size).toBe(pairs.length)
  })

  it('references known ingredients and never mixes an ingredient with itself', () => {
    for (const reaction of reactions) {
      expect(ingredientIds.has(reaction.a)).toBe(true)
      expect(ingredientIds.has(reaction.b)).toBe(true)
      expect(reaction.a).not.toBe(reaction.b)
    }
  })

  it('has a result name, result color, and at least one effect', () => {
    for (const reaction of reactions) {
      expect(reaction.resultName.trim().length).toBeGreaterThan(0)
      expect(reaction.resultColor).toMatch(HEX_COLOR)
      expect(reaction.effects.length).toBeGreaterThan(0)
    }
  })

  it('uses known effects with clamped intensity and duration', () => {
    for (const reaction of reactions) {
      for (const effect of reaction.effects) {
        expect(EFFECT_NAMES).toContain(effect.name)
        expect(effect.intensity).toBeGreaterThanOrEqual(0)
        expect(effect.intensity).toBeLessThanOrEqual(1)
        expect(effect.durationMs).toBeGreaterThanOrEqual(2000)
        expect(effect.durationMs).toBeLessThanOrEqual(5000)

        if (effect.color !== undefined) {
          expect(effect.color).toMatch(HEX_COLOR)
        }
      }
    }
  })

  it('keeps explanations to two sentences and hazards to one', () => {
    for (const reaction of reactions) {
      expect(sentenceCount(reaction.explanation)).toBeLessThanOrEqual(2)

      if (reaction.hazard !== undefined) {
        expect(sentenceCount(reaction.hazard)).toBe(1)
        expect(reaction.hazard).not.toMatch(/^(jangan|hindari|jauhkan)\b/i)
        expect(reaction.hazard).not.toMatch(/pertolongan pertama/i)
      }
    }
  })

  it('does not contain dosages, temperatures, or how-to language', () => {
    for (const reaction of reactions) {
      expect(reaction.resultName).not.toMatch(FORBIDDEN_COPY)
      expect(reaction.explanation).not.toMatch(FORBIDDEN_COPY)

      if (reaction.hazard !== undefined) {
        expect(reaction.hazard).not.toMatch(FORBIDDEN_COPY)
      }

      if (reaction.formula !== undefined) {
        expect(reaction.formula.trim().length).toBeGreaterThan(0)
        expect(reaction.formula).not.toMatch(FORMULA_EQUATION)
      }
    }
  })

  it('uses only known mission tags without duplicates', () => {
    for (const reaction of reactions) {
      expect(new Set(reaction.tags).size).toBe(reaction.tags.length)

      for (const tag of reaction.tags) {
        expect(MISSION_TAGS).toContain(tag)
      }
    }
  })

  it('gives every known mission tag at least one reaction', () => {
    for (const tag of MISSION_TAGS) {
      expect(reactionTags.has(tag)).toBe(true)
    }
  })
})

describe('missions.json', () => {
  it('has unique kebab-case ids and non-empty text', () => {
    const ids = missions.map((mission) => mission.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const mission of missions) {
      expect(mission.id).toMatch(KEBAB_ID)
      expect(mission.text.trim().length).toBeGreaterThan(0)
    }
  })

  it('uses a known tag that is reachable through at least one reaction', () => {
    for (const mission of missions) {
      expect(MISSION_TAGS).toContain(mission.tag)
      expect(reactionTags.has(mission.tag)).toBe(true)
    }
  })
})
