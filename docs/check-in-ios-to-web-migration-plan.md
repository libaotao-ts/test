# iOS 每日签到移植 Web 端实施计划

> 创建日期：2026-09-07
>
> 当前状态：阶段 A 纯 UI 已完成并通过验证，等待用户视觉确认；阶段 B/C 未开始。
>
> 执行方式：一步一步实施；每个阶段完成后先由用户确认，再进入下一阶段
>
> 记忆恢复规则：后续若上下文被压缩，以本文件的"当前检查点"和未完成清单为准，并在继续前重新核对 Git 状态和真实代码

## 0. 当前检查点

- 2026-09-09 真实账号联调发现（新注册测试号实测 + 对照实验）：`POST /v3/ai/dailyReward` 领取时**加钻逻辑按 `x-bundle-id` 分流**——`com.aismart.talk` 与 `com.aismart.talk.android` 领取 day1 正常 +5（响应 gems 即为新总数），`com.aismart.webchat` 与无 header 请求只翻转 `isReceive` 状态、不加钻。交叉实验（webchat+1.3.0 / talk+1.10.6）已隔离确认决定因素仅为 `x-bundle-id`，与 `x-app-version` 无关。前端无 bug（响应 gems 不直接写入、靠 `updateUser()` 刷新的设计在后端修复后自然正常）。GET 状态读取不区分 bundle 正常。此为后端必须适配的新增阻塞项，复现请求包见主计划书附录 A。
- 2026-09-09 视觉微调（用户预览确认）：订阅奖励条渐变粉色色标从元素外（-43%）移入元素范围，`linear-gradient(125deg, #F5BDF1 0%, #FBE4F5 100%)`，解决与奶油格子底 `#FFFAEE` 区分度不足的问题；`CheckInCard.vue` 同一渐变同步调整。定向 ESLint 0 error、`npm run build`、`git diff --check` 均通过。改动未提交。
- 2026-09-08 顺序调整：用户确认先做弹窗接口（本阶段 B），任务中心卡片（`check-in-card-giftcenter-migration-plan.md`）顺延并复用本阶段产出。
- 阶段 C 入口已落地（3C 触发链除外，仍待主计划 2B）：`App.vue` 全局挂载弹窗（同 SubscribePopup 模式，`setStore.showCheckIn`）；每日首次进首页自动弹一次（`checkin_popup_shown_{userId}_{date}` 标记，已领取不弹、状态未知不弹、登录/订阅/福利中心开着不打扰且不计已展示）；`useCheckIn.fetchCheckinState` 改为返回状态可信度布尔；Claim More 关闭弹窗并 `router.push('/store')`；`daily_sign_show` 埋点（place: home_auto）。
- 已真实验证：定向 ESLint 0 error（App.vue 残留 1 个预存 `getSkus` unused 警告，非本次引入，未清理）、`npm run build` 通过。**未验证**：真实环境入口联调（自动弹出时机、领取、跳转，待用户实测）。
- 阶段 B 已落地：`api.js` 新增 `getDailyReward`/`claimDailyReward`；新增 `src/utils/subscriptionBenefits.ts`（iOS 逻辑零改动，后缀匹配兼容 Web product）；新增 `src/views/CheckIn/useCheckIn.ts` 状态控制器（当天缓存 `checkin_state_{userId}`、fetch/claim 双序号、账号切换重置、ElLoading/ElMessage、`mainStore.updateUser()` 刷新余额、`daily_sign_click` 埋点）；预览页 `check-in` 入口接真实接口用于联调，claimed/subscriber 保持静态视觉预览。
- 已真实验证：定向 ESLint 0 error 0 warning、`npm run build` 通过。**未验证**：真实账号 `dailyReward` 联调（需登录态，待用户在 dev 预览页实测 `{day, isReceive}` 读取与领取）。
- 提交注意：`api.js` 同时含有 Welcome Gift 任务的未提交改动（`getStoreSetting` 签名与注释），提交本任务时需按 hunk 精确拆分，只提交 dailyReward 两个封装。
- 2026-09-08 阶段 A 视觉调整：Hero 按 iOS CSS 关系控制，和 290 单位主容器同宽（`width: 100%`），保留 iOS 的右移 13 单位；白色 Check-In 面板同为 290 单位、`margin-top: -106`。Web 的 Bootstrap 会继承 1.5 行高，因此标题与副标题显式设为 1.2，避免副标题贴住面板。第 7 天与其余格子统一为 83 单位高，奖励条底边对齐；标题保留相对 Hero 左侧 18 单位的锚点，按钮宽度统一为 260 单位。
- Web 尺寸使用组件独立 `--checkin-unit`：手机面板 290px；宽度 ≥540px 且高度 ≥640px 时 348px；宽度 ≥1024px 且高度 ≥760px 时 406px。低高度窗口保留紧凑尺寸与滚动。
- RTL 标题固定物理左对齐，避免落在背景右上角的透明缺口；正文与网格保留语言方向。
- 本轮浏览器已验证：320×568、375×812、768×1024、1440×900、1024×600；七格等高、关闭按钮可见，无弹窗横向溢出；未签到/已领取/订阅用户预览，以及 375px 德语和阿拉伯语。德语较长的 Claim More 按钮文字仍按现有省略号策略显示。
- 本轮仅调整组件样式与本计划，阶段 B/C 尚未实施；下一步仍为视觉确认后接签到接口。

