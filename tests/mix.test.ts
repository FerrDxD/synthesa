import { describe, expect, it } from 'vitest'
import { blendHex, mix } from '../src/domain/mix'
import type { Ingredient, Reaction } from '../src/domain/types'

const ingredients: Ingredient[] = [
  { id: 'soda-kue', name: 'Soda kue', color: '#f5f5f0', category: 'rumah-tangga' },
  { id: 'cuka', name: 'Cuka', color: '#e8f1d4', category: 'rumah-tangga' },
  { id: 'garam', name: 'Garam', color: '#ffffff', category: 'rumah-tangga' },
]

const reactions: Reaction[] = [
  {
    id: 'soda-kue-cuka',
    a: 'soda-kue',
    b: 'cuka',
    resultName: 'Busa karbon dioksida',
    formula: 'CO₂',
    resultColor: '#f3f7ea',
    effects: [{ name: 'bubbles', intensity: 0.8, durationMs: 3500 }],
    explanation: 'Asam cuka bertemu soda kue dan melepaskan gas.',
    tags: ['busa'],
  },
]

describe('mix', () => {
  it('menemukan reaksi untuk pasangan, urutan aId/bId tidak berpengaruh', () => {
    const ab = mix(ingredients, reactions, 'soda-kue', 'cuka')
    const ba = mix(ingredients, reactions, 'cuka', 'soda-kue')

    expect(ab).toEqual({ kind: 'reaction', reaction: reactions[0] })
    expect(ba).toEqual({ kind: 'reaction', reaction: reactions[0] })
  })

  it('bahan dengan dirinya sendiri → none dengan warna bahan itu', () => {
    expect(mix(ingredients, reactions, 'garam', 'garam')).toEqual({
      kind: 'none',
      blendColor: '#ffffff',
    })
  })

  it('bahan yang sama tetap none meskipun ada reaksi dengan bahan lain', () => {
    expect(mix(ingredients, reactions, 'soda-kue', 'soda-kue')).toEqual({
      kind: 'none',
      blendColor: '#f5f5f0',
    })
  })

  it('pasangan tanpa reaksi → none dengan blendHex dua warna', () => {
    expect(mix(ingredients, reactions, 'garam', 'soda-kue')).toEqual({
      kind: 'none',
      blendColor: blendHex('#ffffff', '#f5f5f0'),
    })
  })
})

describe('blendHex', () => {
  it('merata-ratakan kanal RGB', () => {
    expect(blendHex('#ff0000', '#0000ff')).toBe('#800080')
    expect(blendHex('#000000', '#ffffff')).toBe('#808080')
  })

  it('membulatkan setiap kanal', () => {
    expect(blendHex('#000000', '#010101')).toBe('#010101')
  })

  it('tidak bergantung urutan dan case', () => {
    expect(blendHex('#FF0000', '#0000ff')).toBe(blendHex('#0000FF', '#ff0000'))
  })

  it('menghasilkan #rrggbb huruf kecil', () => {
    expect(blendHex('#ABCDEF', '#ABCDEF')).toBe('#abcdef')
  })
})
