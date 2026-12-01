import type { ThemeDoc } from './uiThemeTypes'

export interface ThemePreset {
  id: string
  name: string
  description: string
  doc: ThemeDoc
}

export const presets: ThemePreset[] = [{
  id: 'neon',
  name: 'Neon',
  description: 'Grafite quase preto com sinais em neon; no claro, cinza-azulado suave.',
  doc: {
    version: 1,
    palettes: {
      'neon-green': { shades: { 50: '#E6FFF3', 100: '#C2FFE2', 200: '#8DFFC8', 300: '#5CFFB1', 400: '#39FF9F', 500: '#007A45', 600: '#006B3C', 700: '#005A33', 800: '#04442A', 900: '#06301F', 950: '#031A11' } },
      'neon-cyan': { shades: { 50: '#E6FCFF', 100: '#C2F6FF', 200: '#8DEFFF', 300: '#5CE9FF', 400: '#34E7FF', 500: '#006C85', 600: '#005E74', 700: '#004F61', 800: '#03404E', 900: '#062F39', 950: '#031B21' } },
      'neon-magenta': { shades: { 50: '#FFE8F5', 100: '#FFC7E6', 200: '#FF9AD2', 300: '#FF70C2', 400: '#FF4FB8', 500: '#A3005F', 600: '#8E0053', 700: '#770046', 800: '#5E0038', 900: '#430028', 950: '#260016' } },
      'neon-amber': { shades: { 50: '#FFF8E6', 100: '#FFEDC2', 200: '#FFDF8D', 300: '#FFD25E', 400: '#FFC53D', 500: '#7A4F00', 600: '#6B4500', 700: '#5A3A00', 800: '#472E00', 900: '#332100', 950: '#1F1400' } },
      'neon-ink': { shades: { 50: '#E8ECF5', 100: '#E1E4EB', 200: '#D5D9E1', 300: '#C2C8D3', 400: '#A9B1C6', 500: '#7C86A0', 600: '#4E5669', 700: '#2A3147', 800: '#171B28', 900: '#0B0D14', 950: '#07080C' } }
    },
    colors: { primary: 'neon-green', secondary: 'neon-cyan', success: 'neon-green', info: 'neon-cyan', warning: 'neon-amber', error: 'neon-magenta', neutral: 'neon-ink' },
    radius: 0.375,
    font: { sans: 'Geist', mono: 'Geist Mono' },
    style: {
      tokenShades: {
        '--ui-bg': { light: 100, dark: 950 },
        '--ui-bg-muted': { light: 200, dark: 900 },
        '--ui-bg-elevated': { light: 50, dark: 900 },
        '--ui-bg-accented': { light: 300, dark: 800 },
        '--ui-bg-inverted': { light: 900, dark: 50 },
        '--ui-text-dimmed': { light: 600, dark: 500 },
        '--ui-text-muted': { light: 600, dark: 400 },
        '--ui-text-toned': { light: 700, dark: 300 },
        '--ui-text': { light: 900, dark: 50 },
        '--ui-text-highlighted': { light: 950, dark: 'white' },
        '--ui-text-inverted': { light: 50, dark: 950 },
        '--ui-border': { light: 300, dark: 800 },
        '--ui-border-muted': { light: 200, dark: 900 },
        '--ui-border-accented': { light: 400, dark: 700 }
      }
    }
  }
}, {
  id: 'glass',
  name: 'Liquid Glass',
  description: 'Menus e barras de vidro sobre o conteúdo, cantos arredondados.',
  doc: {
    version: 1,
    palettes: {
      'glass-green': { shades: { 50: '#EAFBF0', 100: '#CDF5DA', 200: '#A0EBBA', 300: '#72E29A', 400: '#4CD97B', 500: '#1E7B36', 600: '#1A6B2F', 700: '#155A27', 800: '#10461F', 900: '#0B3216', 950: '#061C0C' } },
      'glass-blue': { shades: { 50: '#EAF4FF', 100: '#CCE5FF', 200: '#99CBFF', 300: '#75BDFF', 400: '#5AB0FF', 500: '#0062CC', 600: '#0055B3', 700: '#004899', 800: '#003A7A', 900: '#002A59', 950: '#001833' } },
      'glass-orange': { shades: { 50: '#FFF5E6', 100: '#FFE6BF', 200: '#FFD08A', 300: '#FFC066', 400: '#FFB340', 500: '#9A5B00', 600: '#864F00', 700: '#704200', 800: '#593400', 900: '#402500', 950: '#261600' } },
      'glass-red': { shades: { 50: '#FFECEC', 100: '#FFCFCF', 200: '#FFA3A3', 300: '#FF8585', 400: '#FF6B6B', 500: '#C4001A', 600: '#AB0017', 700: '#900013', 800: '#73000F', 900: '#53000B', 950: '#300006' } },
      'glass-gray': { shades: { 50: '#F7F8FA', 100: '#EEF1F6', 200: '#E3E6ED', 300: '#D3D6DF', 400: '#B4B8C5', 500: '#8E93A3', 600: '#6B7183', 700: '#4B5163', 800: '#262A33', 900: '#16181E', 950: '#0B0C10' } }
    },
    colors: { primary: 'glass-green', secondary: 'glass-blue', success: 'glass-green', info: 'glass-blue', warning: 'glass-orange', error: 'glass-red', neutral: 'glass-gray' },
    radius: 0.75,
    font: { sans: 'Geist', mono: 'Geist Mono' },
    style: {
      tokenShades: {
        '--ui-bg': { dark: 950 },
        '--ui-bg-muted': { light: 100, dark: 900 },
        '--ui-bg-elevated': { light: 50, dark: 900 },
        '--ui-bg-accented': { light: 200, dark: 800 },
        '--ui-text-dimmed': { light: 600, dark: 500 },
        '--ui-text-muted': { light: 600, dark: 400 },
        '--ui-text': { light: 800, dark: 100 },
        '--ui-text-highlighted': { light: 950, dark: 50 },
        '--ui-text-inverted': { dark: 950 }
      }
    },
    components: {
      button: { slots: { base: 'rounded-full' } }
    }
  }
}]
