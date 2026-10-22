import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import ja from './locales/ja.json'
import ar from './locales/ar.json'
import de from './locales/de.json'
import fr from './locales/fr.json'
import hi from './locales/hi.json'
import zhHant from './locales/zh-Hant.json'
import es from './locales/es.json'
import ptBR from './locales/pt-BR.json'
import it from './locales/it.json'
import ru from './locales/ru.json'

const LANGUAGE_STORAGE_KEY = 'lang'
const SYSTEM_LANGUAGE_STORAGE_KEY = 'systemLanguage'
export const SUPPORTED_LANGUAGES = ['en', 'ar', 'de', 'fr', 'hi', 'ja', 'zh-Hant', 'es', 'pt-BR', 'it', 'ru']
const LOG_PREFIX = '[i18n]'

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en,
    ar,
    de,
    fr,
    hi,
    ja,
    'zh-Hant': zhHant,
    es,
    'pt-BR': ptBR,
    it,
    ru
  }
})

export const resolveSupportedLanguage = (rawLanguage) => {
  if (!rawLanguage || typeof rawLanguage !== 'string') {
    return ''
  }

  const lower = rawLanguage.toLowerCase()

  if (lower === 'en' || lower.startsWith('en-')) {
    return 'en'
  }

  if (lower === 'ar' || lower.startsWith('ar-')) {
    return 'ar'
  }

  if (lower === 'de' || lower.startsWith('de-')) {
    return 'de'
  }

  if (lower === 'fr' || lower.startsWith('fr-')) {
    return 'fr'
  }

  if (lower === 'hi' || lower.startsWith('hi-')) {
    return 'hi'
  }

  if (lower === 'ja' || lower.startsWith('ja-')) {
    return 'ja'
  }

  if (lower === 'zh-hant' || lower === 'zh-tw' || lower === 'zh-hk' || lower.startsWith('zh-hant-')) {
    return 'zh-Hant'
  }

  if (lower === 'es' || lower.startsWith('es-')) {
    return 'es'
  }

  if (lower === 'pt-br' || lower === 'pt_br' || lower.startsWith('pt-br-')) {
    return 'pt-BR'
  }

  if (lower === 'it' || lower.startsWith('it-')) {
    return 'it'
  }

  if (lower === 'ru' || lower.startsWith('ru-')) {
    return 'ru'
  }

  return ''
}

export const normalizeLanguage = (rawLanguage) => {
  return resolveSupportedLanguage(rawLanguage) || 'en'
}

const extractLanguageFromPath = () => {
  if (typeof window === 'undefined') {
    return ''
  }

  const segments = window.location.pathname.split('/').filter(Boolean)
  if (!segments.length) {
    return ''
  }

  return resolveSupportedLanguage(segments[0])
}

export const getPreferredLanguage = () => {
  if (typeof window === 'undefined') {
    return 'en'
  }

  const fromUserChoice = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  const fromBrowser = detectBrowserLanguage()
  return normalizeLanguage(fromUserChoice || fromBrowser || 'en')
}

export const localizeInternalPath = (path, targetLanguage) => {
  if (typeof path !== 'string' || !path.startsWith('/')) {
    return path
  }

  const normalized = normalizeLanguage(targetLanguage)
  const hashIndex = path.indexOf('#')
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : ''
  const pathWithoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path
  const queryIndex = pathWithoutHash.indexOf('?')
  const search = queryIndex >= 0 ? pathWithoutHash.slice(queryIndex) : ''
  const pathname = queryIndex >= 0 ? pathWithoutHash.slice(0, queryIndex) : pathWithoutHash
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length) {
    const firstSupportedLanguage = resolveSupportedLanguage(segments[0])
    if (firstSupportedLanguage) {
      segments.shift()
    }
  }

  const nextPath = `/${normalized}/${segments.join('/')}`.replace(/\/$/, '') || `/${normalized}`
  return `${nextPath}${search}${hash}`
}

const createLocalizedPath = (targetLanguage) => {
  if (typeof window === 'undefined') {
    return '/'
  }

  const normalized = normalizeLanguage(targetLanguage)
  const pathname = window.location.pathname || '/'
  const hash = window.location.hash || ''
  const searchParams = new URLSearchParams(window.location.search || '')

  ;['returnTo', 'redirectBackOrigin'].forEach((key) => {
    const targetPath = searchParams.get(key)
    if (targetPath?.startsWith('/')) {
      searchParams.set(key, localizeInternalPath(targetPath, normalized))
    }
  })

  const search = searchParams.toString()
  return localizeInternalPath(
    `${pathname}${search ? `?${search}` : ''}${hash}`,
    normalized
  )
}

export const detectBrowserLanguage = () => {
  if (typeof window === 'undefined') {
    return 'en'
  }

  const browserLanguage = window.navigator.language || 'en'
  const normalized = normalizeLanguage(browserLanguage)
  localStorage.setItem(SYSTEM_LANGUAGE_STORAGE_KEY, normalized)
  console.log(`${LOG_PREFIX} navigator.language=`, browserLanguage, '=> normalized=', normalized)
  return normalized
}

export const setAppLanguage = (language) => {
  const normalized = normalizeLanguage(language)

  if (!SUPPORTED_LANGUAGES.includes(normalized)) {
    console.log(`${LOG_PREFIX} unsupported language, fallback to en. input=`, language, 'normalized=', normalized)
    return 'en'
  }

  i18n.global.locale.value = normalized
  console.log(`${LOG_PREFIX} locale applied:`, i18n.global.locale.value)
  return normalized
}

// 用户手动选择语言（会保存选择）
export const setUserLanguage = (language) => {
  const current = normalizeLanguage(i18n.global.locale.value)
  const normalized = normalizeLanguage(language)

  if (current === normalized) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized)
    console.log(`${LOG_PREFIX} user selected same language:`, normalized)
    return normalized
  }

  localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized)
  console.log(`${LOG_PREFIX} user selected language:`, normalized)
  const applied = setAppLanguage(normalized)

  if (typeof window !== 'undefined') {
    window.location.assign(createLocalizedPath(normalized))
  }

  return applied
}

export const initAppLanguage = () => {
  const fromPath = extractLanguageFromPath()
  const fromUserChoice = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  const fromBrowser = detectBrowserLanguage()

  // 优先级：路径语言 > 用户选择 > 浏览器语言 > 默认英文
  const picked = fromPath || fromUserChoice || fromBrowser || 'en'

  console.log(
    `${LOG_PREFIX} language sources =>`,
    {
      fromPath,
      fromUserChoice,
      fromBrowser,
      picked
    }
  )

  return setAppLanguage(picked)
}

export default i18n
