# iOS 新用户商品移植 Web 端实施计划

> 创建日期：2026-09-01
>
> 最后更新：2026-09-10
>
> 当前范围：7-Day Gem Pass（`sum2`）与 Weekly Pro（`sum3`）
>
> 执行方式：每次只完成一个可独立验证的子阶段，用户确认后继续

- 2026-09-10 签到持续权益展示补齐：对齐 iOS，以 `habit_card_expires_date_ms` 判断 Gem Pass 是否有效，读取 `sum2.gem_daily`（缺省 60），并在签到弹窗与 Gift Center 卡片中与完整会员档位奖励累加。购买成功后同步刷新该权益；Weekly Pro 不误算为完整会员日奖励。验证：状态+支付测试 30/30、触碰业务代码定向 ESLint 0 error、生产构建和 diff check 通过；仍待特定权益账号验证展示与真实到账。

## 0. 当前检查点

- 2026-09-10 阶段 3E 已接线：对齐 iOS 的标准消息成功口径，普通输入和灵感消息仅在 `userChat` 正常完成且无 `action` 时，按账号、本地自然日累计；重新生成/继续生成不重复计数。阈值读取 `sum3.daily_chat_count` / `_daily_chat_count`，非法或缺失回退 20；达到阈值后调用统一 `high-frequency` presenter，仅推荐 Weekly Pro。火辣/付费锁定内容仍计入对话数，但会取消更早消息遗留的在途或已展示高频推荐；并发触发按账号去重，换号、旧请求、其他弹窗占用和当天已关闭均不会误弹。验证：状态+支付测试 29/29、生产构建和 diff check 通过；触碰业务模块定向 ESLint 无新增问题（聊天页仍有 5 个预存 error、13 个预存 warning）。**待用户验收**：按 Remote Config 阈值连续发送成功后弹 Weekly Pro，以及锁定内容、弹窗占用、换号和关闭后不重复弹。
- 2026-09-10 阶段 3D 已接线：`claimCheckIn()` 返回真实领取结果；App 仅在当前签到弹窗仍打开、账号未变化且领取成功时记录账号，用户关闭签到弹窗后清除标记并调用 `presentNextDayCheckInOffer`。Presenter 复用现有配置/资格/账号/弹窗互斥门控，以 `resolveNewUserOffer('next-day-checkin')` 决定是否展示 Weekly Pro；同日购买 Gem Pass、当天已关闭 Weekly Pro、接口失败、领取前关闭、领取中提前关闭、换号和已订阅用户均不触发。验证：状态+支付测试 29/29、定向 ESLint、生产构建和 diff check 通过。**待用户验收**：真实账号“签到领取成功 → 关闭签到弹窗 → Weekly Pro”链路。
- 2026-09-10 实际 Weekly Pro 弹窗多语言与对齐修复：实际 presenter 原先会用 Remote Config 的英文 `features[].content` 覆盖本地 i18n，因此预览页为繁中、真实弹窗三条权益仍为英文。现改为权益标题/详情始终使用当前 locale，Remote Config 仅提供即时 Gems 数值与图标文件名；同时修正平板/桌面媒体查询，图标容器保持整栏宽度、固定尺寸只作用于图片，并移除负向水平位移，使三枚图标在各自权益格内居中；CTA 文案改用按钮自身 flex 水平/垂直居中，长语言紧凑模式不再通过百分比 `top` 上移。Gem Pass 与到账反馈正式 props 已确认使用同一套 locale key。验证：状态+支付测试 28/28、触碰组件定向 ESLint、11 份 locale JSON 校验和生产构建通过；Chrome 繁中桌面预览已显示「無限訊息 / 無限回覆 / 100 寶石（即時）」，三枚图标相对各自卡片中心偏差均为 0px。**待用户验收**：俄语 CTA 居中、修复后带真实 Remote Config 的 Weekly Pro 业务触发，以及下一次 Gem Pass sandbox 回调后的到账反馈多语言。
- 2026-09-09 阶段 3C 已落地：Gem Pass 有效支付回调 → 到账反馈（GemRewardPopup，仅作购买收据，关闭即结束）。**产品决策（用户当日拍板）：iOS「5 秒后推 Weekly Pro」不移植**——该设计是 sum1 首购包存续期间的产物；状态模块的 `gem-pass-purchase-success` 触发器分支与用例同步移除。实现：pending 支付上下文携带 reward 数值快照（同窗口回跳后模块态丢失，从 sessionStorage 快照恢复）；双入口展示——同窗口模式由路由回调直接 `presentGemReward`（`pending.target === 'same-window'`），弹窗模式由原页面 storage 事件展示，避免双弹；到账反馈参与弹窗互斥（hasBlockingPopup + 签到自动弹抑制）。新增 i18n 插值 key `newUserOffers.rewardTitle/rewardDescription`（11 语言，搬自 iOS 同名全句 key）。验证：28/28 测试、ESLint 0 error 0 warning（触碰文件）、构建通过。**未验证**：真实支付回调后的到账反馈（待用户实测，需 whop sandbox）。
- 2026-09-09 阶段 3B 覆盖补全：用户实测发现聊天/送礼等场景在「后端 action 非 gems 型」时**直接跳 `/store`** 而非开 Gems 弹窗（既有分叉逻辑），关闭监听覆盖不到。处理：保留直跳行为不动（商店页即购买入口），新增 `markGemsInsufficientStoreEntry` 标记 + App.vue 路由离开监听（离开 `store` 且带标记时触发 `presentGemsInsufficientOffer`，source 为 `gems-insufficient-store`）。插桩 11 处直跳分支：chat-content ×5（发消息 subscribe/store 分支、图片重试、生成任务、发照片）、Gift ×1、右栏解锁全部照片 ×2、role-info 解锁 ×2、unlock-photo ×2。验证：28/28 测试、构建通过、定向 ESLint 新增问题为零（Gift 的 `if(true)` 报错为预存代码）。**未验证**：真实环境直跳→离开商店→弹阶梯（待用户实测）。
- 2026-09-09 阶段 3B 已落地：`useNewUserOffers.ts` 新增 `presentGemsInsufficientOffer`（与 presenter 共享 `fetchOfferContext` 拉取/门控，阶梯判定走 `resolveNewUserOffer('gems-insufficient')`）；App.vue 监听 `showGemsDialog` 由开到关触发（该弹窗所有开启点均为宝石不足场景，关闭时刻收口）；已订阅用户（`isSubscriptionProduct`，含 Weekly Pro）跳过阶梯。验证：28/28 测试、ESLint 0 error（App.vue 1 条 getSkus 预存 warning）、构建通过；App.vue 保持全文件 CRLF（diff --check 的 trailing whitespace 为 \r 既有风格噪声）。**未验证**：真实环境宝石不足 → 关窗 → 阶梯弹出（待用户实测）。本实现按「关闭时刻」统一触发，不区分 chat/photo/image/video 具体场景。
- 2026-09-09 接管修补（接 GPT 收口）：两弹窗新增 13 个 `newUserOffers.*` key（gemPassTitleLead/gemPassTitleMain/total/claimNow/claimDaily/useNow/getNow/unlimited/messages/replies/instant/weeklyPro/perWeek），译文逐条搬自 iOS 同名全句 key；预览页 gem-pass/weekly-pro 改用 locale key；清理 presenter 中未使用的 mainStore。原实现还会用远程 `features[].content` 覆盖 Weekly Pro 本地文案，该实际弹窗缺口已在 2026-09-10 修正。验证：状态+支付单测 28/28、定向 ESLint 0 error 0 warning、11 个 locale JSON（各 15 key）全部合法、生产构建通过。
- 阶段 1 视觉已完成：Web 已有 `GemPassPopup.vue`、`GemRewardPopup.vue`、`WeeklyProPopup.vue`，支持手机、平板、桌面与长文案布局。
- 开发预览页只在非生产环境注册，保留 Gem Pass、到账反馈、Weekly Pro 和签到相关预览；生产构建不暴露该路由。
- Web 请求统一携带 `x-bundle-id: com.aismart.webchat`，不伪装 iOS bundle。
- `GET /v3/ai/entitlements` 已适配 Web，提供 `can_buy_habit_card`、`habit_card_expires_date_ms`、`can_buy_trial_week`。
- Remote Config 已向 Web 下发 `new_user_purchase_config`：
  - `sum2` → `com.aismart.webchat.sum2`，$1.99，即时 200 Gems，随后 60 Gems/天 × 7 天。
  - `sum3` → `com.aismart.webchat.sum3`，$2.99，即时 100 Gems，Weekly Pro。
