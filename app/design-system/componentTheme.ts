export const glassComponentTheme = {
  card: { slots: { root: 'finance-card', title: 'finance-card-title' } },
  button: { slots: { base: 'finance-button' } },
  tabs: { variants: { variant: { pill: { list: 'liquid-glass glass-tabs', indicator: 'glass-tab-indicator' } } } },
  popover: { slots: { content: 'liquid-glass glass-popup' } },
  dropdownMenu: { slots: { content: 'liquid-glass glass-popup' } },
  selectMenu: { slots: { base: 'ios-field', content: 'liquid-glass glass-popup' } },
  select: { slots: { base: 'ios-field', content: 'liquid-glass glass-popup' } },
  input: { slots: { base: 'ios-field' } },
  textarea: { slots: { base: 'ios-field' } },
  alert: { slots: { root: 'ios-group' } },
  empty: { slots: { root: 'ios-group' } },
  toast: { slots: { root: 'liquid-glass glass-popup' } },
}
