import { describe, expect, it } from 'vitest'
import { normalizeUiTheme, resolveUiTheme, uiThemeComponents, uiThemeCss, UI_DEFAULT_COLORS, UI_THEME_PRESETS } from '../shared/uiTheme'
import { resolveFinanceIcon, themeIcons } from '../shared/uiThemeIcons'
import { UI_ICON_SETS, UI_PRESET_IDS } from '../shared/uiThemeTypes'

describe('Planilha theme presets', () => {
  it('uses Liquid Glass for new households and honors an explicit Neon choice', () => {
    expect(normalizeUiTheme(undefined)).toEqual({ version: 1, preset: 'glass' })
    expect(resolveUiTheme(undefined).colors).toEqual(resolveUiTheme({ preset: 'glass' }).colors)
    expect(resolveUiTheme({ preset: 'neon' }).colors.primary).toBe('neon-green')
  })

  it('offers only Neon and Liquid Glass, both complete in light and dark', () => {
    expect(UI_THEME_PRESETS.map(preset => preset.id)).toEqual([...UI_PRESET_IDS])
    expect([...UI_PRESET_IDS]).toEqual(['neon', 'glass'])
    for (const preset of UI_THEME_PRESETS) for (const mode of ['light', 'dark'] as const) {
      const css = uiThemeCss({ preset: preset.id }, mode)
      expect(css).not.toContain('undefined')
      expect(css).not.toContain('NaN')
      expect(UI_ICON_SETS).toContain(resolveUiTheme({ preset: preset.id }).icons)
    }
    expect(uiThemeComponents({ preset: 'glass' })).toHaveProperty('button.slots.base', 'rounded-full')
  })

  it('rejects malformed stored preferences, including retired presets', () => {
    expect(normalizeUiTheme({ preset: 'not-real', colors: { primary: 'blue', neutral: 'script', unknown: 'red' }, font: 'url(unsafe)', icons: 'arbitrary', radius: -1 })).toEqual({ version: 1, preset: 'glass', colors: { primary: 'blue' } })
    expect(normalizeUiTheme({ preset: 'mint' })).toEqual({ version: 1, preset: 'glass' })
    expect(normalizeUiTheme({ preset: 'glass', radius: 0, font: 'Inter', icons: 'tabler' })).toEqual({ version: 1, preset: 'glass', radius: 0, font: 'Inter', icons: 'tabler' })
  })

  it('lets every semantic role be overridden on top of a preset', () => {
    const colors = { primary: 'rose', secondary: 'indigo', success: 'teal', info: 'cyan', warning: 'amber', error: 'orange', neutral: 'stone' }
    expect(resolveUiTheme({ preset: 'glass', colors }).colors).toEqual(colors)
    expect(UI_DEFAULT_COLORS.primary).toBe('green')
  })

  it('resolves finance aliases and all Nuxt UI glyphs for every installed icon family', () => {
    for (const family of UI_ICON_SETS) {
      expect(Object.keys(themeIcons[family]).sort()).toEqual(Object.keys(themeIcons.lucide).sort())
      for (const name of ['grid', 'calendar', 'settings', 'plus', 'warning', 'card', 'edit', 'export', 'close']) expect(resolveFinanceIcon(name, family)).toMatch(/^i-/)
    }
    expect(resolveFinanceIcon('plus', 'bootstrap')).toBe('i-bi-plus')
    expect(resolveFinanceIcon('i-lucide-credit-card', 'bootstrap')).toBe('i-lucide-credit-card')
  })
})
