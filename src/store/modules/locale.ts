// src/store/modules/locale.ts
import { defineStore } from 'pinia'
import { store } from '../index'

import ptBrEl from 'element-plus/es/locale/lang/pt-br'
import enEl from 'element-plus/es/locale/lang/en'

import { useStorage } from '@/hooks/web/useStorage'
import { LocaleDropdownType } from '@/components/LocaleDropdown'

const { getStorage, setStorage } = useStorage('localStorage')

export const localeOptions: LocaleDropdownType[] = [
  { lang: 'ptBr', name: 'Português' },
  { lang: 'en', name: 'English' }
]

const elLocaleObj = { ptBr: ptBrEl, en: enEl }

interface LocaleState {
  currentLocale: LocaleDropdownType & { elLocale: typeof ptBrEl }
  localeMap: LocaleDropdownType[]
}

export const useLocaleStore = defineStore('locales', {
  state: (): LocaleState => {
    const saved = getStorage('lang')
    const valid = localeOptions.map((o) => o.lang)
    const lang = valid.includes(saved) ? saved : 'ptBr'

    const option = localeOptions.find((o) => o.lang === lang)!
    return {
      currentLocale: {
        ...option,
        elLocale: elLocaleObj[lang]
      },
      localeMap: localeOptions
    }
  },
  actions: {
    setCurrentLocale(option: LocaleDropdownType) {
      this.currentLocale = {
        ...option,
        elLocale: elLocaleObj[option.lang]
      }
      setStorage('lang', option.lang)
    }
  }
})

export const useLocaleStoreWithOut = () => useLocaleStore(store)
