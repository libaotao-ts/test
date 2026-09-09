# iOS 新用户购买包移植 Web 端实施计划

> 创建日期：2026-09-01
>
> 当前状态：阶段 1 视觉已收口；阶段 2A 已完成正式 `/store` 接入，商品数据采用与存量一致的远程配置优先、本地写死兜底（兼容远程配置后台的下划线前缀字段）；阶段 2B 已完成 `sum1` 待支付上下文、商品/账号/窗口回调校验和成功后的本地已购记录与资格刷新。仍未点击商品、未创建真实订单，真实回跳与到账需测试账号联调。
>
> 执行方式：一步一步实施；每个视觉或业务阶段完成后，先由用户确认，再进入下一阶段
>
> 记忆恢复规则：后续若上下文被压缩，以本文件的“当前检查点”和未完成清单为准，并在继续前重新核对 Git 状态和真实代码

## 0. 当前检查点

- 用户已确认采用分阶段实施，不一次性把整条购买链搬完。
- 阶段 1A 已完成且视觉已获用户确认：Web 端已有纯展示 `WelcomeGiftPopup.vue`、开发预览页和必要背景素材。
- 阶段 1B 视觉已获用户确认：纯展示 `GemPassPopup.vue`、`GemRewardPopup.vue` 保持现有实现。
- 阶段 1B 组件只通过 props 接收价格、即时宝石、每日宝石、天数和文案，通过 emits 输出关闭/CTA；未接配置、资格、支付、触发器或埋点。
- 阶段 1B 只复制实际使用的人物卡、关闭按钮、两种权益宝石图标、到账光效/信封及 Montserrat Alternates 字体和许可证。
- 阶段 1C 已完成：新增纯展示 `WeeklyProPopup.vue`，通过 props 接收可访问标题、价格、周期、三条权益、专享标签、CTA 和关闭文案，通过 emits 输出关闭/CTA。
- 阶段 1C-Web 适配已完成：≤539px 保留 291px 手机视觉基线；540px 起放大到 340px，1024px 起放大到 380px；关闭按钮热区统一为 44×44px，内部图标保持 30×30px。
- 平板/桌面遮罩增加紫色径向光晕和 5px/8px 背景模糊，并仅在对应媒体查询内提高价格、权益、CTA 和专享标签字号。
- Weekly Pro 根据最终展示文案长度为权益和外层价格/标签/CTA 应用 compact、extra-compact；未引入 iOS `newUserOfferCore`、i18n、store、IAP、资格、触发器或埋点。
- 阶段 1C 只新增实际使用的票券、票券背板、宽光效、消息和灵感图标；关闭按钮、宝石图标和 Montserrat Alternates 复用阶段 1B 已复制资源。
- 预览页现支持 Welcome Gift、Gem Pass、到账反馈、Weekly Pro、Web 首页横幅和 Web 商店卡的标准本地化预览；商品卡不再接收人为长文案。
- 预览路由仅在非生产环境注册；生产构建中没有 `new-user-offers-preview` 路由字符串。
- 已真实验证 375×812、768×1024、1440×900：Weekly Pro 卡片宽度分别为 291/340/380px；标准/长文案均无页面横向溢出，三条权益、CTA 和标签未裁切，长价格与周期不重叠；关闭/CTA 事件生效且 URL 不变；浏览器 Console 无 error。
- 已通过阶段 1C 定向 ESLint（0 error，路由保留 1 条原有 warning）与 `npm run build`；生产构建保留项目原有聊天导入和包体 warning。
- 阶段 1A/1B/1C 视觉验收截图均已保存到本次 Codex 可视化目录。
- 本地预览服务当前保持运行：`http://localhost:8082/en/new-user-offers-preview`，供用户继续视觉确认。
- iOS 源工程：`/Users/tanshuo888/Code/com-project/AIChat_iOS/AIChat_MP`
  - 分支：`v1.3_source_tab_video`
  - 当前已有用户修改：`components.d.ts`、`ios/App/Podfile.lock`
  - 上述两处不是本迁移任务内容，不修改、不暂存、不提交。
- Web 目标工程：`/Users/tanshuo888/Code/com-project/AIChat_Web/AIChat_Web`
  - 分支：`soultalk.cc_emara`
  - 建立计划前工作区干净。
