# iOS 签到卡片移植 Web GiftCenter 实施计划

> 创建日期：2026-09-08
>
> 当前状态：阶段 B（benefits 挂载）已完成并通过验证，等待用户真实环境联调确认；联调通过后分批提交。
>
> 执行方式：一步一步实施；每个阶段完成后先由用户确认，再进入下一阶段。
>
> 记忆恢复规则：后续若上下文被压缩，以本文件的"当前检查点"和未完成清单为准，并在继续前重新核对 Git 状态和真实代码。
>
> 关联文档：`docs/check-in-ios-to-web-migration-plan.md`（签到弹窗主计划）。本任务将其"阶段 B 接口"提前落地，弹窗自身的接口接入与入口挂载仍归主计划阶段 B/C。

## 0. 当前检查点

- 2026-09-08 阶段 A 已落地：新增 `src/views/CheckIn/CheckInCard.vue` 纯展示组件（props: rewards/day/isReceive/subscriptionReward/hasFullBenefits/claiming；emits: claim/getMore）；卡片配色与签到弹窗的商城色系决策保持一致（奶油格 `#FFFAEE`、青色高亮 `#48E1F9`、第 7 天 `#798DF7→#B1C3FF`、订阅条奶油粉渐变保暗红皇冠、Claim 青描边幽灵按钮、Get More 蓝紫→青渐变描边），卡片容器保持 iOS 深色 `#161616` 并加面板紫描边；宝石图复用商城素材与 `_s.webp` 灰色态。
- i18n：11 语言 `checkIn.*` 增补 4 个 key（`claim`/`getMore`/`pro`/`dayLabel`），译文逐条搬自 iOS 全句 key（Claim/Get More/PRO/day_label）；注入后回读校验 11 个 JSON 全部合法。
- 预览页新增卡片三状态预览（Check-In card / Card claimed / Card subscriber），静态 props + 深色模拟容器；`isCheckInPreview` 已排除 card 前缀避免与弹窗预览互相触发。
- 已真实验证：定向 ESLint 0 error、`npm run build` 通过。**未验证**：浏览器视觉确认（待用户）、benefits 面板内真实宽度。
- 下一步：用户确认视觉后进入阶段 B（卡片挂载 benefits.vue 顶部 + useCheckIn 接线 + 领取后刷新）。

- 2026-09-08 阶段 B 已落地（用户视觉确认后）：`benefits.vue` 内容区顶部（每日任务上方）挂载卡片，`v-if="user"` 未登录不渲染；复用 `useCheckIn` 控制器并新增 `trackPlace` 选项区分埋点来源（卡片为 `gift_center`，弹窗保持 `check_in_popup`）；卡片 Claim 成功后 `fetchTaskData()` 同步任务列表与头部余额；Get More 关闭面板并跳 `/store`（与面板内现有任务行为一致）。
- 已真实验证：`npm run build` 通过；定向 ESLint 新增问题为零（benefits.vue 的 1 error 2 warning 经 HEAD 版本对照证实为 `resolveTaskIcon` require 与 catch 预存问题，未清理）。**未验证**：真实环境联调（卡片状态读取/领取/跳转/与弹窗状态互通，待用户实测）。

- 2026-09-08 用户确认移植方向与三项决策：
  - 7 天奖励数值 v1 用本地默认 `[5,10,15,20,25,30,50]`（与弹窗 props 默认值一致；Web 无 iOS 式全局 config store，remote config 后续再扩）。
  - 领取成功反馈用 ElMessage + 刷新余额（对齐 iOS toast），不弹 showGetGems 庆祝窗。
  - Get More 按钮关闭 GiftCenter 并跳转 `/store`（对齐 benefits 现有任务行为），不接订阅弹窗。
- 已核对的既有事实：
  - 签到弹窗（阶段 A 纯 UI）已完成并分 4 个提交入库（aa6490d/7a6ef25/21d2087/a88044f），弹窗素材已统一为商城蓝色钻石 + 去背灰色 `_s.webp`。
  - Web GiftCenter = `src/components/mine/benefits.vue`，深色系面板（`#332940→#0e031d` 渐变 + `#9483ff` 描边），iOS 深色卡片风格天然兼容。