- 2026-09-07 已与产品确认：签到功能从 iOS（App）移植到 Web。
- 图片策略（用户明确要求）：优先复用 Web 已有图片，Web 没有的（如特定钻石图）才从 iOS 拷贝。
- 入口决策：v1 只做"每日首次进首页自动弹一次"（按账号+日期 localStorage 标记，对齐 iOS `checkin_popup_shown_{userId}_{date}`）；任务中心常驻卡片后续另行补充（Web 当前无任务中心页面）。
- 推送激励决策：v1 砍掉（iOS 走 Capacitor 推送授权领额外宝石，Web 无推送体系）；签到成功后按钮直接变为已领取态。
- 订阅加成决策：保留。iOS 为纯前端常量（`subscriptionBenefits.ts`：monthly 10 / semiannually 100 / yearly 200，未订阅宣传值 200），实际到账以后端签到响应为准；Web 用户订阅字段为 `user.product`（如 `com.aismart.webchat.yearly`）。
- Gem Pass（sum2/habit_card）签到加成 v1 不做：sum2 未在 Web 上线，加成恒为 0；等阶段 2 扩展 sum2 后按 iOS 逻辑补（iOS 来源：`useHabitCardDailyGemReward`，依据 entitlements 的 `habit_card_expires_date_ms`）。
- 阶段 A 已完成：新增纯展示 `src/views/CheckIn/CheckInPopup.vue`（props 接收 rewards/day/isReceive/subscriptionReward/hasFullBenefits/checkingIn，emits 输出 close/checkin/claimMore），未接接口、入口、store 或埋点。
- 图片按既定策略执行：彩色宝石两张复用 `new-user-offers/` 已有资源；从 iOS 拷贝灰色态 `_s` 两张、背景、关闭、皇冠、对勾、放射光、reward_dim 至 `src/assets/images/checkin/`；Hansief 字体拷至 `src/assets/fonts/` 并注册进 `src/styles/font.css`。
- 11 个 Web locale 新增 `checkIn.*` 9 个 key，译文直接搬自 iOS 同名 key；注入前验证过 JSON 逐字节往返一致。
- 预览页新增三个签到状态预览（未签到/已签到/订阅用户）；预览路由仍仅非生产环境注册。
- 已真实验证：375×812、768×1024、1440×900 与 ar RTL 均无横向溢出；未签到 today=第 3 天高亮、已签到无 today 且按钮变已领取态、订阅用户无 Claim More；事件只更新预览状态文案。
- 已通过定向 ESLint（0 error 0 warning）、11 locale JSON 解析、`npm run build`（修复后重跑通过）和 `git diff --check`。
- 期间发现并修复：`defineProps` 默认值引用 setup 内常量的编译错误，常量移入独立普通 script 块（Vue SFC 提升规则）。
- 已知偏离：除 Hansief 外其余字体族未打包、走 Arial 回退；320px 以下窄屏不做额外缩放（与 iOS 一致）。
- 下一步：用户确认视觉后进入阶段 B（接 `dailyReward` 接口）。

## 1. 目标与边界

目标：在 Web 端提供与 iOS 一致的每日签到能力（7 天循环奖励、当日缓存、账号隔离、订阅加成展示），并作为新用户购买包阶段 3C"次日签到后推荐"触发链的前置。

非目标（v1 不做）：

- 不做任务中心常驻签到卡片（`CheckInCard.vue` 不移植）。
- 不做推送激励（"开启提醒再领 N 宝石"链路、Capacitor `PushNotifications`、`pushIncentive` 工具均不移植）。
- 不做 Gem Pass 签到加成。
- 不修改后端接口、不改 iOS 工程、不自动 commit/push。

## 2. 已核对的侦察结论

### 2.1 iOS 源