- 阶段 1D 已完成实现：新增纯展示 `WelcomeGiftBanner.vue`（Web 首页横幅）和 `WelcomeGiftCard.vue`（Web 商店首购卡），两者只通过 props 接收内容并发送 `select` 事件；预览页接收事件后只显示状态，不会创建支付请求。
- 阶段 1D 没有直接照搬 iOS 的固定小卡布局：横幅采用 Web 首页的横向深紫渐变、24px 圆角、较大留白和 hover；商店卡已改为复用无副作用的 `SimpleGradientBorderWrapper`，并严格对齐 `/store` 的 `.gem-card` 结构、渐变边框、`gem-bonus-tag.png`、`multi_gems7.png`、深色内容区和价格栏。`GemSetmealItem` 与 `store1` 的点击链会触发真实支付，阶段 1D 不直接嵌入。
- 阶段 1D 已补齐 `newUserOffers` 的 11 个 locale（Welcome Gift、CTA、价格前缀、Gem 单位和新用户专享）；阿拉伯语沿用 iOS 已确认的 `جرامات` 文案，并以逻辑方向属性和 `:dir(rtl)` 处理图片遮罩、内边距和 CTA 箭头。
- 阶段 1D 预览默认打开 Web 首页横幅，支持横幅/商店卡切换；正式首页和 `/store` 均未接入。
- 商店首购卡使用本地化 “Welcome Gift” 替换普通商品的 `+N` 奖励角标；沿用 `/store` 第一档角标位置，但背景会随实际文案宽度延长或缩短。标题超过 14 字符时参考 iOS 方案缩小字号，超过卡片可用宽度后保持单行省略；完整标题仍保留在按钮可访问名称与 hover title 中。
- 阶段 1D 已通过 11 个 locale 的 JSON 解析、三个相关 Vue 文件的定向 ESLint、`npm run build`、`git diff --check` 和开发路由的本机 HTTP 200 检查；生产构建产物中不包含预览路由字符串。构建期间生成的预渲染缓存已还原，未混入迁移改动。
- 商店卡现已按用户最新意见将 “Welcome Gift” 放入原奖励角标位置，并移除 `+N` 与宝石小图标；角标背景改为随文案宽度伸缩，长语言由 compact 字号和单行省略兜底。该版最终视觉由用户在本机预览页确认。
- 已新增纯函数 `welcomeGiftOffer.mjs`：只有逻辑 ID 缺失或为 `sum1`、远程配置开启、SKU 以 `com.aismart.webchat.` 开头且最后一段为 `sum1`、首购资格为 true，且首购宝石数大于普通最低档时才产生首购卡数据；否则返回 `null`，让正式商城保留普通 `item1` 卡。原生 Node 测试已覆盖 8 个允许/拒绝分支。
- 阶段 2A 已完成：`getStoreSetting` 支持传当前 Web `userId`，新增 `GET /v3/ai/entitlements`；`/store` 仅在远程配置和账号资格同时通过时以 Welcome Gift 替换第一档，任一失败继续显示普通 `item1`。
- `/store` 首次挂载、KeepAlive 再次激活和账号切换都会刷新配置/资格；请求序号与账号复核会丢弃旧账号响应，请求开始先清空旧首购卡。
- Welcome Gift 点击不再走 `handleGemClick(0)` 的普通 `item1`，而是把纯判断返回的真实 Web `sum1` SKU 传给现有 `createPayUrl` 宝石支付链。本轮只实施入口，未实际点击。
- 阶段 2A 已通过 8 条纯判断测试、改动文件定向 ESLint（0 error）、生产构建和 `git diff --check`；构建仅保留项目原有聊天导入与包体积 warning。未调用真实 API，未使用特定首购账号，也未创建或回跳支付订单。
- 阶段 2B 已完成代码收口：`sum1` 下单前将账号、Web SKU、offer、入口、支付方式、时间和命名支付窗口写入 `sessionStorage`；回调只有在状态、账号、Web `sum1` SKU、30 分钟有效期和窗口标识均匹配时才确认成功。
- 支付弹窗被浏览器拦截时会切换到同窗口模式并继续校验窗口名；新窗口手动关闭会解除重复点击锁；支付回调通过 `localStorage` 通知原商店窗口刷新，避免旧窗口继续显示首购卡。
- 有效成功回调才会按账号写入本地 `sum1` 已购记录、发送已有购买成功事件，并立即及延时刷新用户与 `/v3/ai/entitlements`；失败、取消或校验失败只清理 pending，不写已购记录。
- 阶段 2B 纯函数测试与阶段 2A resolver 合计 18/18 通过，定向 ESLint 0 error，生产构建通过，`git diff --check` 通过。未使用真实 SKU/测试账号，未创建订单，也未验证第三方回调是否实际携带商品或账号字段。
- 阶段 2A 最终采用与存量宝石档一致的"远程配置优先、前端写死兜底"：远程 `new_user_purchase_config` 已下发 sum1（$0.99/300），但字段名带下划线前缀（`_productId` 等，iOS 同格式），resolver 兼容两种形态；远程缺失或字段残缺时回退本地常量 `com.aismart.webchat.sum1`/$0.99/300；远程显式 `is_purchasable=false` 视为关停不兜底。是否展示先由 `/v3/ai/entitlements` 的 `can_buy_first_pack` 与本地已购记录决定。
- 方案 B 已通过 9 条 `welcomeGiftOffer` 测试 + 10 条 2B 测试、改动文件定向 ESLint（0 error）、生产构建和 `git diff --check`。
- 后端联调依赖：支付侧配置 `com.aismart.webchat.sum1` SKU；`/v3/ai/entitlements` 返回 `can_buy_first_pack` 并提供具备首购资格的测试账号；支付联调需 https 页面环境（whop 拒绝 http 回跳地址，本地用 cloudflared `--protocol http2` 隧道）。
- 当前下一步：由测试账号完成 `sum1` 测试环境支付回跳、后端 entitlements/宝石到账和多窗口联调；实测通过并由用户确认后再进入阶段 3A。
- 2026-09-09 联调实测（dev）：`GET /v3/ai/entitlements` 按 `x-bundle-id` 分流——`com.aismart.talk` 正常返回 `can_buy_first_pack` 等字段，Web bundle（`com.aismart.webchat`）对全新注册账号返回空对象 `{}`，后端尚未为 Web 做资格计算，为新增硬阻塞项。同次实测：remoteconfig 对 Web bundle 正常下发 `new_user_purchase_config`（sum1/sum2/sum3 全量、下划线前缀字段与 resolver 兼容逻辑吻合）；`dailyReward` 状态读取不区分 bundle、字段契约与前端一致，但**领取加钻同样按 bundle 分流（Web 不加钻，详见签到计划与附录 A）**。另发现 `/v2/util/setUser`（删用户/加金币）dev/prod 均在线且无鉴权，可用于联调重置测试账号，但需提醒后端为 prod 加鉴权或下线。

