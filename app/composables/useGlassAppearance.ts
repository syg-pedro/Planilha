export interface GlassAppearance {
  tint: number
  solid: boolean
  still: boolean
}

export const useGlassAppearance = () => useState<GlassAppearance>('glass-appearance', () => ({
  tint: 45,
  solid: false,
  still: false,
}))
