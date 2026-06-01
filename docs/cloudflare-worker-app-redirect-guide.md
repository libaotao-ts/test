# Cloudflare Worker: /app.html 语言重定向与 SEO 方案

## 1. 目标

这个 Worker 用来处理旧入口 `/app.html`，同时满足用户体验和 SEO：

1. 旧链接继续可访问，不会 404。
2. 普通用户按浏览器语言跳到本地化页面（如 `/ru/app`）。
3. 爬虫走稳定索引路径，统一 301 到 `/en/app`，加快索引收敛。
4. 保留 UTM 等查询参数，避免投放追踪丢失。
5. 提供调试开关：`?no_redirect=1`。

---

## 2. 工作原理

请求进入 Worker 后，流程如下：

1. 只拦截路径为 `/app.html` 的请求。
2. 若请求带 `no_redirect=1`，返回原页面并加 `x-robots-tag: noindex, nofollow, noarchive`。
3. 判断是否为常见爬虫 User-Agent。
4. 若是爬虫：
   - 固定目标语言为 `en`
   - 301 到 `/en/app`
5. 若是普通用户：
   - 读取 `Accept-Language`
   - 映射到支持语言（含别名映射）
   - 302 到 `/{lang}/app`
6. 重定向时保留原查询参数。

---

## 3. 语言映射规则

支持语言：

- `en`, `ar`, `de`, `fr`, `hi`, `ja`, `zh-Hant`, `es`, `pt-BR`, `it`, `ru`

别名映射：

- `zh-tw` -> `zh-Hant`
- `zh-hk` -> `zh-Hant`
- `pt-br` -> `pt-BR`

匹配顺序：

1. 别名精确匹配
2. 支持列表精确匹配
3. 语言主码匹配（如 `ru-RU` -> `ru`）
4. 默认 `en`

---

## 4. 完整 Worker 脚本

```js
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
    // - Bots always get a stable 301 to /en/app.
    // - Human users get locale-aware 302 to /{lang}/app.
    const chosenLang = isBot
      ? 'en'
      : resolveLanguage(request.headers.get('accept-language') || '', supported, alias)

    const target = new URL(`/${chosenLang}/app`, url.origin)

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
```

---

## 5. Cloudflare 部署步骤

1. Cloudflare 控制台 -> Workers and Pages。
2. Create Worker。
3. 粘贴脚本并 Deploy。
4. 在 Routes 添加：
   - `www.soultalk.cc/app.html`
   - `soultalk.cc/app.html`
5. 在 Redirect Rules 中确保 `soultalk.cc/*` 先 301 到 `www.soultalk.cc/*`（保留 path/query）。
6. 保存并生效。

---

## 6. 验证方法

### 6.1 普通用户语言跳转（应返回 302）

```bash
curl -I -H "Accept-Language: ru-RU,ru;q=0.9" https://www.soultalk.cc/app.html
```

预期：

- `HTTP/1.1 302`
- `Location: https://www.soultalk.cc/ru/app`

### 6.2 爬虫稳定跳转（应返回 301）

```bash
curl -I -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://www.soultalk.cc/app.html
```

预期：

- `HTTP/1.1 301`
- `Location: https://www.soultalk.cc/en/app`

### 6.3 保留查询参数

```bash
curl -I "https://www.soultalk.cc/app.html?utm_source=test&utm_campaign=abc"
```

预期：

- `Location` 中包含原查询参数。

### 6.4 调试开关（不跳转 + noindex）

```bash
curl -I "https://www.soultalk.cc/app.html?no_redirect=1"
```

预期：

- 不返回 301/302
- 响应头包含：`x-robots-tag: noindex, nofollow, noarchive`

---

## 7. SEO 配套检查清单

1. `/app.html` 作为迁移入口（redirect-only），不作为 sitemap 提交 URL。
2. 各语言 `/lang/app` 具备 canonical 与 hreflang。
3. 站点地图包含：
  - `/en/app`, `/ru/app` 等本地化终态页面（HTTP 200）
4. `robots.txt` 声明 sitemap。

---

## 8. 当前仓库文件位置

1. Worker 模板：`docs/cloudflare-app-html-redirect-worker.js`
2. 多语言 prerender 脚本：`scripts/prerender-localized.js`
3. 产物检查：`dist/app.html`, `dist/sitemap.txt`, `dist/sitemap.xml`, `dist/robots.txt`
