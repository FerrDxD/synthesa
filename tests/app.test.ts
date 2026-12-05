import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'

describe('App shell', () => {
  it('menampilkan wordmark sebagai heading halaman', () => {
    const wrapper = mount(App)

    expect(wrapper.get('h1').text()).toBe('Synthesa')
  })

  it('memberi label aksesibel pada tautan brand', () => {
    const wrapper = mount(App)

    expect(wrapper.get('a.app-brand__link').attributes('aria-label')).toBe('Synthesa, ke meja lab')
  })

  it('menampilkan catatan keselamatan di footer', () => {
    const wrapper = mount(App)

    expect(wrapper.get('footer').text()).toContain('Bukan panduan praktik di dunia nyata.')
  })
})