- 用户已在 dev/sandbox 完成真实购买验证：`sum2` 成功到账 200 Gems，`sum3` 成功到账 100 Gems；支付侧商品配置与即时到账不再阻塞前端开发。
- 每日签到已完成真实首页联调：每日弹出、领取、状态同步、账号隔离和基础奖励到账均正常。
- 阶段 3 状态地基已完成：`src/utils/newUserOfferState.mjs` 负责远程配置解析、资格快照、本地已购记录、当日关闭记录、每日消息计数和 `sum2 → sum3` 触发判定。
- 2026-09-09 范围收口：已下线商品的组件、素材、商城入口、支付上下文、预览内容和专属多语言字段均已移除；保留双商品共用文案，并恢复仍服务 Gem Pass、Weekly Pro 与签到的非生产预览路由。状态单测 20/20、11 个 locale JSON 解析、定向 ESLint 和生产构建均通过。
- 当前下一步：用户统一验收阶段 3D/3E，完成后收口阶段 1～3。

## 1. 目标与商品定义

将 iOS 已确认的新用户商品能力迁移到独立 Web 工程，并适配网页支付、路由回调、账号切换和多弹窗互斥。

| 商品 | 业务 ID | Web Product ID | 类型与权益 |
| --- | --- | --- | --- |
| 7-Day Gem Pass | `sum2` / `habit_card` | `com.aismart.webchat.sum2` | 非订阅；即时 200 Gems，60 Gems/天 × 7 天 |
| Weekly Pro | `sum3` / `trial_week` | `com.aismart.webchat.sum3` | Weekly Pro；即时 100 Gems |