| 项 | 位置 | 说明 |
| --- | --- | --- |
| 签到弹窗 | `src/views/CheckIn/CheckInPopup.vue`（1055 行） | 7 天格子（第 7 天占 2 列）、领取、订阅加成行、推送激励（v1 砍） |
| 签到卡片 | `src/views/CheckIn/CheckInCard.vue`（532 行） | 任务中心用，v1 不移植 |
| 接口 | `GET /v3/ai/dailyReward`（状态 `{day, isReceive}`）、`POST /v3/ai/dailyReward`（`{userId, day}` 领取，返回新 gems 总数） | dev 后端实测在线（裸调 400 参数错而非 404） |
| 奖励配置 | 远程配置 `checkin_rewards`，默认 `[5,10,15,20,25,30,50]` | Web 沿用同 key + 本地默认 |
| 状态缓存 | `checkin_state_{userId}` localStorage，按当天日期命中 | 照搬 |
| 入口 | `App.vue` 每日每账号自动弹一次（`checkin_popup_shown_{userId}_{date}`） | v1 照搬该逻辑到 Web 首页 |
| 订阅加成 | `src/utils/subscriptionBenefits.ts`（61 行纯前端常量） | 直接移植，读 `user.product` |
| i18n | 全句 key，11 语言齐全（`src/locales/*.json`） | 搬到 Web `checkIn.*` 命名空间 |

### 2.2 Web 落点

- 弹窗机制：App.vue 全局挂载 + settingStore 布尔开关（同 `SubscribePopup` 模式），不引入 popup stack。
- Toast/Loading：Element Plus（`ElMessage`/`ElLoading`），不用 vant。
- 已有可复用图片：`src/assets/images/new-user-offers/checkin_popup_gem.png`、`checkin_popup_gems.png`（彩色态）。
- 需从 iOS 拷贝的图片（Web 没有）：`checkin_popup_gem_s.png`、`checkin_popup_gems_s.png`（灰色已领态）、`checkin_background.png`（Hero 背景）、`checkin_delete.png`（关闭）、`checkin_crown.png`（加成皇冠）、`checkin_right.png`（已领对勾）、`chats/reward_dim.png`（如确认需要）。
- 视觉适配：540px/1024px 宽度断点配合 640px/760px 高度门槛，以独立标尺放大；遮罩 + 居中卡片，低高度窗口保持紧凑。

## 3. 分阶段实施

### 阶段 A：纯 UI 与预览（本阶段不接接口/入口/埋点）

- 新增 `src/views/CheckIn/CheckInPopup.vue` 纯展示组件：props 接收 rewards、day、isReceive、subscriptionReward、hasFullBenefits、checkingIn；emits 输出 close / checkin / claimMore。
- 预览页（复用 new-user-offers-preview）增加签到板块，支持未签到/已签到/订阅加成/长文案语言切换。
- 拷贝缺失图片；补齐 11 语言 `checkIn.*`。
- 验证：375/768/1440 无横向溢出、RTL、键盘可聚焦、定向 ESLint 0 error、`npm run build`、`git diff --check`。
- **暂停：用户确认视觉后进入阶段 B。**

### 阶段 B：接口与状态

- `api.js` 增加 `getDailyReward` / `claimDailyReward`（GET/POST `/v3/ai/dailyReward`）。
- 接入真实状态读取、领取、每账号每日 localStorage 缓存、账号切换隔离与旧请求丢弃（对齐 store1.vue 已有的请求序号模式）。
- 领取成功后更新用户 gems（以 Web store 的用户刷新方式为准），`daily_sign_click` 埋点沿用 Web `logEvent`。
- **暂停：用户确认后进入阶段 C。**

### 阶段 C：入口与触发链挂载

- 首页每日首次自动弹一次（按账号+日期标记）。
- 签到弹窗关闭后挂接新用户购买包阶段 3C 的"次日签到推荐"触发（属主计划阶段 3，需主计划 2B 联调完成后推进）。

## 4. 验收标准

- 组件不 import Capacitor/vant/popup store；只经 props/emits 交互（阶段 A）。
- 11 语言 JSON 可解析；长语言与 RTL 不破版。
- 签到状态按账号隔离；当日缓存命中不发请求；领取中防重复点击。
- 订阅加成仅为前端展示，实际到账以后端响应为准。
- 未接入接口/入口前，交付中明确标注"未验证/未实施"项。

## 5. 风险

| 风险 | 规避 |
| --- | --- |
| 后端 `dailyReward` 字段与 iOS 假设不一致 | 阶段 B 先用真实账号验证 `{day, isReceive}` 与领取响应再继续 |
| 订阅加成展示与后端实际到账不一致 | 文案与注释明确"以后端为准"；阶段 B 实测核对 |
| 每日自动弹打扰或与新用户弹窗冲突 | 阶段 C 与主计划的最小互斥编排统一设计，不各自为政 |
| 计划与代码脱节 | 每阶段结束更新本文件检查点 |

## 6. Git 与回滚

- 每阶段只改本计划列出的路径；不用 `git add .`；用户未明确要求前不提交。
- 回滚只涉及新组件、新图片、`checkIn.*` i18n key、预览页板块和 `api.js` 两个新封装。
