# Google 更新提交流程（多语言站点）

适用场景：
- 已完成多语言路径改造（如 `/en/...`、`/ja/...`）
- 已更新 sitemap/robots/canonical/hreflang
- 需要尽快让 Google 重新抓取和更新索引

---

## 1. 上线后先做 3 个前置检查

先确认线上可访问，再提交给 Google，避免把错误状态推送给爬虫。

```bash
curl -I https://www.soultalk.cc/sitemap.xml | head -n 8
curl -I https://www.soultalk.cc/robots.txt | head -n 8
curl -I -L https://www.soultalk.cc/en/aboutus/terms#terms | head -n 8
```

预期：
- `sitemap.xml` 返回 `200`
- `robots.txt` 返回 `200`
- 关键页面最终返回 `200`（中间 301/302 可接受）

---

## 2. 在 Google Search Console 提交 Sitemap

入口：Google Search Console -> 选择站点属性 -> `索引` -> `站点地图`

提交以下地址：

1. `https://www.soultalk.cc/sitemap.xml`
2. （可选）`https://www.soultalk.cc/sitemap.txt`

建议：
- 以 `sitemap.xml` 为主。
- 如果历史上已经提交过旧 sitemap，保留新地址，移除无效旧地址。

---

## 3. 对关键 URL 发起“请求编入索引”

入口：顶部 `网址检查`

逐个检查并请求索引（优先级从高到低）：

1. `https://www.soultalk.cc/en/home`
2. `https://www.soultalk.cc/en/app`
3. `https://www.soultalk.cc/en/aboutus/privacy`
4. `https://www.soultalk.cc/en/aboutus/terms`
5. `https://www.soultalk.cc/en/aboutus/safety`
6. `https://www.soultalk.cc/ja/app`
7. `https://www.soultalk.cc/zh-Hant/app`

如果你的策略保留 `app.html` 作为迁移入口，也检查：

- `https://www.soultalk.cc/app.html`

注意：
- `#` 片段（如 `#terms`）不会作为独立索引 URL，不需要单独提交。

---

## 4. 验证 canonical 与 hreflang 是否被识别

在 `网址检查` -> `查看已抓取网页`（或页面资源）中核对：

1. 用户声明的 canonical 是否正确。
2. Google 选择的 canonical 是否一致。
3. 多语言 alternate（hreflang）是否被解析。

建议抽查 3 类页面：

1. `/{lang}/home`
2. `/{lang}/app`
3. `/{lang}/aboutus/{type}`

---

## 5. 发布后 14 天监控清单

每天看一次 Search Console：

1. `索引` -> `网页`：
   - `已编入索引` 是否上升
   - `未编入索引` 是否出现异常峰值
2. `页面体验` / `核心网页指标`：观察是否出现新问题
3. `效果` -> `搜索结果`：
   - 展现、点击、平均排名是否稳定

重点关注的告警类型：

1. `Duplicate without user-selected canonical`
2. `Alternate page with proper canonical tag`
3. `Not found (404)`
4. `Soft 404`
5. `Page with redirect`

---

## 6. 常见问题与处理

### 问题 A：提交后仍显示“未编入索引”

处理：
1. 先确认页面 `200` 且可被抓取。
2. 检查 canonical 是否指向自己或预期页面。
3. 确认 robots 没有误封禁。
4. 对高价值页面再次“请求编入索引”，等待 3-14 天观察。

### 问题 B：多语言页面被识别成重复页

处理：
1. 保证每个语言页有自指 canonical。
2. 保证完整 hreflang 互链（含 `x-default`）。
3. 避免内容完全相同但语言标记不一致。

### 问题 C：`app.html` 与 `/{lang}/app` 互相竞争

处理：
1. 明确策略：`app.html` 作为迁移入口，`/{lang}/app` 作为目标索引页。
2. 保持 `app.html` canonical 与 redirect 策略一致。
3. 确保 sitemap 以目标索引页为主。

---

## 7. 推荐提交节奏（实操版）

上线当天：

1. 提交 sitemap。
2. 提交 5-10 个核心 URL 请求索引。

上线后第 2-3 天：

1. 复查抓取状态。
2. 对仍未抓取的核心 URL 再请求一次。

上线后第 7 天：

1. 对照 `效果` 与 `网页索引` 报表判断是否稳定。
2. 如有异常，优先排查 canonical/hreflang/重定向链。

---

## 8. 一句话验收标准

满足以下条件即可判定“Google 更新提交完成”：

1. sitemap 成功提交且可读取。
2. 核心 URL 已发起请求索引。
3. 关键页面 canonical/hreflang 检查通过。
4. 上线后一周无明显 404/重复页异常增长。