## 1. 总目标

把 iOS/Capacitor 工程已经确认的新用户购买包视觉与产品能力迁移到独立 Web 工程，并按 Web 的桌面、平板、移动端布局和网页支付机制完成适配。

最终目标包含三种商品：

| 商品 | 业务 ID | 定义 |
| --- | --- | --- |
| Welcome Gift | `sum1` | 新用户首购宝石包 |
| 7-Day Gem Pass | `sum2` / `habit_card` | 7 日 Gem Pass，不是订阅 |
| Weekly Pro | `sum3` / `trial_week` | 周订阅商品 |

迁移完成后，Web 端应在满足后端资格和商品配置时展示正确设计，通过 Web 支付链购买，并在购买返回、账号切换、弹窗关闭和不同触发场景下保持状态一致。

## 2. 非目标与明确边界

以下内容不得在纯 UI 阶段顺手实施：

- 不把 iOS 的 `customIap.pay()`、Capacitor 插件、Ionic 生命周期或移动端 popup store 原样复制到 Web。
- 不在阶段 1 接真实 SKU、购买资格、支付跳转、购买回调、触发阶梯或业务埋点。
- 不使用模拟 SKU 或未经后端确认的占位价格冒充真实可购商品；前端写死的数值必须与支付侧配置一致。
- 不修改后端字段、接口 method、请求结构或返回结构。
- 不重构 Web 现有商店、登录、支付路由或全局状态。
- 不新增依赖，除非后续出现不可替代需求并得到用户确认。
- 不自动 commit、push、merge、rebase 或部署。
- 不修改 iOS 源工程；iOS 在本任务中仅作为只读设计与业务参考。

## 3. 已核对的代码基线

### 3.1 iOS 源模块

源目录：`src/views/NewUserOffers/`

| 文件 | 职责 | 迁移阶段 |
| --- | --- | --- |
| `components/WelcomeGiftPopup.vue` | 首购礼包弹窗 | 阶段 1A |
| `components/GemPassPopup.vue` | 7-Day Gem Pass 弹窗 | 阶段 1B |
| `components/GemRewardPopup.vue` | Gem Pass 购买到账反馈 | 阶段 1B |
| `components/WeeklyProPopup.vue` | Weekly Pro 弹窗 | 阶段 1C |
| `components/WelcomeGiftBanner.vue` | 首页首购活动横幅 | 阶段 1D，业务入口在阶段 2 |
| `components/WelcomeGiftCard.vue` | 充值商品列表首购卡 | 阶段 1D，业务入口在阶段 2 |
| `newUserOfferCore.ts` | 远程配置、资格、本地状态和触发判定 | 阶段 2/3，不能在阶段 1 引入 |
| `newUserOfferPopup.ts` | iOS IAP 购买与弹窗编排 | 只参考业务，不直接复制 |
| `newUserOfferController.ts` | 5 秒推荐、宝石不足、次日、高频触发 | 阶段 3，按 Web 架构重写 |
| `newUserOfferAnalytics.ts` | 18 个业务埋点 | 阶段 4，适配 Web 上报方式 |

