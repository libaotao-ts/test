# SEO 分类页 + 角色页 部署与验证清单

适用范围：
- 分类页：`/{lang}/category/{Category}`（11 种语言，30 个分类，共 330 页）
- 角色页：`/en/character/{uuid}`（英文，Popular 前 200 中通过质量门槛的角色，约 199 页）
- 生成脚本：`scripts/prerender-localized.js`（`postbuild` 自动运行）
- 托管：Cloudflare Pages + custom domain `https://www.soultalk.cc`

---

## 0. 多语言处理说明（重要，先读）

| 页面 | 英文 | 其他语言 |
|------|------|----------|
| 分类页 | ✅ 预渲染 + hreflang | ✅ 预渲染 + hreflang（每种语言独立文案）|
| 角色页 | ✅ 预渲染（H1/bio/personality/greeting + Person JSON-LD）| ⚠️ **不预渲染** |

其他语言角色页的行为：
- 真实用户访问 `/ja/character/xxx` → 命中 `_redirects` 的 SPA fallback → Vue Router 接管 → 正常以本地化 UI 渲染。**用户体验正常。**
- 搜索引擎：非英文角色页只是空 SPA 壳，但**没有任何内链指向它**（所有语言的分类页角色卡片都统一指向 `/en/character/xxx`），且**不进 sitemap** → 实际不会被索引，不产生空壳污染。
- 英文角色页带自指 hreflang（`en` + `x-default`），规范语言明确。

> 结论：这是有意的范围限制（当前只做英文角色页），实现自洽。将来扩语言时，需在 `createCharacterHtml` 里为每种语言生成页面并补全 hreflang，同时把分类页内链改为按当前语言指向。

---

## A. 构建产物检查（本地）

```bash
npm run build   # 会自动触发 postbuild 预渲染

# 分类页（应为 330）
find dist -path '*/category/*/index.html' | wc -l

# 英文角色页（约 199）
find dist/en/character -name index.html | wc -l

# sitemap / robots
ls dist/sitemap.xml dist/sitemap.txt dist/sitemap-characters.xml dist/robots.txt dist/_redirects
```

预期：分类页 330；角色页约 199；四个 sitemap/robots 文件 + `_redirects` 都存在。

抽查一个角色页内容与结构化数据：

```bash
F=$(find dist/en/character -name index.html | head -1)
grep -o '<h1>[^<]*</h1>' "$F"                       # 有唯一 H1
grep -o '<link rel="canonical"[^>]*>' "$F"          # canonical 指向自身
grep -o '"@type":"Person"' "$F"                     # Person JSON-LD 存在
```

验证分类页内链无死链（以 Popular 为例）：

```bash
for u in $(grep -o '/en/character/[^"]*' dist/en/category/Popular/index.html | sort -u); do
  [ -f "dist${u}/index.html" ] || echo "MISSING: $u"
done
echo "done"   # 若无 MISSING 输出即全部有效
```

---

## A2. sitemap Content-Type（Google「无法读取站点地图」排查）

`public/_headers`（Cloudflare Pages 专用）强制 sitemap 返回 XML content-type，
避免被识别成 `text/html` 导致 Google 报「无法读取此站点地图」。

> 注意：`_headers` 只在 Cloudflare Pages 上生效，本地 `serve` / `http-server` 不读它。
> 只能部署后验证。

部署后验证：

```bash
# sitemap 应为 application/xml，不是 text/html
curl -sI https://www.soultalk.cc/sitemap.xml            | grep -i content-type
curl -sI https://www.soultalk.cc/sitemap-characters.xml | grep -i content-type
```

若仍是 `text/html`，最可能原因：该 sitemap 文件没被部署（被 `_redirects` fallback 成 index.html）。
→ 确认最新 `dist/` 已部署；`curl -s .../sitemap.xml | grep -c '<loc>'` 应约等于 595。

若 Google 长期报「无法读取」但 curl 一切正常，检查 Cloudflare：
- Security → Bots → **关闭 Bot Fight Mode**（会误伤 Googlebot）
- Security → Settings → Security Level **不要用 "I'm Under Attack"**
- 用 Search Console「网址检查 → 测试实际网址」看 Google 实际抓到的是 XML 还是挑战页

---

## B. 线上 URL 健康检查（部署后）

```bash
# 1) 分类页干净 URL 返回 200 且有预渲染 H1
curl -sI https://www.soultalk.cc/en/category/Anime | head -n 3
curl -s  https://www.soultalk.cc/en/category/Anime | grep -o '<h1>[^<]*</h1>' | head -1

# 2) 英文角色页返回 200 且有内容
curl -sI https://www.soultalk.cc/en/character/<某个uuid> | head -n 3
curl -s  https://www.soultalk.cc/en/character/<某个uuid> | grep -o '<h1>[^<]*</h1>' | head -1

# 3) 非英文角色页：SPA fallback，应 200（内容由前端渲染）
curl -sI https://www.soultalk.cc/ja/character/<某个uuid> | head -n 3

# 4) 动态路由不硬 404
curl -sI https://www.soultalk.cc/en/chat | head -n 3

# 5) 旧路径 /role/ 重定向到 /character/
curl -sI https://www.soultalk.cc/en/role/<某个uuid> | head -n 5
```

预期：1/2/3/4 最终 200；5 前端路由会重定向到 `/en/character/...`。

---

## C. 结构化数据校验

用 Google Rich Results Test 校验：
- 分类页：应识别为 `CollectionPage` + `ItemList`
- 角色页：应识别为 `Person`

工具：https://search.google.com/test/rich-results

---

## D. Search Console 提交

1. 提交/确认 sitemap：
   - `https://www.soultalk.cc/sitemap.xml`
   - `https://www.soultalk.cc/sitemap-characters.xml`
2. 用「网址检查」抽查 1 个分类页 + 1 个角色页，确认「已抓取的网页」渲染出预渲染内容。
3. 观察 2~4 周：收录数、展示次数、长尾角色名关键词的点击。

---

## E. 回归验证（隐身窗口）

用隐身窗口（避免本地 Pinia 持久化干扰）：
- 直接访问 `/en/character/{uuid}` → 应看到预渲染内容 → Vue 挂载后正常接管，**「进入聊天」按钮出现且可点击** → 进入 `/chat`。
- 从分类页点角色卡片 → 跳转到角色页 → 「进入聊天」正常。

---

## F. 调参（`scripts/prerender-localized.js` 顶部常量）

| 常量 | 当前值 | 说明 |
|------|--------|------|
| `CHARACTER_PAGE_LIMIT` | 200 | 生成角色页的数量（Popular 前 N，按热度）|
| `CHARACTER_MIN_BIO_LENGTH` | 40 | bio 最少字符数，低于此不建页（防 thin content）|

调大数量或降低门槛前，建议先看 Search Console 的收录质量再决定。

---

## 已知后续可扩展项

- [ ] 角色页扩展到多语言（需生成各语言页 + 完善 hreflang + 分类页内链按语言指向）
- [ ] 角色页数量从 Popular 扩到其他高价值分类
- [ ] 角色 sitemap 超过 ~5 万条时需分片 + sitemap index
