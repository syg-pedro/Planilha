import { glassComponentTheme } from './design-system/componentTheme'

export default defineAppConfig({
  ui: {
    ...glassComponentTheme,
    colors: { primary: 'green', secondary: 'blue', success: 'green', info: 'blue', warning: 'yellow', error: 'red', neutral: 'slate' }
  }
})