视觉资源目录为 `src/assets/images/new-user-offers/`，当前共 10 个 WebP 文件，约 416 KB。阶段 1 只复制这些明确使用的资源，不复制预览产物、原生资源或无关字体文件。

### 3.2 Web 可复用能力

| Web 文件 | 可复用能力 | 注意事项 |
| --- | --- | --- |
| `src/App.vue` | 全局弹窗挂载位置 | 纯 UI 预览不接生产弹窗状态 |
| `src/views/mine/store1.vue` | 当前 `/store` 购买页 | 商品展示和价格部分存在硬编码，阶段 2 才接首购卡 |
| `src/views/SubscribePopup/SubscribePopup.vue` | 现有 Gems 弹窗 | 与 iOS 全屏 Premium/Top-Up 双 Tab 结构不同 |
| `src/utils/paymentRouter.ts` | 创建 Web 支付 URL、打开新窗口和跳转 | Web 支付不是同步 `await` 得到最终购买成功 |
| `src/router/index.js` | 支付成功、失败、取消回调处理 | 阶段 2 必须以回调确认成功，不能在创建订单后发成功埋点 |
| `src/store/main/index.js` | 当前用户和用户刷新 | Web 使用 `currentUserId`，与 iOS 的 `userId` 本地键不同 |
| `src/utils/api.js` | `remoteconfig`、用户、支付等接口 | 当前没有新用户资格 API 封装和全局新用户配置状态 |
| `src/utils/logger.js`、`src/utils/ga4.ts` | Web 埋点能力 | 与 iOS 的双上报实现不同，阶段 4 单独映射 |

Web 工程是 Vue 3 + Vue CLI 5 + Webpack。保持项目现有 Composition API、i18n、Pinia、SCSS 和支付写法，不把 Vite/Capacitor 特有实现带入目标工程。

## 4. 总体实施顺序

```text
计划固化
  ↓
阶段 1：纯 UI 与响应式预览
  ↓ 用户确认视觉
阶段 2：远程配置、资格、真实 Web 支付与正式入口
  ↓ 后端/测试账号联调
阶段 3：宝石不足、购买后推荐、次日签到、高频消息触发
  ↓ 场景回归
阶段 4：18 个业务埋点及支付回调口径
  ↓ 数据验收
阶段 5：完整回归、diff review 和交付
```

每个阶段都必须满足：开始前核对 Git 状态；只修改该阶段文件；完成后运行相称验证；向用户报告已验证和未验证项；得到确认后再继续。

## 5. 阶段 1：纯 UI 与响应式预览

### 5.1 阶段目标

- 在 Web 工程中复现 iOS 已确认的六个视觉组件。
- 保持组件为纯展示组件，只通过 props 接收文案/数值，通过 emits 输出关闭和 CTA 操作。
- 为桌面、平板和移动端提供清晰、可截图比较的预览。
- 不产生真实商品曝光、购买请求、资格判断或业务埋点。

### 5.2 计划文件

预计新增：

- `src/views/NewUserOffers/components/WelcomeGiftPopup.vue`
- `src/views/NewUserOffers/components/GemPassPopup.vue`
- `src/views/NewUserOffers/components/GemRewardPopup.vue`
- `src/views/NewUserOffers/components/WeeklyProPopup.vue`
- `src/views/NewUserOffers/components/WelcomeGiftBanner.vue`
- `src/views/NewUserOffers/components/WelcomeGiftCard.vue`
- `src/views/NewUserOffers/Preview.vue`
- `src/assets/images/new-user-offers/*.webp`

预计修改：

- `src/router/index.js`：只在非生产构建注册预览路由，生产构建不暴露预览页面。
- `src/i18n/locales/*.json`：补齐 11 个现有语言的新用户商品文案；阶段 1 不改其他翻译。

若实际代码证明无需共享样式文件，则不为了抽象而新增；若多个弹窗必须共用遮罩、关闭按钮和 CTA 样式，再在同目录建立最小共享 SCSS。

### 5.3 分步任务与暂停点

#### 阶段 1A：Welcome Gift

- 复制首购礼包所需资源。
- 移植 `WelcomeGiftPopup.vue`，移除 iOS store、IAP 和远程配置依赖。
- 建立仅开发环境可访问的预览页，先只展示 Welcome Gift。
- 验证 375、768、1440 像素宽度下的居中、遮罩、关闭按钮、长文案和 CTA。
- 输出截图或打开浏览器给用户确认。
- **暂停：用户确认 Welcome Gift 视觉后才能进入 1B。**

