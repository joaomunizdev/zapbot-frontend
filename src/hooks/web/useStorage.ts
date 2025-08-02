export const useStorage = (type: 'sessionStorage' | 'localStorage' = 'sessionStorage') => {
  const storage = window[type]

  const setStorage = (key: string, value: any) => {
    storage.setItem(key, JSON.stringify(value))
  }

  const getStorage = (key: string): any => {
    const raw = storage.getItem(key)
    if (raw === null) return undefined

    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && 'value' in parsed) {
        return parsed.value
      }
      return parsed
    } catch {
      return raw
    }
  }

  const removeStorage = (key: string) => {
    storage.removeItem(key)
  }

  const clear = (excludes?: string[]) => {
    const keys = Object.keys(storage)
    const defaultExcludes = ['dynamicRouter', 'serverDynamicRouter']
    const skip = new Set([...(excludes || []), ...defaultExcludes])
    keys.forEach((k) => {
      if (!skip.has(k)) storage.removeItem(k)
    })
  }

  return { setStorage, getStorage, removeStorage, clear }
}