商品展示、触发与支付必须同时满足：Web SKU 有效、远程配置可售、后端资格允许、当前账号未购买对应商品。

## 2. 已确认的接口与配置契约

### 2.1 Remote Config

- 请求：`POST /v3/ai/remoteconfig`。
- 读取：`new_user_purchase_config`。
- 后台字段同时兼容普通形式和 `_` 前缀形式，例如 `productId` / `_productId`。
- 触发链不提供本地商品兜底；缺配置、SKU 非 Web、字段残缺或 `is_purchasable !== true` 时不展示、不下单。
- `sum3.daily_chat_count` 控制高频消息阈值；缺失时默认 20。

### 2.2 Entitlements

请求：

```http
GET /v3/ai/entitlements?userId=<userId>
x-bundle-id: com.aismart.webchat
```

使用字段：

```json
{
  "can_buy_habit_card": true,
  "habit_card_expires_date_ms": null,
  "can_buy_trial_week": true
}
```

- `can_buy_habit_card` 控制 Gem Pass。
- `can_buy_trial_week` 控制 Weekly Pro。
- 请求失败或字段缺失时按不可购处理，不能沿用其他账号的旧资格。
- 本地已购记录只负责等待后端资格刷新期间的 UI 收口，最终权益以后端为准。

### 2.3 Web 支付

- CTA 使用远程配置返回的真实 Product ID 创建支付 URL。
- 创建订单不等于购买成功；只有支付回调通过状态、商品、账号、时效和窗口校验后才能写本地已购记录。
- 回调成功后立即刷新一次用户信息和 entitlements，3 秒后再补偿刷新一次。
- 失败、取消、窗口被关闭、账号切换或无效回调不得推进商品阶梯。
- 新窗口支付使用命名窗口；浏览器拦截新窗口时允许退回当前窗口，但继续使用同一 pending 上下文。
- 跨窗口结果通过同源 `localStorage` 事件通知原页面，不能依赖 `window.opener`。

## 3. Web 架构边界

- Vue 3 + Vue CLI 5 + Webpack，保持 Composition API、Pinia、Vue Router、Element Plus 和现有支付工具。
- iOS 源代码只用于业务参考，不复制 Capacitor、Ionic lifecycle、原生 IAP 或 popup stack。
- 全局弹窗挂在 `App.vue`，由一个最小 presenter 控制，同一时刻只允许一个新用户商品弹窗。
- 所有异步流程都绑定发起账号；换号后关闭旧弹窗、取消延时任务并丢弃旧响应。
- 当登录、签到、订阅或福利中心弹窗占用时，本次商品推荐直接放弃，不叠加展示。
- `sum2` 是 Gem Pass，不得根据名称或即时 Gems 错当成普通订阅。

## 4. 实施阶段

### 阶段 1：视觉与开发预览（已完成）

- Gem Pass、Gem Reward、Weekly Pro 三个纯展示组件。
- Props 输入商品和本地化文案，Emits 输出关闭与 CTA，不直接访问支付、资格或全局 store。
- 适配 375、768、1440 像素宽度、低高度窗口、长文案和 RTL。
- 开发预览路由仅在非生产环境存在。

### 阶段 2：后端与支付能力验证（已完成）

- Remote Config 和 entitlements 已验证支持 Web bundle。
- `sum2` 与 `sum3` 均能创建 Whop sandbox 订单并返回支付 URL。
- 用户已完成真实购买与即时到账验证：Gem Pass 200 Gems、Weekly Pro 100 Gems。
- 签到接口与基础奖励到账已完成真实账号验证。

### 阶段 3：触发链与弹窗编排（进行中）

#### 3A：全局 presenter 与 Web 支付上下文

- 聚合 Remote Config、entitlements、本地已购和当日关闭状态。
- 统一展示 Gem Pass 或 Weekly Pro，并将远程价格、权益和本地化文案传给纯展示组件。
- CTA 创建命名支付窗口并保存 pending：账号、offer、Product ID、触发来源、支付方式、时间和窗口名。
- `/home` 支付回调只处理匹配的 pending；有效成功才写本地已购、刷新用户与资格并通知原窗口。
- 支付期间禁止重复点击；关闭支付窗口、失败、取消和账号切换均恢复 loading 与锁状态。
- 本阶段仅建立可复用能力，不接业务自动触发源。

