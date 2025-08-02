import type { App } from 'vue'
import { createI18n } from 'vue-i18n'
import { useLocaleStoreWithOut } from '@/store/modules/locale'
import type { I18n, I18nOptions } from 'vue-i18n'
import { setHtmlPageLang } from './helper'

const modules = import.meta.glob('../../locales/*.ts', { eager: true })

const messages: Record<string, any> = {}
for (const path in modules) {
  const file = path.match(/\/([\w-]+)\.ts$/)![1]
  const key = file === 'pt-br' ? 'ptBr' : file
  messages[key] = (modules[path] as any).default
}

export let i18n: I18n

function createI18nOptions(): I18nOptions {
  const localeStore = useLocaleStoreWithOut()
  const { currentLocale, localeMap } = localeStore

  setHtmlPageLang(currentLocale.lang)

  return {
    legacy: false,
    locale: currentLocale.lang,
    fallbackLocale: currentLocale.lang,
    messages,
    availableLocales: localeMap.map((o) => o.lang),
    sync: true,
    silentTranslationWarn: true,
    missingWarn: false,
    silentFallbackWarn: true
  }
}

export function setupI18n(app: App) {
  i18n = createI18n(createI18nOptions()) as I18n
  app.use(i18n)
}