#### 阶段 1B：7-Day Gem Pass 与到账反馈

- 移植 `GemPassPopup.vue` 和 `GemRewardPopup.vue`。
- 使用 props 提供价格、即时宝石、每日宝石和天数。
- 预览页增加组件切换，不接购买成功逻辑。
- 检查长语言下的标题、权益行和按钮尺寸。
- **暂停：用户确认 Gem Pass 与到账反馈后才能进入 1C。**

#### 阶段 1C：Weekly Pro

- 移植 `WeeklyProPopup.vue` 及票券、光效、关闭按钮资源。
- 保留长语言 compact/extra-compact 的视觉适配思路，但不复制 iOS 业务配置读取。
- 验证三条权益、价格、CTA 和“新用户专享”标签。
- **暂停：用户确认 Weekly Pro 后才能进入 1D。**

#### 阶段 1C-Web：响应式适配优化

- ≤539px 保持 iOS 迁移后的 291px 卡片与既有视觉比例。
- 平板使用 340px 卡片和 5px 背景模糊；桌面使用 380px 卡片和 8px 背景模糊。
- 平板/桌面按断点提高价格、权益、CTA 和专享标签字号，长文案继续使用 compact/extra-compact。
- 关闭按钮采用 44×44px 点击热区，内部资源仍以 30×30px 展示。
- **暂停：用户确认 Web 适配视觉后才能进入 1D。**

#### 阶段 1D：首页横幅、充值卡片和多语言收口

- 移植 `WelcomeGiftBanner.vue` 与 `WelcomeGiftCard.vue` 的纯视觉版本。
- 只在预览页展示，不接 Web 首页或正式商店。
- 补齐 11 种语言并检查 JSON 解析。
- 统一检查桌面、平板、手机和 RTL 语言。
- **暂停：用户确认阶段 1 全部视觉后，才讨论正式入口和购买逻辑。**

### 5.4 阶段 1 验收标准

- 六个组件均可独立展示。
- 关闭和 CTA 只发出组件事件，不触发网络、支付或埋点。
- 组件不 import iOS `stores/config`、`customIap`、popup store 或 Capacitor API。
- 375、768、1440 像素宽度无遮挡溢出，主要内容保持设计比例。
- 键盘可聚焦按钮，关闭按钮有可访问名称，装饰图片使用空 `alt`。
- 11 个 locale JSON 可解析；商城卡只使用商城同款受控短字段，奖励角标、数量和价格栏不互相遮挡。
- 定向 lint、生产 build、`git diff --check` 和最终 task diff 检查通过。
- 未接入真实支付和商品资格必须在交付中明确标为“未验证/未实施”。

## 6. 阶段 2：远程配置、资格、Web 支付和正式入口

### 6.1 开始条件

- 阶段 1 视觉已经由用户确认。
- 支付侧已配置 Web 真实商品 `com.aismart.webchat.sum1`。
- 测试账号能够访问 `/v3/ai/entitlements` 且具备首购资格。
- 明确 Web 支付成功回调能够识别商品和付款账号。

### 6.2 配置与资格契约

Web 端新用户商品与存量宝石档保持同一惯例：**远程配置优先、前端写死兜底**。

- 远程 `new_user_purchase_config` 中的 `sum1` 完整可售（SKU、价格、宝石数齐备且 `is_purchasable === true`）时使用远程值；缺失或字段残缺时回退本地常量 `com.aismart.webchat.sum1` / $0.99 / 300 Gems。
- 配置后台当前下发的字段名带下划线前缀（`_productId`、`_price`、`_gem_count`、`_is_purchasable`），前端两种形态都兼容；后台日后修正为不带前缀时无需发版。
- 远程显式 `is_purchasable === false` 视为关停，不兜底展示。
- 展示或购买还需 `/v3/ai/entitlements` 返回 `can_buy_first_pack === true`，且当前账号没有本地或远端已购记录冲突。
- 支付侧下单时仍应校验首购资格，防止绕过前端直接构造请求。

主要字段：

| 来源 | 字段 |
| --- | --- |
| Remote Config（兼容 `_` 前缀） | `id`、`productId`、`price`、`gem_count`、`is_purchasable` |
| Welcome Gift（本地兜底） | `com.aismart.webchat.sum1`、$0.99、300 Gems |
| Entitlements | `can_buy_first_pack`、`can_buy_habit_card`、`can_buy_trial_week`、`habit_card_expires_date_ms` |