#### 3B：宝石不足阶梯

- 未订阅用户先走现有 Premium 入口；关闭后尝试新用户商品阶梯。
- 首次符合资格时展示 Gem Pass。
- 当日主动关闭 Gem Pass 或已经购买 Gem Pass 后，下一次不足展示 Weekly Pro。
- 已订阅用户直接进入 Top-Up Pack，不进入新用户商品阶梯。
- 场景保留 `chat`、`photo`、`image`、`video` 来源区分。

#### 3C：Gem Pass 购买后的到账反馈

- Gem Pass 有效支付回调后展示 200 Gems 到账反馈（GemRewardPopup，仅作购买收据）。
- 产品决策（2026-09-09）：iOS「到账反馈关闭后 5 秒推 Weekly Pro」的设计不移植——该设计是 sum1 首购包存续期间的产物；到账反馈关闭即结束，不串联其他商品。

#### 3D：次日签到触发

- 仅当 Gem Pass 购买日期早于当天，且当天签到成功领取并关闭签到反馈后，尝试展示 Weekly Pro。
- 同日购买 Gem Pass 不走“次日”链；当天关闭 Weekly Pro 后不再弹。

#### 3E：高频消息触发

- 用户消息发送成功后按账号、自然日累计。
- 达到 `sum3.daily_chat_count` 后尝试展示 Weekly Pro。
- 当天关闭后不重复弹；换号、弹窗占用、锁定内容和旧请求均不得误触发。

每个子阶段单独实现、验证和暂停确认，避免多个触发源同时接入后无法定位问题。

## 5. 触发判定规则

| 触发源 | 条件 | 结果 |
| --- | --- | --- |
| 宝石不足 | Gem Pass 可购且当天未关闭 | Gem Pass |
| 宝石不足 | Gem Pass 已购或当天已关闭，Weekly Pro 可购 | Weekly Pro |
| 次日签到 | Gem Pass 在今天之前购买，Weekly Pro 可购且当天未关闭 | Weekly Pro |
| 高频消息 | 达到远程阈值，Weekly Pro 可购且当天未关闭 | Weekly Pro |

“当天关闭”只在本地自然日内生效；跨天自动失效。永久购买结果和后端资格不随日期清理。

## 6. 验证矩阵

| 阶段 | 自动检查 | 浏览器检查 | 外部验证 |
| --- | --- | --- | --- |
| 3A | 状态、pending、回调与账号隔离单测；lint；build | 弹窗 CTA、重复点击、失败/取消/关窗、回跳 | 已有 sandbox 账号继续回归 |
| 3B | 阶梯纯函数与关闭记录测试 | 各不足场景、会员分流、弹窗互斥 | 特定会员状态账号 |
| 3C | 支付回调的账号、商品、窗口与有效期校验 | 到账反馈展示、关闭即结束 | Gem Pass sandbox 回调 |
| 3D | 日期边界与账号隔离测试 | 签到领取后触发 | 跨日或可重置账号 |
| 3E | 消息阈值、去重和抑制测试 | 连续消息、弹窗占用 | 配置阈值账号 |

每次完成前固定执行：

1. 受影响模块的定向测试。
2. 受影响文件的定向 ESLint。
3. `npm run build`。
4. `git diff --check`。
5. 检查完整 task diff 与 `git status --short --branch`。

不自动 deploy、commit、push、merge、rebase 或创建 PR。

## 7. 风险与约束

| 风险 | 处理 |
| --- | --- |
| 创建支付 URL 后误判购买成功 | 只在有效回调后推进状态 |
| 回调不带商品或账号 | 使用发起前保存的 pending 关联；若回调显式携带字段则二次核对 |
| 支付窗口与原页面状态不同步 | 使用命名窗口和 `localStorage` 跨窗口事件 |
| 账号切换导致串号 | 请求序号、账号复核、关闭旧弹窗和取消旧 timer |
| Remote Config 属于旧账号 | 每次换号重新拉取，失败时不触发 |
| 多弹窗叠加 | presenter 统一互斥，不复制 iOS popup stack |
| 持续权益未验证 | 即时到账与每日/订阅持续权益分别报告 |

## 8. 下一次继续时的固定动作

1. 读取本文件“当前检查点”。
2. 检查当前分支、工作区和并发修改。
3. 只处理当前一个子阶段。
4. 运行对应验证并检查最终 diff。
5. 更新检查点，明确真实验证、静态验证和剩余外部验证。

当前授权阶段：**3D/3E 已接线，等待用户统一验收后收口阶段 1～3**。