- 下一步：用户确认本计划书后进入阶段 A（纯 UI 卡片 + 预览 + i18n）。

## 1. 目标与边界

目标：把 iOS 任务中心的每日签到卡片（`CheckInCard.vue`）移植到 Web GiftCenter（benefits.vue）内容区顶部，卡片可直接完成当日签到领取——弹窗未出现或已关闭时，用户可在 GiftCenter 内"补签"。

非目标（本次不做）：

- 不做签到弹窗的接口接入与每日自动弹入口（属主计划阶段 B/C，但本任务落地的 api 封装与状态缓存可直接复用）。
- 不做推送激励、Gem Pass（sum2/habit_card）签到加成。
- 不接 `checkin_rewards` 远程配置（v1 本地默认值）。
- 不修改后端接口、不改 iOS 工程、不自动 commit/push。

## 2. 已核对的侦察结论

### 2.1 iOS 源（`AIChat_MP/src/views/CheckIn/CheckInCard.vue`，532 行）

| 项 | 位置/取值 | 说明 |
| --- | --- | --- |
| 卡片结构 | 标题 → 7 天格子行（x{n} 奖励 + 宝石图 + 皇冠加成/对勾）→ Day1–7 标签行 → Claim/Claimed + Get More PRO 按钮 | 订阅用户隐藏 PRO 按钮、Claim 通栏 |
| 状态接口 | `GET /v3/ai/dailyReward`（`{userId}` → `{day, isReceive}`）、`POST /v3/ai/dailyReward`（`{userId, day}` → 含 `gems` 新余额） | `services/api.ts:646-656`，dev 后端已核实在线（主计划 2.1） |
| 状态缓存 | `checkin_state_{userId}` localStorage，含 `date` 字段；当天命中不发请求 | 卡片与弹窗共用同一份缓存，后续弹窗接接口后状态天然同步 |
| 竞态与账号隔离 | fetch/claim 双序号 + `isActiveUser` 校验；watch userId 变化清空重置 | 对齐 store1.vue 已有的请求序号模式移植 |
| 订阅加成 | `src/utils/subscriptionBenefits.ts`（61 行纯常量）：monthly 10 / semiannually 100 / yearly 200，未订阅宣传值 200；`endsWith('.productId')` 后缀匹配 | 已验证天然兼容 Web `com.aismart.webchat.yearly` 等 product 值，零改动可移植 |
| i18n | 全句 key（`Daily Check In` / `Claim` / `Claimed` / `Get More` / `PRO` / `day_label` 带 count） | 搬到 Web `checkIn.*` 命名空间 |

### 2.2 Web 落点

- 挂载点：`benefits.vue` 内容区最顶部（每日任务 dialyTask 上方），对齐 iOS Benefits Center 的优先级位置。
- 既有模式：任务领取用 `ElLoading.service` 全屏 loading → API → `mainStore.updateUser()` 刷新用户 → 重新拉取；Toast 用 Element Plus（不用 vant）。
- 余额刷新：benefits 头部 gems 来自 `getTask` 响应；卡片领取成功后 emit 通知父组件重新拉取，并 `mainStore.updateUser()`。
- 面板为深色：`#332940→#0e031d` 渐变；卡片沿用 iOS 深色卡片（`#161616` 系）并按面板紫色描边微调，不做换色系手术。
- 图片全部复用已完成资产：`subscribe/multi_gems7.png`（Day1–6 彩色）、`multi_gems8.png`（Day7）、对应 `_s.webp` 灰色态、`checkin/checkin_crown.png`、`checkin/checkin_right.png`。
- 登录边界：benefits 现有任务在 `user` 就绪后才拉取；卡片同样仅在登录态渲染，未登录不显示（任务项原有 login action 模式不变）。

## 3. 分阶段实施