`sum2/habit_card` 必须继续被建模为 Gem Pass，而不是订阅；只有 `sum3/trial_week/weekly/monthly/semiannually/yearly` 才属于订阅身份。

### 6.3 Web 支付适配

iOS 的 `pay()` 可以在当前调用链返回购买结果；Web 当前通过创建支付 URL、打开新窗口或当前页跳转，再由路由处理成功/失败/取消回调。实施时必须：

- CTA 点击时创建支付 URL，不立即写入“已购买”。
- 跳转前在 `sessionStorage` 保存账号、商品 ID、offer ID、入口和必要埋点上下文。
- 支付回调先校验状态、商品和当前账号，再确认成功。
- 只有成功回调后才刷新用户信息、刷新 entitlements、写入本地购买记录和发送成功埋点。
- 失败或取消回调清理 pending 状态，但不推进商品阶梯。
- 支付期间发生账号切换时，旧账号结果不得写入新账号。

### 6.4 正式入口计划

- `/store`：有首购资格时，用 Welcome Gift 替换最低档宝石卡；无资格时保持现有商品列表。
- Web 首页：目标工程没有 iOS 的 `fine_treasures` 同构卡位。推荐在现有 `HomeBanner` 下方、`HomeCate` 上方增加独立活动横幅；最终位置必须先看阶段 1D 的桌面/移动端预览再确认。
- 宝石不足弹窗：阶段 2 只提供显式打开某个商品的能力，不在本阶段自动串联多级触发。

### 6.5 阶段 2A/2B 边界

- 阶段 2A（已实施，远程优先+本地兜底）：正式 `/store` 读取 entitlements 和远程 `new_user_purchase_config`（兼容下划线前缀），合格时以远程或本地兜底的 `sum1` 商品（`com.aismart.webchat.sum1`，$0.99/300 Gems）替换第一档，点击创建宝石支付 URL。
- 阶段 2B（代码已实施，待真实联调）：在跳转前保存待支付的账号/商品上下文，回调时校验状态、商品、账号、有效期和窗口，成功后再写本地已购记录并刷新用户与资格。

### 6.6 阶段 2 验收标准

- 缺配置、关闭开关、缺 SKU 或无资格时均不展示且不能发起订单。
- `sum1`、`sum2`、`sum3` 使用各自正确的 Web 商品 ID。
- 创建订单不等于购买成功；只有成功回调更新状态。
- 支付失败、取消、弹窗关闭、重复点击和账号切换均有明确处理。
- 真实测试账号完成至少一次测试环境支付回跳联调。
- 浏览器构建通过不能代替真实支付、后端资格和到账验证。

## 7. 阶段 3：触发链和弹窗编排

### 7.1 触发范围

按 iOS 已确认规则逐条移植，不一次性接入：

1. 首购成功回调后 5 秒推荐 7-Day Gem Pass。
2. 宝石不足且关闭购买入口后，根据资格推进 Welcome Gift → Gem Pass → Weekly Pro。
3. 次日签到成功领取并关闭签到反馈后，根据购买历史触发 Gem Pass 或 Weekly Pro。

   > 前置依赖：Web 端签到功能迁移，见 `docs/check-in-ios-to-web-migration-plan.md`（2026-09-07 产品已确认移植，v1 每日首页自动弹一次，任务中心卡片后续补）。
4. 当日消息达到远程 `daily_chat_count`（默认 20）后尝试触发 Weekly Pro。

### 7.2 核心规则

- 未订阅用户的宝石不足入口先进入 Premium；已订阅用户直接进入 Top-Up Pack，且不得再进入新用户三商品阶梯。
- 首购成功后可立即推进到 Gem Pass；Gem Pass 成功后可推进到 Weekly Pro。
- 当天主动关闭只抑制当天；次日清理关闭态，不清除永久购买结果或后端资格。
- 高频 Weekly Pro 触发与宝石不足阶梯相互独立。
- 关闭普通 Gem Pass 推荐不能被误判为“宝石不足路径已经关闭 Gem Pass”。
- 所有本地状态按账号隔离；账号切换时关闭旧账号弹窗并丢弃旧请求结果。
- Web 没有 iOS 的 popup stack，必须基于 Web 现有全局弹窗状态设计一个最小互斥入口，不能复制 Ionic watcher。

### 7.3 分步验收

- 3A：只验证首购成功回调 → 5 秒 Gem Pass。
- 3B：只验证宝石不足第一、第二、第三次的推进规则。
- 3C：只验证次日签到成功领取后的触发。
- 3D：只验证 20 条消息、高频去重、弹窗占用和账号切换。

每个子阶段单独演示并暂停确认，避免多个触发源同时接入后难以定位问题。

## 8. 阶段 4：业务埋点

