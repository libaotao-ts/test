export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    // Only intercept legacy app landing URL.
    if (url.pathname !== '/app.html') {
      return fetch(request)
    }

    const supported = ['en', 'ar', 'de', 'fr', 'hi', 'ja', 'zh-Hant', 'es', 'pt-BR', 'it', 'ru']
    const alias = {
      'zh-tw': 'zh-Hant',
      'zh-hk': 'zh-Hant',
      'pt-br': 'pt-BR'
    }

    // Optional debug switch: keep legacy page available at /app.html?no_redirect=1
    // and discourage indexation if someone opens it manually.
    const skipRedirect = url.searchParams.get('no_redirect') === '1'
    if (skipRedirect) {
      const originResponse = await fetch(request)
      const headers = new Headers(originResponse.headers)
      headers.set('x-robots-tag', 'noindex, nofollow, noarchive')
      return new Response(originResponse.body, {
        status: originResponse.status,
        statusText: originResponse.statusText,
        headers
      })
    }

    const ua = (request.headers.get('user-agent') || '').toLowerCase()
    const isBot =
      ua.includes('googlebot') ||
      ua.includes('bingbot') ||
      ua.includes('yandexbot') ||
      ua.includes('baiduspider') ||
      ua.includes('duckduckbot') ||
      ua.includes('slurp') ||
      ua.includes('facebookexternalhit') ||
      ua.includes('twitterbot') ||
      ua.includes('linkedinbot')

    // SEO-first behavior:
    // - Bots always get a stable 301 to /en/app/.
    // - Human users get locale-aware 302 to /{lang}/app/.
    const chosenLang = isBot
      ? 'en'
      : resolveLanguage(request.headers.get('accept-language') || '', supported, alias)

    // Use trailing-slash directory URL to avoid an extra host-level redirect.
    const target = new URL(`/${chosenLang}/app/`, url.origin)

    // Preserve tracking parameters.
    target.search = url.search

    if (target.pathname === url.pathname && target.search === url.search) {
      return fetch(request)
    }

    return Response.redirect(target.toString(), isBot ? 301 : 302)
  }
}

function resolveLanguage(acceptLanguageHeader, supported, alias) {
  if (!acceptLanguageHeader) {
    return 'en'
  }

  const candidates = acceptLanguageHeader
    .split(',')
    .map(part => part.trim().split(';')[0])
    .filter(Boolean)
    .map(code => code.toLowerCase())

  for (const code of candidates) {
    if (alias[code]) {
      return alias[code]
    }

    const exact = supported.find(item => item.toLowerCase() === code)
    if (exact) {
      return exact
    }

    const base = code.split('-')[0]
    const baseMatch = supported.find(item => item.toLowerCase() === base)
    if (baseMatch) {
      return baseMatch
    }
  }

  return 'en'
}