### 阶段 A：纯 UI 卡片与预览（不接接口）

- 新增 `src/views/CheckIn/CheckInCard.vue` 纯展示组件：props 接收 rewards、day、isReceive、subscriptionReward、hasFullBenefits、claiming；emits 输出 claim / getMore。
- 视觉沿用 iOS 深色卡片，适配 benefits 面板宽度；7 格横排 + Day 标签，格子比例按 iOS 卡片样式移植。
- 预览页（NewUserOffers/Preview.vue）新增卡片三种状态预览：未领取（非订阅）/ 已领取 / 订阅用户（无 PRO 按钮）。
- i18n：11 语言 `checkIn.*` 增补 4 个 key：`claim` / `getMore` / `pro` / `dayLabel`（译文搬自 iOS 同名文案；title/claimed/success/retryLater 复用现有）。
- 验证：预览三状态视觉确认、375/768/1440 与 RTL 不破版、定向 ESLint 0 error、11 locale JSON 可解析。
- **暂停：用户确认视觉后进入阶段 B。**

### 阶段 B：接口、状态与挂载

- `api.js` 增加 `getDailyReward`（GET `/v3/ai/dailyReward`）/ `claimDailyReward`（POST `/v3/ai/dailyReward`）。
- 移植 `subscriptionBenefits.ts` 为 Web 版（读 `user.product`），逻辑零改动。
- 卡片接入真实状态读取/领取：`checkin_state_{userId}` 当天缓存、fetch/claim 双序号防竞态、账号切换重置；领取中防重复点击（claiming + disabled）。
- 领取成功：更新本地缓存 → ElMessage（`checkIn.success`）→ emit 父组件刷新 gems + `mainStore.updateUser()`；失败 ElMessage（`checkIn.retryLater`）。
- 卡片挂载进 benefits.vue 顶部；Get More 关闭面板并 `router.push('/store')`。
- `daily_sign_click` 埋点沿用 Web `logEvent`。
- 验证：定向 ESLint、`npm run build`、真实账号联调 `dailyReward`（领取前后 gems 与状态回读一致）——联调项标注待用户实机验证。
- 更新本文件检查点与主计划文档检查点（阶段 B 接口已提前落地）。

## 4. 验收标准

- 阶段 A 组件不 import API/store；只经 props/emits 交互。
- 11 语言 JSON 可解析；长语言与 RTL 不破版。
- 签到状态按账号隔离；当日缓存命中不发请求；领取中防重复点击；旧请求结果被丢弃。
- 订阅加成仅为前端展示，实际到账以后端签到响应为准。
- 未接入接口/联调前，交付中明确标注"未验证/未实施"项。

## 5. 风险

| 风险 | 规避 |
| --- | --- |
| 后端 `dailyReward` 字段与 iOS 假设不一致 | 阶段 B 先用真实账号验证 `{day, isReceive}` 与领取响应再继续；主计划已核实 dev 端点在线 |
| benefits 面板宽度下 7 格挤压/换行 | 阶段 A 预览页 375/768/1440 验收；格子用弹性等分，不硬编码总宽 |
| 深色面板上灰色对勾/灰钻辨识度不足 | 阶段 A 视觉确认时重点检查；必要时对勾改浅色滤镜版并记录 |
| 卡片与弹窗状态不一致（一边领取另一边未刷新） | 共用 `checkin_state_{userId}` 缓存；弹窗接接口时复用本任务的状态工具 |
| 计划与代码脱节 | 每阶段结束更新本文件检查点 |

## 6. Git 与回滚

- 每阶段只改本计划列出的路径；不用 `git add .`；用户未明确要求前不提交。
- 提交延续分批策略：i18n / UI 组件 / 预览页 / docs 分开提交。
- 回滚只涉及：新组件 `CheckInCard.vue`、`checkIn.*` 新增 4 个 key、预览页板块、`api.js` 两个新封装、Web 版 `subscriptionBenefits`、benefits.vue 挂载块与本文件。