- 以 iOS 已确认的 18 个事件名和参数表为合同，不擅自改名。
- Web 现有 `logEvent`、GA4 与 iOS 的 `trackEvent + uploadAnalytics` 不同，先确认每类事件应该进入哪个 Web 上报通道。
- show 事件只能在组件真正挂载并可见后发送。
- click 事件必须携带真实商品 ID 和入口上下文。
- purchase-success 只能在支付成功回调、账号一致性校验和商品确认后发送。
- 缺 SKU、商品关闭、创建订单失败、支付取消或账号切换不得发送成功事件。
- 宝石不足场景保留 `chat`、`photo`、`image`、`video` 维度。

阶段 4 完成前需要业务埋点表或后端接收证明；仅在浏览器 Console 看到调用不等于数据平台已入库。

## 9. 响应式与视觉决策

阶段 1 默认采用以下方案，出现实际视觉问题再调整：

- 弹窗：全屏半透明遮罩，卡片在 viewport 中居中；桌面保持设计原始视觉宽度，不无上限放大。
- 手机：使用 `clamp()`/最大宽度和安全边距缩放，避免固定像素造成横向溢出。
- 平板：保持卡片比例，不强行铺满屏幕。
- CTA：桌面和移动端均保留完整可点击高度；长语言优先缩小文案或切换 compact 样式，不压缩点击区域。
- RTL：文字方向遵循目标工程 i18n；票券、人物和纯装饰构图默认不镜像，除非预览证明需要。
- 首页横幅正式位置：推荐位于 `HomeBanner` 与 `HomeCate` 之间；阶段 1D 预览后由用户最终确认。
- 商店首购卡：正式接入时只替换第一档商品，不改变现有六个商品位的整体数量和其他价格。

## 10. 验证矩阵

| 阶段 | 自动检查 | 浏览器检查 | 外部/账号检查 |
| --- | --- | --- | --- |
| 1 | locale JSON、定向 lint、build、diff check | 375/768/1440、RTL、键盘、关闭/CTA | 无 |
| 2 | 配置解析、资格判断、回调状态测试、build | 重复点击、跳转、成功/失败/取消回页 | 测试 SKU、测试账号、entitlements、到账 |
| 3 | 状态机和日期/账号隔离测试 | 弹窗互斥、5 秒、次日、高频 | 特定订阅态与购买历史账号 |
| 4 | 事件名/参数和发送时机测试 | show/click/callback 行为 | 数据接收端或 Analytics 平台证明 |
| 5 | 完整 lint/build/diff review | 桌面/移动核心回归 | 后端、支付、真实账号最终确认 |

每次完成前固定执行：

1. 受影响文件的定向检查。
2. `npm run build`。
3. `git diff --check`。
4. `git diff --stat` 和完整 task diff review。
5. `git status --short --branch`。

不运行 deploy、push 或发布脚本。

## 11. 风险与规避

| 风险 | 规避方式 |
| --- | --- |
| 直接复制 iOS 组件导致 Pinia/IAP/Capacitor import 失败 | 阶段 1 只保留 props、emits、模板和样式 |
| Web 创建订单后误报购买成功 | 成功状态统一在支付回调确认 |
| iOS SKU 在 Web 不可用 | 支付侧配置 Web 真实 SKU `com.aismart.webchat.sum1`，前后端约定一致 |
| `sum2` 被错误当成订阅 | 单独建模 Gem Pass 与订阅身份 |
| 首页没有同构 `fine_treasures` 卡位 | 先用独立横幅预览，阶段 1D 后确认位置 |
| Web 用户键与 iOS 不同导致串号 | 统一使用当前 Web store 用户 ID，并按账号分桶本地状态 |
| 长语言或 RTL 破坏布局 | 阶段 1 即覆盖 11 个语言与 RTL 预览 |
| 多种弹窗互相覆盖 | 阶段 3 建立 Web 自己的最小互斥编排，不复制 Ionic watcher |
| 计划和代码因后续上下文压缩脱节 | 每次恢复先读本文件“当前检查点”，再核对 Git 和实际代码 |

## 12. Git、提交和回滚

- 每个阶段只修改计划列出的路径，不触碰无关脏文件。
- 不使用 `git add .` 或 `git add -A`。
- 用户未明确要求前不提交。
- 若用户要求提交，优先按产品阶段形成清晰提交：纯 UI、购买接入、触发链、埋点分别验收后再决定是否合并为一个功能提交。
- 阶段 1 的回滚应只涉及新组件、资源、预览路由和新 i18n key。
- 阶段 2 以后每个正式入口、状态模块和支付回调修改都必须能通过独立 diff 回退，不依赖删除用户其他改动。

