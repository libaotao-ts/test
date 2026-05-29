# 上线前 30 秒检查清单（多语言 + app.html 迁移）

适用范围：
- 站点从 hash 路由迁移到 history 路由
- 已启用多语言前缀（如 `/en/...`、`/ja/...`）
- 已使用 `scripts/prerender-localized.js` 生成静态落地页

---

## A. 构建产物检查（本地，10 秒）

确认以下文件存在：

- `dist/app.html`
- `dist/en/app/index.html`
- `dist/en/aboutus/privacy/index.html`
- `dist/en/aboutus/terms/index.html`
- `dist/en/aboutus/safety/index.html`
- `dist/ja/aboutus/terms/index.html`
- `dist/zh-Hant/aboutus/terms/index.html`
- `dist/sitemap.xml`
- `dist/robots.txt`

快速命令：

```bash
ls dist/app.html \
   dist/en/app/index.html \
   dist/en/aboutus/privacy/index.html \
   dist/en/aboutus/terms/index.html \
   dist/en/aboutus/safety/index.html \
   dist/sitemap.xml \
   dist/robots.txt
```

---

## B. 线上 URL 健康检查（20 秒）

把下面域名替换为你的线上域名：`https://www.soultalk.cc`

### 1) aboutus 直达不 404

```bash
curl -I -L https://www.soultalk.cc/en/aboutus/privacy#privacy | head -n 8
curl -I -L https://www.soultalk.cc/en/aboutus/terms#terms | head -n 8
curl -I -L https://www.soultalk.cc/en/aboutus/safety#safety | head -n 8
```

预期：最终返回 `HTTP/1.1 200`（中间允许 301/302）。

### 2) 本地化 app 页可访问

```bash
curl -I -L https://www.soultalk.cc/en/app | head -n 8
curl -I -L https://www.soultalk.cc/ja/app | head -n 8
curl -I -L https://www.soultalk.cc/zh-Hant/app | head -n 8
```

预期：最终 `200`。

### 3) 根 app.html 行为正确

```bash
curl -I https://www.soultalk.cc/app.html | head -n 8
curl -I -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://www.soultalk.cc/app.html | head -n 8
curl -I "https://www.soultalk.cc/app.html?no_redirect=1" | head -n 12
```

预期：
- 普通访问：按你的策略重定向到 `/{lang}/app`（301 或 302）。
- Bot 访问：按你的策略重定向到固定 canonical（通常 `/en/app`）。
- `no_redirect=1`：不重定向，并有 noindex 防护（如果你启用了该策略）。

---

## C. SEO 最小验收（10 秒）

### 1) sitemap 可拉取

```bash
curl -I https://www.soultalk.cc/sitemap.xml | head -n 8
curl -I https://www.soultalk.cc/robots.txt | head -n 8
```

预期：`200`。

### 2) 页面包含 canonical/hreflang

```bash
curl -s https://www.soultalk.cc/en/aboutus/terms | grep -E "canonical|hreflang" | head -n 20
```

预期：能看到 canonical 和多语言 alternate（含 `x-default`）。

---

## D. 回滚开关（建议）

若上线后出现异常（404、重定向循环、索引暴跌），按顺序回滚：

1. 先回滚 Cloudflare Redirect Rule / Worker 新规则。
2. 恢复上一版稳定 dist 包。
3. 保留 sitemap 与 robots 的可访问性，避免搜索引擎抓取中断。

---

## E. 一句话验收标准

满足以下条件即可判定“可上线”：

1. `/en/aboutus/privacy|terms|safety` 直达最终都是 `200`。
2. `/{lang}/app` 可访问，`/app.html` 按预期跳转。
3. `sitemap.xml` 与 `robots.txt` 可访问。
4. 页面源码中有 canonical + hreflang。