## 13. 当前未决项

以下问题不阻塞阶段 1A，但进入对应阶段前必须确认：

- ~~Web 后端是否对 `com.aismart.webchat` 下发 `new_user_purchase_config`~~（已确认 dev/prod 均下发；字段名带 `_` 前缀，前端已兼容，后台修正字段名后无需发版）。
- ~~`sum1`、`sum2`、`sum3` 的 Web 真实商品 ID 和支付类型~~（远程配置已下发：`sum1`/`sum2`/`sum3` 对应 `com.aismart.webchat.sum1/2/3`；`sum1` 另有本地兜底 $0.99/300 Gems）。
- 支付侧是否已配置 `com.aismart.webchat.sum1`，下单时是否二次校验首购资格。
- Web 支付回调能否返回或关联原商品 ID、账号和订单状态。
- 首页 Welcome Gift 最终放在独立横幅还是其他运营卡位。
- 18 个业务事件在 Web 应只走 `logEvent`，还是同时进入 GA4/其他 Analytics。
- Web 已订阅用户的真实判定字段，不能仅凭非空 `product` 推断。

## 14. 下一次继续时的固定动作

无论是否发生记忆压缩，继续任务时按以下顺序执行：

1. 读取本文件的“当前检查点”。
2. 检查 iOS 与 Web 的 `git status --short --branch`。
3. 检查目标阶段相关文件是否已有用户新修改。
4. 只执行当前一个子阶段。
5. 运行该子阶段验证并展示结果。
6. 更新本文件的“当前检查点”和完成清单。
7. 等用户确认后进入下一子阶段。

当前已授权并实施的子阶段为：**阶段 2B：`sum1` 支付回调的商品、账号、有效期和多窗口校验**。下一步是测试账号真实支付回跳与到账联调；未完成该外部验收前，不进入阶段 3A。

## 附录 A：后端联调请求包（2026-09-09 实测，可直接转发）

> 决定因素已隔离为 `x-bundle-id` 一个请求头（`x-app-version` 交叉实验证明无关）。当前 `com.aismart.talk` 与 `com.aismart.talk.android` 均正常，唯独 `com.aismart.webchat` 未接入相同逻辑。前端 header 发送侧无需改动（Web 全量请求已统一携带 `x-bundle-id: com.aismart.webchat`）。

### A1. 签到加钻（`POST /v3/ai/dailyReward`）

```bash
# 复现（Web bundle，不加钻）：状态 isReceive 正常翻转为 true，但响应 gems 不变
curl -X POST http://devs.aiplus2.com:8800/v3/ai/dailyReward \
  -H "Content-Type: application/json" \
  -H "x-bundle-id: com.aismart.webchat" \
  -d '{"userId":"<新账号>","day":1}'

# 对照（iOS/Android bundle，正常）：响应 gems = 原值 + 5（即新总数）
curl -X POST http://devs.aiplus2.com:8800/v3/ai/dailyReward \
  -H "Content-Type: application/json" \
  -H "x-bundle-id: com.aismart.talk" \
  -d '{"userId":"<新账号>","day":1}'
```

期望：`com.aismart.webchat` 与现有 bundle 走同一加钻逻辑（含订阅加成、Gem Pass 加成口径）。

### A2. 新用户资格（`GET /v3/ai/entitlements`）

```bash
# Web bundle：返回 {}（空对象）
curl "http://devs.aiplus2.com:8800/v3/ai/entitlements?userId=<新账号>" \
  -H "x-bundle-id: com.aismart.webchat"

# iOS bundle：正常返回资格字段
curl "http://devs.aiplus2.com:8800/v3/ai/entitlements?userId=<新账号>" \
  -H "x-bundle-id: com.aismart.talk"
# → {"can_buy_first_pack":true,"can_buy_habit_card":true,
#    "habit_card_expires_date_ms":null,"can_buy_trial_week":true}
```

期望：`com.aismart.webchat` 返回相同字段结构；前端仅在 `can_buy_first_pack === true` 时展示首购卡。

### A3. 其余待确认项

1. whop 配置 `com.aismart.webchat.sum1` SKU（$0.99 / 300 Gems；remoteconfig `new_user_purchase_config` 已对 Web bundle 下发 sum1/sum2/sum3 全量，支付侧需同步）。
2. Web 支付回调 URL 需能带回商品 ID 与付款账号标识（前端 2B 校验链依赖）。
3. 支付侧下单时应二次校验首购资格，防止绕过前端直接构造请求。
4. 安全项：`/v2/util/setUser`（删用户/加金币）在 prod 无鉴权暴露，建议加内部鉴权或下线；dev 保留可供联调重置测试账号。
