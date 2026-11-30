<template>
  <!-- 订阅页 -->
  <div class="store-page" :class="{ 'is-gems-tab': activeTab === 'gems' }">
    <header>
      <div class="header-below">
        <div class="back-btn-wrapper">
          <div class="back-btn" @click="goBack">
            <img src="@/assets/pic/back-arrow.png" alt="" />
          </div>
        </div>
        <TopMessage class="top-menu"></TopMessage>
      </div>
    </header>
    <main>
      <!-- 档位色挂在两个 tab 的公共父节点上：订阅 tab 的选中列、周期卡描边要用，
           宝石 tab 的「储值额外宝石 +20%」角标也要用，挂到其中一个 section 上另一个就拿不到 -->
      <div
        class="store-main-layout"
        :style="{
          '--tier-color': activeHighlightColor,
          '--tier-color-soft': tierColorSoft,
          '--tier-color-edge': tierColorEdge
        }"
      >
        <!-- 顶部胶囊切换：订阅 / 获取更多宝石 -->
        <div class="store-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            class="store-tab"
            :class="{ active: activeTab === 'subscribe' }"
            :aria-selected="activeTab === 'subscribe'"
            @click="switchTab('subscribe')"
          >
            {{ t('store.subscriptionLevel') }}
          </button>
          <button
            type="button"
            role="tab"
            class="store-tab"
            :class="{ active: activeTab === 'gems' }"
            :aria-selected="activeTab === 'gems'"
            @click="switchTab('gems')"
          >
            {{ t('store.getMoreGems') }}
          </button>
        </div>

        <!-- tab1：订阅套餐。档位（基本/高级/精英）× 周期（每周/每月/年缴）= 9 种组合。
             权益、价格、首购价、主题色全部来自 remote 的 subscriptions_config，前端不写死业务数据。 -->
        <section v-show="showSubscribePanel" class="tab-panel aiChat">
          <!-- 三张档位底图各占一层，靠 opacity 交叉淡入淡出。
               不能直接换 background-image —— 那个属性不可过渡，切档时整块底图会硬跳一下，
               看着就是「闪」。分层之后既能淡入淡出，也顺带让三张图在首次渲染时就都解码好。 -->
          <span
            v-for="(bg, key) in TIER_BACKGROUNDS"
            :key="key"
            class="tier-bg-layer"
            :class="{ 'is-on': selectedTier === key }"
            :style="{ backgroundImage: `url(${bg})` }"
            aria-hidden="true"
          ></span>

          <div class="plan-panel">
            <div class="panel-title">
              <!-- <span class="panel-title-mark" aria-hidden="true"></span> -->
              <img class="panel-title-image"  src="@/assets/pic/Vector.png">
              <span class="panel-title-text">{{ t('store.subscriptionLevel') }}</span>
            </div>

            <!-- 档位切换：通栏三段式（设计稿），选中段用档位色底。
                 不用滑动指示器了 —— 分段式本身方向中立，RTL 下不需要额外处理。 -->
            <div class="tier-tabs" role="tablist">
              <button
                v-for="tier in tierTabs"
                :key="tier.key"
                type="button"
                role="tab"
                class="tier-tab"
                :class="{ active: selectedTier === tier.key }"
                :aria-selected="selectedTier === tier.key"
                @click="selectedTier = tier.key"
              >
                {{ tier.label }}
              </button>
            </div>

            <!-- 计费周期。顺序按后端套餐的 index 排，卡片数量也完全跟随后端返回，
                 后端上/下架哪个周期，这里就显示哪个周期。 -->
            <div class="period-cards" :style="{ '--period-columns': periodColumnCount }">
              <article
                v-for="card in periodCards"
                :key="card.key"
                class="period-card"
                :class="{ selected: selectedPeriod === card.key, 'is-disabled': card.disabled }"
                :style="{ '--tier-color': card.highlightColor || activeHighlightColor }"
                @click="selectPeriod(card.key)"
              >
                <span v-if="card.badge" class="period-badge">{{ card.badge }}</span>
                <div class="period-name">{{ card.name }}</div>
                <div class="period-price-row">
                  <span class="period-per-week">
                    <strong>{{ card.perWeekAmount }}</strong><small>{{ card.perWeekUnit }}</small>
                  </span>
                  <span v-if="card.total" class="period-total">
                    <s v-if="card.originalTotal" class="period-was">{{ card.originalTotal }}</s>
                    <span class="period-now">{{ card.total }}</span> {{ t('store.plan.total') }}
                  </span>
                </div>
                <button
                  type="button"
                  class="period-btn"
                  :disabled="card.disabled"
                  @click.stop="purchasePeriod(card.key)"
                >
                  {{ card.cta }}
                </button>
                <div class="period-note">{{ card.note }}</div>
              </article>
            </div>

            <!-- 权益对比。行数、顺序、三档数值都由 base_rights 决定：
                 fixed 行为三档共用（直接取 base_rights 的 value），其余按 key 去各档 rights 里查。 -->
            <div class="benefit-table">
              <div class="benefit-head">
                <div class="benefit-cell benefit-label">{{ benefitHeadTitle }}</div>
                <div
                  v-for="tier in tierTabs"
                  :key="tier.key"
                  class="benefit-cell benefit-col"
                  :class="{ 'is-active': selectedTier === tier.key }"
                >
                  {{ tier.columnLabel }}
                </div>
              </div>
              <div v-for="row in benefitRows" :key="row.key" class="benefit-row">
                <div class="benefit-cell benefit-label">{{ row.label }}</div>
                <div
                  v-for="cell in row.cells"
                  :key="cell.tier"
                  class="benefit-cell benefit-col"
                  :class="{ 'is-active': selectedTier === cell.tier }"
                >
                  <el-icon v-if="cell.type === 'check'" class="cell-check"><Check /></el-icon>
                  <el-icon v-else-if="cell.type === 'cross'" class="cell-cross"><Close /></el-icon>
                  <span v-else class="cell-text">{{ cell.value }}</span>
                  <!-- 比上一档更好的行：remote 的 rights[].upgraded -->
                  <span v-if="cell.upgraded" class="cell-up" aria-hidden="true">↑</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- tab2：获取更多宝石（宽屏时是右栏） -->
        <section v-show="showGemsPanel" class="tab-panel moreGems">
          <div class="panel-title">
            <!-- <span class="panel-title-mark" aria-hidden="true"></span> -->
            <span class="panel-title-text">{{ t('store.getMoreGems') }}</span>
          </div>

          <!-- 余额卡片 -->
          <div class="gems-balance-card">
            <img class="balance-gem-icon" src="@/assets/pic/coinsIcn.png" alt="" />
            <div class="balance-text">
              <span class="balance-label">{{ t('subscribe.balanceLabel') }}</span>
              <span class="balance-value">{{ user?.gems || 0 }}</span>
              <!-- <span class="balance-unit">{{ t('gems.gemsUnit') }}</span> -->
            </div>
          </div>

          <!-- 6 个钻石包，纵向一行一个：左图 + 数量 + 右侧价格。
               整行就是下单目标，点哪一行买哪一档（不再有「先选中再点按钮」两步）。 -->
          <div class="gem-rows">
            <button
              v-for="(item, index) in gemPacks"
              :key="item.name"
              type="button"
              class="gem-row"
              :class="{ 'has-bonus': item.data.showBonus }"
              @click="selectAndBuyGem(index)"
            >
              <span v-if="item.data.showBonus" class="gem-row-tag">+{{ bonusText(item.data.bonus) }}</span>
              <!-- 订阅加成角标：固定在右上角，和左上角的赠送丝带一左一右对称。
                   以前它混在价格那一列里，位置随内容浮动，看着很乱。 -->
              <span v-if="topupBonus" class="gem-row-bonus">+{{ topupBonus }}</span>
              <!-- 前三档使用 gems1 的第一个图标（gems1 是横向三联图），后三档使用完整宝箱图。 -->
              <span class="gem-row-img" :class="{ 'is-gems-sprite': index < 3 }">
                <img :src="gemImage(index)" alt="" />
              </span>
              <!-- 数量和价格包在同一个 body 里：宽度不够时价格会折到这层的下一行，
                   也就是正好落在「x23000」下面；如果只把价格当行的兄弟节点，
                   折行后会跑到最左边（宝石图下方），对不上。 -->
              <span class="gem-row-body">
                <span class="gem-row-info">
                  <span class="gem-row-count">
                    x{{ gemFinalTotal(item) }}
                    <span class="gem-unit">{{ t('gems.gemsUnit') }}</span>
                  </span>
                  <!-- 订阅加成的小字：写清算式，让上面那个数对得上 -->
                  <span class="gem-row-note" v-if="topupPercent">{{ gemTotal(item) }} × (1+{{ topupBonus }})</span>
                  <!-- 划线的是基础数量，和赠送一起构成上面那个总数 -->
                  <s class="gem-row-base" v-if="item.data.showBonus">{{ item.data.gemCount }}</s>
                </span>
                <span class="gem-row-price">{{ item.data.price }}</span>
              </span>
            </button>
          </div>

          <!-- What Gems Do ?：标题用 remote 下发的，三条规则用已有的 i18n -->
          <div class="gems-rule">
            <div class="gems-rule-title" v-if="gemRuleTitle">{{ gemRuleTitle }}</div>
            <div class="gems-rule-line">{{ t('store.tradeRule.gemToMessage') }}</div>
            <div class="gems-rule-line">{{ t('store.tradeRule.gemsForPhoto') }}</div>
            <div class="gems-rule-line">{{ t('store.tradeRule.createAIVideos') }}</div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import Good from '@/components/Good.vue'
import TopMessage from '@/components/mine/top-message.vue'
// 订阅面板的档位背景图。用静态 import 而不是动态 require：
// 动态拼路径在文件缺失时会抛 "Cannot find module" 把面板搞白，静态 import 缺文件在构建期就报错。
import tierBgBasic from '@/assets/pic/Groupbs.jpg'
import tierBgPremium from '@/assets/pic/Grouppr.jpg'
import tierBgElite from '@/assets/pic/Groupel.jpg'
import gemSingleImage from '@/assets/pic/gems1.png'
import gemChestImage from '@/assets/pic/gems2.png'
import { config } from '@/config/data.ts' //引入订阅数据
import { useSetFontSize } from '@/hook/useSetFontSize'
import {
  ensureSubscriptionsConfig,
  ensureStoreSetting,
  ensureSubscriptionEntitlement,
  clearSubscriptionEntitlement,
  isTieredSubscriptionProduct,
  readField,
  readSetmealRight,
  resolveSubscriptionSetmeal,
  setSubscriptionsConfig,
  toPayProductId
} from '@/utils/subscriptionPlans'
import { logEvent } from '@/utils/logger'
import { ga4ViewItemList, ga4BeginCheckout } from '@/utils/ga4.ts'
import { createPayUrl, getCurrentPaymentMethod, openPendingPaymentWindow, navigateToPayment } from '@/utils/paymentRouter.ts'
import {
  clearSubscriptionAttempt,
  promoteSubscriptionAttempt,
  rememberSubscriptionAttempt
} from '@/utils/pendingSubscription'
import { safeBackNavigate } from '@/utils/navigation-back'
import { refreshGemsIfDirty } from '@/utils/gemsBalance'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { ElLoading, ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { computed, onActivated, onDeactivated, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { Check, Close } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
provide('HotIcon', Good)

useSetFontSize()
const { t, te } = useI18n()

const router = useRouter()
const route = useRoute()

// ≥900 起两块面板并排显示，顶部那两个 tab 就藏起来；窄屏才回到「一次看一个」。
// 用 computed 控制 v-show，而不是靠 CSS 去覆盖 v-show 写下的 inline display:none
// （那样得靠 !important 硬顶，很容易在后面被别人改坏）。
const isWideLayout = useMediaQuery('(min-width: 900px)')
const showSubscribePanel = computed(() => isWideLayout.value || activeTab.value === 'subscribe')
const showGemsPanel = computed(() => isWideLayout.value || activeTab.value === 'gems')
// 订阅套餐
// 权益、价格、首购价、主题色全部由 remote 接口的 subscriptions_config 下发。
const subscriptionsConfig = ref(null)

// purchase_config.other_config：目前只用到 gem_rule_title（「What Gems Do ?」的标题）
const otherConfig = ref(null)

// 设计稿指定的三张档位底图，跟着当前选中的档位切
const TIER_BACKGROUNDS = {
  basic: tierBgBasic,
  premium: tierBgPremium,
  elite: tierBgElite
}

// 首购资格。字段缺失或接口失败一律按「非首购」处理
// （对齐仓库既有的 fail-closed 基调，绝不会显示错价）。
const FIRST_SUBSCRIPTION_ENTITLEMENT = 'can_buy_first_subscription'
const canBuyFirstSubscription = ref(false)

const TIER_KEYS = ['basic', 'premium', 'elite']
const TIER_CONFIG_KEY = {
  basic: 'basic_config',
  premium: 'premium_config',
  elite: 'elite_config'
}

const selectedTier = ref('premium')
const selectedPeriod = ref('yearly')

// readField / toPayProductId 挪到了 @/utils/subscriptionPlans：
// 顶栏的「当前订阅」徽章也要按同一套前缀规则去 subscriptions_config 里匹配商品，
// 两边共用一份实现，免得前缀改了只改一处。

// 文案一律走本地 locale；远程只提供数值和 key。远程的 title 是中文整句，
// 只在本地 key 缺失时兜底（仓库里新用户商品那套已经踩过一次远程覆盖 i18n 的坑）。
const localText = (key, fallback) => {
  const value = t(key)
  return value === key ? (fallback || '') : value
}

// 保留远程返回的完整 /Week 单位：金额高亮，单位单独用小号灰色显示。
const durationParts = (raw) => {
  const text = String(raw ?? '').replace(/<\/?highlight>/g, '').trim()
  if (!text) return { amount: '', unit: '' }
  const match = /^(.+?)\s*(\/\s*week)$/i.exec(text)
  return match
    ? { amount: match[1].trim(), unit: `/${localText('store.plan.unit.weekly', 'week')}` }
    : { amount: text, unit: '' }
}

const durationText = (raw) => {
  const parts = durationParts(raw)
  return parts.unit ? `${parts.amount}${parts.unit}` : parts.amount
}

// 顶部两个 tab（沿用仓库里 role-info.vue 的同页 tab 写法，不用 Bootstrap tab）
const activeTab = ref('subscribe')
const switchTab = (tab) => {
  if (activeTab.value === tab) return
  activeTab.value = tab
  logEvent(`click_store_tab_${tab}`, {})
}

const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)

// 响应式完全交给 CSS media query（断点见 <style> 里的注释），JS 这边只需要
// 知道「够不够宽到并排」——就是上面那个 isWideLayout。
// 原来那套 layoutMode / updateLayout / isStacked 在样式里根本没有对应规则，
// 是个空转的 resize 监听，这次一并删掉了。
// 周期名统一从后端套餐自身解析，不再用前端写死的 [week, month, year] 过滤：
// 后端上/下架哪个周期，页面就跟着显示哪个周期。
// productId 的后缀最可靠（basic.weekly → weekly），退回 name 里的关键字
// （BasicMonthSetmeal → month，注意不是 monthly）。
const resolvePeriodKey = (setmeal) => {
  const productId = readField(setmeal, 'productId')
  const suffix = typeof productId === 'string' ? productId.split('.').pop().trim().toLowerCase() : ''
  if (suffix) return suffix
  const name = String(readField(setmeal, 'name') || '').toLowerCase()
  if (name.includes('week')) return 'weekly'
  if (name.includes('month')) return 'monthly'
  if (name.includes('year')) return 'yearly'
  return ''
}

// 单元格三态：true → 勾，false → 叉，其余原样显示（1.5k / 10% / ∞ …）
const formatCell = (raw) => {
  if (raw === true) return { type: 'check' }
  if (raw === false) return { type: 'cross' }
  const value = raw === null || raw === undefined ? '' : String(raw)
  return value ? { type: 'text', value } : { type: 'empty' }
}

const uiConfig = computed(() => subscriptionsConfig.value?.subscription_ui_config || {})

const tierTabs = computed(() => {
  const defs = uiConfig.value.tab_definition
  const header = uiConfig.value.benefits_header || {}
  // 远程没给 tab_definition 时退回固定档位顺序，至少不会空着
  const source = Array.isArray(defs) && defs.length ? defs : TIER_KEYS.map((key) => ({ key }))
  return source
    .map((item) => ({ key: readField(item, 'key'), title: readField(item, 'title') }))
    .filter((item) => TIER_KEYS.includes(item.key))
    .map((item) => ({
      ...item,
      label: localText(`store.plan.tier.${item.key}`, item.title),
      columnLabel: localText(`store.plan.col.${item.key}`, readField(header, item.key) || item.title)
    }))
})

const benefitHeadTitle = computed(() =>
  localText('store.plan.col.benefit', readField(uiConfig.value.benefits_header, 'title'))
)

// 当前档位的 3 条套餐。顺序沿用远程数组顺序（weekly → monthly → yearly，与设计稿一致）；
// 远程另给了 index 字段，要改排序改这里一行即可。
const tierSetmeals = computed(() => {
  const list = subscriptionsConfig.value?.[TIER_CONFIG_KEY[selectedTier.value]]
  return Array.isArray(list) ? list : []
})

// 某档在指定周期下的那一条
const setmealFor = (tierKey, periodKey) => {
  if (!periodKey) return null
  const list = subscriptionsConfig.value?.[TIER_CONFIG_KEY[tierKey]]
  if (!Array.isArray(list)) return null
  return list.find((item) => resolvePeriodKey(item) === periodKey) ?? null
}

const activeSetmeal = computed(() => setmealFor(selectedTier.value, selectedPeriod.value))

// 权益对比表。base_rights 是 12 行全量清单，但各档的 rights 只有 6 行 ——
// 剩下 6 行标了 fixed: true、三档共用，值直接取 base_rights 里的。两张表必须合起来看。

// 暂不上架的几行：远程配置里有、但这次先不出现在对比表上（产品以后可能启用）。
// 只在前端滤掉，不动后端配置 —— 要恢复就把对应的 key 从这个数组里删掉。
const HIDDEN_BENEFIT_KEYS = [
  'ad_free',
  'personalized_profile',
  'custom_chat_wallpaper',
  'custom_message_bubble_style'
]

const benefitRows = computed(() => {
  const baseRights = subscriptionsConfig.value?.base_rights
  if (!Array.isArray(baseRights)) return []
  const visibleRights = baseRights.filter((right) => !HIDDEN_BENEFIT_KEYS.includes(readField(right, 'key')))
  return visibleRights.map((right) => {
    const key = readField(right, 'key')
    const fixed = readField(right, 'fixed') === true
    const fixedValue = readField(right, 'value')
    return {
      key,
      label: localText(`store.plan.row.${key}`, readField(right, 'title')),
      cells: TIER_KEYS.map((tier) => {
        const rights = readField(setmealFor(tier, selectedPeriod.value), 'rights')
        const match = Array.isArray(rights)
          ? rights.find((item) => readField(item, 'key') === key)
          : null
        return {
          tier,
          // 人设上限使用后端 rights 返回的实际数值，不再由前端统一显示为无限。
          upgraded: !fixed && readField(match, 'upgraded') === true,
          ...formatCell(fixed ? fixedValue : readField(match, 'value'))
        }
      })
    }
  })
})

// 远程的 price_note / first_price_note 是整句英文（还带 <highlight> 标记），形如
//   The best-value subscription option.<highlight>$59.99/year.</highlight>
//   First week <highlight>$2.99</highlight>, then $5.99/week.
// 和权益标题同理：远程只负责判断「这一档有没有这条说明」并给出金额，
// 句子本身按形态映射到本地 key 重排 —— 直接把整句渲染出去，en 以外的语言会看到英文原句。
const NOTE_AMOUNT_RE = /[$€£¥]\s*\d+(?:,\d{3})*(?:\.\d+)?/g

const noteText = (noteRaw, { first = false, periodKey = '', price = '', firstPrice = '' } = {}) => {
  const raw = String(noteRaw ?? '').replace(/<\/?highlight>/g, '').trim()
  if (!raw) return ''
  const key = first ? 'store.plan.note.first' : 'store.plan.note.bestValue'
  // 本地缺 key 时退回远程原句，别把 key 名当文案渲染出去
  if (!te(key)) return raw
  // 「$59.99/year」的周期用 unit 的完整写法（en → /year），不用 store.plan.per.* 的缩写
  // （en → /yr）：缩写跟在整句里容易被读成另一个价位的后缀。
  const unit = localText(`store.plan.unit.${periodKey}`, '')
  const per = unit ? `/${unit}` : ''
  // 金额按出现顺序抠：最超值句只有一个，首购句是「先 X 后 Y」。
  // 抠不出来（远程换了写法）就用配置里的价格 —— 显示本地价也比显示英文原句强。
  const [firstAmount, secondAmount] = raw.match(NOTE_AMOUNT_RE) || []
  return first
    ? t(key, { unit, firstPrice: firstAmount || firstPrice, price: secondAmount || price, per })
    : t(key, { price: firstAmount || price, per })
}

// 角标：带百分号的按折扣渲染，其余（「最超值」）走 bestValue。
// 折扣角标只在「有首购资格」时才显示 —— 没有资格时展示的是原价，
// 再挂一个「60% OFF」会让人以为能按折扣价买，属于价格误导。
// 「最超值」不带折扣含义，任何情况下都保留。
const badgeText = (raw, { discountAllowed = true } = {}) => {
  const value = String(raw ?? '').trim()
  if (!value) return ''
  const percent = value.match(/(\d+)\s*%/)
  if (percent) {
    return discountAllowed ? t('store.plan.badge.discount', { percent: percent[1] }) : ''
  }
  return localText('store.plan.badge.bestValue', value)
}

const periodCards = computed(() =>
  // 接口数组原序是 周→月→年，设计稿是 年→月→周，所以按配置里的 _index 升序排
  // （年缴 0 / 月缴 1 / 周缴 2）。缺字段的排到最后，不至于整块乱序。
  [...tierSetmeals.value]
    .sort((a, b) => {
      const ia = Number(readField(a, 'index'))
      const ib = Number(readField(b, 'index'))
      return (Number.isFinite(ia) ? ia : Number.MAX_SAFE_INTEGER)
        - (Number.isFinite(ib) ? ib : Number.MAX_SAFE_INTEGER)
    })
    .map((setmeal) => {
      const periodKey = resolvePeriodKey(setmeal)
      const firstPrice = readField(setmeal, 'firstPrice')
      const price = readField(setmeal, 'price')
      // 首购价只在「有资格 + 该周期确实配了首购价」时才用。
      // 年缴三档的 firstPrice 都是空串，所以即便有资格也照常走正常价。
      const useFirst = canBuyFirstSubscription.value && Boolean(firstPrice)
      const durationRaw = useFirst
        ? readField(setmeal, 'firstDurationPrice')
        : readField(setmeal, 'durationPrice')
      const duration = durationParts(durationRaw)
      return {
        key: periodKey,
        name: localText(`store.plan.period.${periodKey}`, readField(setmeal, 'title')),
        // 每张卡用自己的 upgradeTitle，避免按钮文案跟着「当前选中周期」串到别的卡上。
        cta: localText('store.plan.cta', readField(setmeal, 'upgradeTitle')),
        // 大号那行是「折算到每周」的价，右面跟一条总价（$39.99 總計）
        perWeek: durationText(durationRaw),
        perWeekAmount: duration.amount,
        perWeekUnit: duration.unit,
        total: (useFirst ? firstPrice : price) || '',
        // 只有首购折扣时才有划线价 —— 划掉的必须是「原价」本身。
        // 之前模板把 total 无条件套了 <s>，等于把用户真正要付的那个价划掉了，
        // 年缴这种没有首购价的档位看着就像「$99.99 不算数」。
        originalTotal: useFirst ? (price || '') : '',
        price: (useFirst ? firstPrice : price) || '',
        duration: durationText(durationRaw),
        note: noteText(useFirst ? readField(setmeal, 'first_price_note') : readField(setmeal, 'price_note'), {
          first: useFirst,
          periodKey,
          price,
          firstPrice
        }),
        // 折扣角标跟首购资格走：没资格时不显示，避免「原价 + 60% OFF」这种误导
        badge: badgeText(readField(setmeal, 'upgradeBtnRightMessage'), {
          discountAllowed: canBuyFirstSubscription.value
        }),
        highlightColor: readField(setmeal, 'highlight_color') || '',
        // 没有 productId 就是后端还没上这一档：置灰不可点
        disabled: !readField(setmeal, 'productId')
      }
    })
)

const activeHighlightColor = computed(() =>
  readField(activeSetmeal.value, 'highlight_color') || readField(tierSetmeals.value[0], 'highlight_color') || '#CAD1FF'
)

// 周期卡列数跟随后端返回的条数，不再写死 2/3 列。
const periodColumnCount = computed(() => Math.max(periodCards.value.length, 1))

// 切换档位后，当前选中的周期可能不在该档的返回列表里（各档周期不一定一致），
// 统一回落到该档的第一张卡；初始加载则优先保留后端指定的精英年缴默认值。
watch(periodCards, (cards) => {
  if (!cards.length) return
  if (!cards.some((card) => card.key === selectedPeriod.value)) {
    selectedPeriod.value = cards[0].key
  }
})

// 档位色是 remote 下发的 hex，这里转成带透明度的 rgba 给选中列的底色用。
// 用 color-mix() 少写这几行也行，但远程色值不可控（万一下发的是 8 位 hex 或色名就整条失效），
// 在 JS 里转换能明确兜底。
const hexToRgba = (hex, alpha) => {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex ?? '').trim())
  if (!match) return ''
  const [r, g, b] = match.slice(1).map((part) => parseInt(part, 16))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
// 选中列的底色与描边：比原来只有「加粗变白」明显得多，而且跟着档位走
const tierColorSoft = computed(() => hexToRgba(activeHighlightColor.value, 0.18) || 'rgba(255, 255, 255, 0.07)')
const tierColorEdge = computed(() => hexToRgba(activeHighlightColor.value, 0.45) || 'rgba(255, 255, 255, 0.16)')

const gemRuleTitle = computed(() => {
  const remoteTitle = String(readField(otherConfig.value, 'gem_rule_title') ?? '').trim()
  return localText('store.gemsRule.title', remoteTitle)
})

const handleEnjoyNowClick = async() => {
  // ① 登录守卫必须在最前面。旧代码先查 setmeal 再查登录，
  //    未登录用户点到未配置的档位会被前面那条 return 静默吃掉，既没提示也没跳转。
  if (!user.value?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  // ② 点击时现取，不在 onMounted 里缓存 setmeal 对象：
  //    storeSetting() 会用 remote 的返回整体替换 config，旧引用会指向被丢弃的数组。
  const setmeal = activeSetmeal.value
  const productId = readField(setmeal, 'productId')
  if (!productId) {
    logEvent('subscription_setmeal_missing', {
      tier: selectedTier.value,
      period: selectedPeriod.value
    })
    ElMessage({ showClose: true, message: t('store.plan.comingSoon'), type: 'info' })
    return
  }

  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  // ③ 到这里为止不能有任何 await —— openPendingPaymentWindow 靠同步调用栈起窗，
  //    中间插 await 会被弹窗拦截器挡掉，支付窗口打不开。
  const pendingPaymentWindow = openPendingPaymentWindow()

  try {
    const paymentMethod = getCurrentPaymentMethod()
    const card = periodCards.value.find((item) => item.key === selectedPeriod.value)
    logEvent('click_buy_subscription', {
      product: productId,
      payment_method: paymentMethod,
      tier: selectedTier.value,
      period: selectedPeriod.value
    })
    // 记住这次要买的套餐；支付成功回跳后用它先本地展示，等 userinfo.product 落库
    rememberSubscriptionAttempt(user.value?.user_id || localStorage.getItem('currentUserId'), toPayProductId(productId))
    ga4BeginCheckout({
      itemId: productId,
      itemName: card?.name || productId,
      category: 'subscription',
      priceStr: card?.price || '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user.value,
      // 配置里是短名（elite.yearly），支付系统要的是 com.aismart.webchat.elite.yearly
      productId: toPayProductId(productId),
      scene: 'subscription'
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err) {
    // 下单失败：丢弃这次 attempt，避免后续误把旧套餐当作待确认订阅
    clearSubscriptionAttempt(user.value?.user_id || localStorage.getItem('currentUserId'))
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error(err)
    ElMessage({ showClose: true, message: t('subscribe.failedPurchaseSubscription'), type: 'error' })
  } finally {
    Loading.close()
  }
}

// 计划卡片只负责切换周期；真正购买由卡片内的「立即畅享」按钮触发。
const selectPeriod = (periodKey) => {
  if (!periodKey) return
  const card = periodCards.value.find((item) => item.key === periodKey)
  if (card?.disabled) return
  selectedPeriod.value = periodKey
}

const purchasePeriod = async(periodKey) => {
  selectPeriod(periodKey)
  await handleEnjoyNowClick()
}

// ---- 宝石礼包：卡片上的展示值全部来自 remoteconfig 的 GEM_SETMEAL ----
// 卡片上那个总宝石数 = 基础数量 + 赠送。
// 赠送只在 showBonus 为 true 时计入 —— 配置里 Medium 那档的 bonus 是 "+1000" 但
// showBonus 是 false，说明它不计入总数（和后端实际到账口径一致）。
const gemTotal = (item) => {
  const base = Number(item?.data?.gemCount || 0)
  const bonus = item?.data?.showBonus ? Number(item?.data?.bonus || 0) : 0
  return base + bonus
}

// 钻石档位用 config.GEM_SETMEAL（和 store1 / store_old 同一套数据）。
// 它下发的 interact_data.setmealId 已经是 com.aismart.webchat.item1 这种全名，
// 下单时不需要再拼前缀。
//
// 曾经切到过 purchase_config.gems_config（pack1~pack6）：那批的图片资源仓库里一张都没有、
// 支付白名单也还没注册，所以先退回这一套。要再切回去的话，
// 需要先把缺的图补进 src/assets/images/ 并在后端注册 pack1~pack6。
const gemPacks = computed(() => config.GEM_SETMEAL.list)

// 前三档使用散装宝石，后三档使用宝箱；不依赖远程图片字段。
const gemImage = (index) => {
  if (index >= 3) return gemChestImage
  return gemSingleImage
}

// 配置里的 bonus 有的带 "+"（"+1000"）有的不带（"100"），展示时统一去掉再加
const bonusText = (bonus) => String(bonus ?? '').replace(/^\+/, '')

// 「储值额外宝石」加成：订阅了新版订阅的用户，充值宝石时按档位额外送
// （basic / premium 10%，elite 20%，来自 subscriptions_config 里该档的
// extra_gems_on_topup 权益）。旧版订阅的配置里没有这一项，没订阅更没有 —— 一律不显示角标。
const topupBonus = ref('')
const refreshTopupBonus = async() => {
  const product = user.value?.product
  // 先用本地正则挡一道：旧版产品 / 未订阅不发请求（配置可能还没被商店页拉过）
  if (!isTieredSubscriptionProduct(product)) {
    topupBonus.value = ''
    return
  }
  await ensureSubscriptionsConfig()
  const match = resolveSubscriptionSetmeal(product)
  topupBonus.value = match ? readSetmealRight(match.setmeal, 'extra_gems_on_topup') : ''
}
watch(() => user.value?.product, refreshTopupBonus, { immediate: true })

// Whop 付完会带着 checkout_status 回到本页（本页就是支付回跳的落地页）。
// 此时第三方支付刚通知后端、后端还没写完库，直接拉到的 user 往往还是旧的 product ——
// 只拉一次的表现就是：钻石到账了（余额来自同一次 userinfo），但「储值额外宝石」
// 的加成角标要手动刷新一下才出现。
// 所以照 /home 那套做法：立即刷一次，3 秒后再补一次并重新解析加成；
// 同时把 query 清掉，免得用户手动刷新时又跑一遍。
const handlePaymentReturn = async() => {
  const hasCallback = typeof route.query.checkout_status === 'string'
    || typeof route.query.status === 'string'
  if (!hasCallback) return

  const checkoutStatus = String(route.query.checkout_status || '').toLowerCase()
  const legacyStatus = String(route.query.status || '')
  const paymentSucceeded = checkoutStatus === 'success' || legacyStatus === '2'
  const currentUserId = user.value?.user_id || localStorage.getItem('currentUserId')
  if (paymentSucceeded) promoteSubscriptionAttempt(currentUserId)
  else clearSubscriptionAttempt(currentUserId)

  const cleanUrl = new URL(window.location.href)
  cleanUrl.search = ''
  window.history.replaceState({}, '', cleanUrl.toString())

  try {
    await mainStore.updateUser()
    if (paymentSucceeded && currentUserId) clearSubscriptionEntitlement(currentUserId)
    await loadSubscriptionEntitlement()
    await refreshTopupBonus()
  } catch (error) {
    console.warn('[store] 支付回跳后刷新用户失败，先按原数据展示', error)
  }

  setTimeout(() => {
    mainStore.updateUser()
      .then(() => {
        if (paymentSucceeded && currentUserId) clearSubscriptionEntitlement(currentUserId)
        return loadSubscriptionEntitlement()
      })
      .then(() => refreshTopupBonus())
      .catch((error) => {
        console.warn('[store] 支付回跳补刷用户数据失败', error)
      })
  }, 3000)
}

// 「储值额外宝石」加成的百分比数值（20% → 20）。旧版订阅 / 未订阅时为 0。
const topupPercent = computed(() => {
  const match = /(\d+(?:\.\d+)?)\s*%/.exec(topupBonus.value)
  return match ? Number(match[1]) : 0
})

// 到手数量：配置的「基础 + 赠送」先加起来（pack1 = 500 + 100 = 600），再乘订阅加成。
// 没有加成时就是原来的 gemTotal，所以主数字这一处不需要再判条件。
const gemFinalTotal = (item) => {
  const base = gemTotal(item)
  return topupPercent.value > 0 ? Math.round(base * (1 + topupPercent.value / 100)) : base
}

// 点整行直接走支付，不再先记录选中项，也不弹二次确认框。
const selectAndBuyGem = (index) => {
  void handleGemClick(index)
}

const handleGemClick = async(index) => {
  const gemSetmeal = gemPacks.value[index]
  if (!gemSetmeal?.interact_data?.setmealId) return

  if (!user.value?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

  // 宝石购买不属于订阅：清掉可能残留的订阅 attempt，避免支付回调时误当作订阅成功
  clearSubscriptionAttempt(user.value?.user_id || localStorage.getItem('currentUserId'))

  // 直接进入支付，不再显示二次确认框。
  const Loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const pendingPaymentWindow = openPendingPaymentWindow()

  try {
    const paymentMethod = getCurrentPaymentMethod()
    logEvent('click_buy_gems', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: gemSetmeal.interact_data.setmealId,
      itemName: `${gemSetmeal.data.gemCount} Gems`,
      category: 'gems',
      priceStr: gemSetmeal.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user.value,
      productId: gemSetmeal.interact_data.setmealId,
      scene: 'gems'
    })

    logEvent('create_payment_success', {
      scene: 'gems',
      product: gemSetmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })

    navigateToPayment(payUrl, pendingPaymentWindow)
  } catch (err) {
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error('failed to purchase', err)
    logEvent('gems_purchase_error', {
      product: gemSetmeal.interact_data.setmealId,
      payment_method: getCurrentPaymentMethod(),
      error_message: err?.message || 'unknown_error'
    })
    ElMessage({ showClose: true, message: err?.message || t('store.failedPurchase'), type: 'error' })
  } finally {
    Loading.close()
  }
}

// 这一页是整页滚动，露出来的原生滚动条又亮又粗、和深色主题很冲。
// 挂上这个类换成深色细条（规则见 global.css）。
// 注意本页路由是 keepAlive 的：离开时组件不卸载，所以必须用
// onActivated / onDeactivated 成对挂摘，否则这个类会残留在 <html> 上、污染其它页面。
const PAGE_SCROLLBAR_CLASS = 'app-dark-scrollbar'
const syncPageScrollbarClass = (enabled) => {
  document.documentElement.classList.toggle(PAGE_SCROLLBAR_CLASS, enabled)
}

onActivated(() => syncPageScrollbarClass(true))
onDeactivated(() => syncPageScrollbarClass(false))

onMounted(async() => {
  syncPageScrollbarClass(true)
  // 购买页必须显示最新余额：只在脏标记存在时拉一次，避免重复请求。
  void refreshGemsIfDirty()
  makeSetmealHasPowerItems()
  // 配置和首购资格互不依赖，并行拉；default_product 的解析在 storeSetting 内部完成
  await Promise.all([storeSetting(), loadSubscriptionEntitlement()])
  // 支付回跳时再补一次用户数据（见 handlePaymentReturn 的说明），不阻塞首屏
  void handlePaymentReturn()
  logEvent('view_store_page', {
    payment_method: config.PAYMENT_SWITCH.method,
    place: 'store_page'
  })
  ga4ViewItemList('store', 'Store')
})

onUnmounted(() => {
  syncPageScrollbarClass(false)
})

const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home',
    // /store 与 /store1 是两个互为兄弟的商店页。从一页点进另一页后，
    // 历史的上一页和 guard 记录的上一页都是那个兄弟页 —— 直接返回会在两页之间
    // 来回弹。这里把两个都列为「不作为返回目标」，跳到再往前的稳定页。
    skipRouteNames: ['store', 'store1']
  })
}
const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

const parsePaymentMethod = (remoteConfig) => {
  const rawMethod = remoteConfig?.PAYMENT_SWITCH?.method
    ?? remoteConfig?.PAYMENT_SWITCH
    ?? remoteConfig?.payment?.method
    ?? remoteConfig?.paymentMethod
    ?? remoteConfig?.payment_method
    ?? remoteConfig?.payMethod

  if (typeof rawMethod !== 'string') {
    return
  }

  const method = rawMethod.trim().toLowerCase()
  if (['crypto', 'web3'].includes(method)) {
    config.PAYMENT_SWITCH.method = 'crypto'
    return
  }

  if (['legacy', 'onlypay', 'default'].includes(method)) {
    config.PAYMENT_SWITCH.method = 'legacy'
  }
}

// 获取购买配置项
const storeSetting = async() => {
  try {
    const res = await ensureStoreSetting()
    if (!res || typeof res !== 'object') return

    Object.keys(config).forEach((key) => {
      if (res[key]) {
        const newVal = res[key].list ?? res[key]
        const oldVal = config[key].list
        if (!deepEqual(newVal, oldVal)) {
          config[key].list = newVal
        }
      }
    })

    // subscriptions_config 不在 config 的 key 里，上面的 merge 循环接不住，必须显式接住。
    // 同时写进共享缓存，顶栏的订阅徽章要用（见 utils/subscriptionPlans）。
    subscriptionsConfig.value = res?.subscriptions_config ?? null
    setSubscriptionsConfig(subscriptionsConfig.value)
    // purchase_config 挂在顶层响应里（不是 subscriptions_config 下面）
    otherConfig.value = res?.purchase_config?.other_config ?? null
    applyDefaultSelection()

    parsePaymentMethod(res)
    makeSetmealHasPowerItems()
    // if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
    //   console.log("订阅套餐数据：", res.store.subscription)
    // }

    // if (
    //   res.store.purchase
    //   && Array.isArray(res.store.purchase)
    //   && res.store.purchase.length) {
    //   const sortedPurchase = res.store.purchase.sort((a, b) => a.bonus - b.bonus)
    //   coinsArr.value = sortedPurchase
    //   console.log("宝石套餐数据：", sortedPurchase)
    // }
  } catch (error) {
    console.error('get store 请求失败:', error)
  }
}
// 初始选中项取远程的 default_product（形如 elite.yearly）；周期是否可买
// 以后端当前返回的套餐为准，不再在前端写死默认方案。
const applyDefaultSelection = () => {
  const preset = readField(subscriptionsConfig.value?.subscription_ui_config, 'default_product')
  if (typeof preset === 'string' && preset.includes('.')) {
    const [tier, period] = preset.split('.')
    if (TIER_KEYS.includes(tier)) selectedTier.value = tier
    if (period) selectedPeriod.value = period
  }
  // 默认周期不在当前档位的返回列表里（例如后端已下架周卡）时，回落到第一张卡。
  const cards = periodCards.value
  if (!cards.length) return
  if (!cards.some((card) => card.key === selectedPeriod.value)) {
    selectedPeriod.value = cards[0].key
  }
}

// 首购资格。失败或字段缺失一律按「非首购」处理，绝不沿用上一次的结果
// （换号后不能带着上个账号的资格，对齐 /v3/ai/entitlements 的既有语义）。
const loadSubscriptionEntitlement = async() => {
  if (!user.value?.user_id) {
    canBuyFirstSubscription.value = false
    return
  }
  try {
    const res = await ensureSubscriptionEntitlement(user.value.user_id)
    canBuyFirstSubscription.value = res?.[FIRST_SUBSCRIPTION_ENTITLEMENT] === true
  } catch (error) {
    console.warn('[store] 首购资格读取失败，按非首购展示', error)
    canBuyFirstSubscription.value = false
  }
}

// 由于套餐数据和权益数据是分开的（结构类似数据库中的关联表，目的是降低数据的深度和复杂度）。
// 所以需要将权益数据添加到套餐数据中
const makeSetmealHasPowerItems = () => {
  config.PREMIUM_SETMEAL.list.forEach((setmeal) => {
    if (setmeal.name === 'YearSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_YEAR.list
    } else if (setmeal.name === 'MonthSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_MONTH.list
    } else if (setmeal.name === 'SemiannualSetmeal' && !setmeal.data.powerList) {
      setmeal.data.powerList = config.PREMIUM_POWER_SEMIANNUAL.list
    }
  })
}

</script>

<style lang="scss" scoped>
  .store-page {
    // 本页主题（设计稿的粉紫）。只在本页作用域内生效，不影响其它页面。
    --store-bg: #0b070d;
    --store-accent: #8b5cf6;
    --store-accent-soft: #ff6aa8;
    --store-card-1: #4a2a12;
    --store-card-2: #4d0f2c;
    --store-card-3: #26262b;
    --store-muted: #9b8fa6;
    // 页面顶部那一条的颜色。默认是纯色底；切到「获取更多宝石」时整页变渐变，
    // 顶栏要跟着取渐变的第一个色标，否则顶栏和内容之间会横着一条明显的接缝。
    --store-page-top: var(--store-bg);

    width: 100%;
    height: 100%;
    min-height: 100vh;
    overflow-x: hidden;
    background: var(--store-bg);
    transition: background 0.25s ease;

    // 「获取更多宝石」整页换成粉紫渐变（设计稿第二张就是渐变底）
    &.is-gems-tab {
      --store-page-top: #2b1a4d;
      background: linear-gradient(
        180deg,
        var(--store-bg) 0%,
        #171029 90%,
        var(--store-page-top) 100%
      );
    }


    header {
      width: 100%;
      height: 70px;
      padding: env(safe-area-inset-top) 0 0;
      display: flex;
      justify-content: space-between;
      // min-width: 900px;

      .header-below {
        width: 100%;
        padding: 0 15px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: var(--store-bg);
      }

      .back-btn-wrapper {
        height: 70px;
        z-index: 99;
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        .back-btn {
          padding: 5px;

          img {
            width: 30px;
            height: 30px;
          }
        }
      }

      .top-menu {
        z-index: 98;
        background-color: var(--store-page-top);
      }
    }

    main {
      position: relative;
      overflow-x: hidden;

      // 宽屏双栏（订阅 | 宝石），窄屏回到单列 + 顶部 tab。
      // 断点沿用 store1.vue 那套：≥1024 是 60/40，900–1023 是 55/45，<900 单列。
      .store-main-layout {
        width: 100%;
        max-width: 1380px;
        margin: 0 auto;
        padding: 0 20px 24px;
      }

      // 两块面板的标题。设计稿左写 "Subscription"、右写 "Top Up Gems"，
      // 这里复用已有的 store.subscriptionLevel / store.getMoreGems —— 措辞略有出入，
      // 完全对齐要再新增 2 个 i18n key（要同步 11 个语言文件），等确认再说。
      .panel-title {
        display: flex;
        align-items: center;
        gap: 9px;
        margin: 0 0 16px;
        font-size: 25px;
        font-weight: 800;
        font-style: italic;
        letter-spacing: 0.5px;
        color: #fff;

        .panel-title-text {
  font-family: 'Press Start 2P', system-ui, sans-serif;
  font-size: 28px;
  font-style: italic;
  letter-spacing: 2px;

  /* 1. 设置文字的线性渐变背景 (从蓝到紫到白) */
  background: linear-gradient(90deg, #FFFFFF, #B1C3FF, #D7C7ED,#D7C7ED);

  /* 2. 将背景裁剪到文字区域 */
  -webkit-background-clip: text;
  background-clip: text;

  /* 3. 将文字本身颜色设为透明，让渐变背景透出来 */
  -webkit-text-fill-color: transparent;
  color: transparent;

  /* 4. 叠加多层文字阴影实现霓虹发光效果 */
  // filter:
  // drop-shadow(0 0 4px rgba(177, 195, 255, 0.8))
  //         drop-shadow(0 0 10px rgba(215, 199, 237, 0.5));
        }

        .panel-title-image {
          width: 26px;
          height: 24px;
        }
        .panel-title-mark {
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          background: var(--tier-color, var(--store-accent));
          clip-path: polygon(50% 0, 100% 38%, 50% 100%, 0 38%);
          // 颜色跟 --tier-color 走。自定义属性本身不会过渡，但依赖它的属性会 ——
          // 所以这里必须显式声明 transition，否则切档时这个菱形是「啪」一下换色的。
          transition: background-color 0.15s ease;
        }
      }

      // ---------- 顶部胶囊切换器 ----------
      .store-tabs {
        width: fit-content;
        margin: 1.2vw auto 18px;
        padding: 3px;
        display: flex;
        gap: 3px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.05);

        .store-tab {
          min-width: 96px;
          height: 32px;
          padding: 0 16px;
          border: none;
          border-radius: 999px;
          background: transparent;
          color: var(--store-muted);
          font-size: 14px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease;

          @media (hover: hover) {
            &:hover {
              color: #fff;
            }
          }

          &.active {
            background: var(--store-accent);
            color: #fff;
          }
        }
      }

      .aiChat {
        position: relative;
        padding: 20px;
        border-radius: 18px;
        background-color: #1d1d29;
        overflow: hidden;

        // 档位底图：三张各占一层，靠 opacity 过渡做交叉淡入淡出。
        // background-image 本身不可过渡，直接换会整块硬跳 —— 那就是「切档闪一下」的来源。
        .tier-bg-layer {
          position: absolute;
          inset: 0;
          z-index: 0;
          background-size: cover;
          background-position: center top;
          background-repeat: no-repeat;
          opacity: 0;
          transition: opacity 0.35s ease;
          pointer-events: none;

          &.is-on {
            opacity: 1;
          }
        }

        // 暗化层。三张源图自己已经压过暗（人物很淡、右半边接近纯黑），
        // 再叠厚遮罩会把立绘盖没，所以顶部留透明让图原样透出来，
        // 到计划卡/权益表那一段才收成实底，保证表格白字不被图干扰。
        //
        // 这里曾经叠过四角径向遮罩，用来盖住源图自带的白边。那套办法治不了本：
        // 白边是图片宽度的固定比例，图片被 cover 拉得越大白边越大，
        // 而遮罩写的是固定 px —— 全屏（面板 2000px 以上）时白边能长到 50~60px，
        // 固定 39px 的遮罩核心根本盖不住。现在白边已经在源图里裁掉了
        // （三张图四周各裁 32px，见 Groupbs / Grouppr / Groupel），遮罩也就不需要了。
        //
        // 另外：这里不要再写 border-radius。.aiChat 是 overflow: hidden + 圆角，
        // 已经会把这一层裁成圆角；遮罩再画一次圆角，它的抗锯齿边缘会变成半透明，
        // 底下任何浅色像素都会从那条弧线上透出来，看着像勾了一条白边。
        &::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 1;
          background-image: linear-gradient(
            180deg,
            rgba(12, 12, 20, 0) 0%,
            rgba(12, 12, 20, 0.18) 16%,
            rgba(12, 12, 20, 0.72) 42%,
            #1d1d29 62%
          );
          pointer-events: none;
        }

        > .plan-panel {
          position: relative; // 压到 ::before 上面
          z-index: 2;
          max-width: 1020px;
          margin: 0 auto;
        }

        // ---------- 档位切换：通栏三段式（设计稿） ----------
        // 不再是胶囊 + 滑动指示器。分段式本身方向中立，RTL 下不需要额外处理，
        // 之前那个 inset-inline-start 的镜像修复也就一并不需要了。
        .tier-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          margin: 0 0 20px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.06);
          overflow: hidden;

          .tier-tab {
            height: 48px;
            border: none;
            background: transparent;
            color: var(--store-muted);
            font-size: 16px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
            transition: background-color 0.15s ease, color 0.15s ease;

            // 段与段之间的分隔线用逻辑属性，RTL 下自动跑到另一侧
            & + .tier-tab {
              border-inline-start: 1px solid rgba(255, 255, 255, 0.08);
            }

            @media (hover: hover) {
              &:hover {
                color: #fff;
              }
            }

            &.active {
              color: #fff;
              background: var(--tier-color-soft, rgba(255, 255, 255, 0.12));
            }
          }
        }

        // ---------- 权益对比表 ----------
        // 行高一律 min-height，绝不写死 height：ru / de / fr 的权益名比中文长得多，
        // 旧设计专门有一整块 .lang-* 媒体查询来兜这件事，这里靠 min-height + 折行自己扛。
        .benefit-table {
          margin: 0 auto 20px;
          // border-radius: 20px;
          // background: rgba(255, 255, 255, 0.03);
          overflow: hidden;

          .benefit-head,
          .benefit-row {
            display: grid;
            grid-template-columns: minmax(0, 1.9fr) repeat(3, minmax(0, 1fr));
            align-items: center;
            min-height: 48px;
          }

          .benefit-head {
            min-height: 44px;
            font-size: 14px;
            font-weight: 600;
            color: var(--store-muted);
          }

          .benefit-row {
            border-top: 1px solid rgba(255, 255, 255, 0.06);
            font-size: 15px;
            color: var(--store-muted);
          }

          .benefit-cell {
            padding: 8px 10px;
            text-align: center;
            overflow-wrap: anywhere;
          }

          .benefit-label {
            text-align: start;
            color: rgba(255, 255, 255, 0.82);
            word-break: break-word;
            hyphens: auto;
          }

          // 当前档位那一列提亮，另外两列压暗，对比关系一眼能看出来。
          // 选中列给一层档位色底的圆角块：只靠字重和颜色在白字灰字之间差别太弱，
          // 尤其在深色底 + 数值都是短字符串的时候（1.5k / 3 / 100）。
          // 底色用档位色（basic 淡蓝 / premium 橙 / elite 粉），和档位指示器、
          // 选中周期卡的描边是同一套颜色，切档时整页一起变。
          .benefit-col {
            color: rgba(255, 255, 255, 0.5);
            // 改成 flex：值后面可能跟一个 ↑（upgraded），要一起居中
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            // 显式给初值，过渡才有起点（否则从 none 到有值不插值）
            background-color: transparent;
            // 圆角常驻而不是只在选中时给：切走的那一刻圆角会先变回方形，
            // 而此时底色还在淡出，能看见「方块跳一下」。
            border-radius: 10px;
            // box-shadow 必须一起过渡。漏掉它的话描边会在切档的同一帧瞬间出现/消失，
            // 而底色要 150ms 才淡完 —— 一个瞬变一个渐变，看上去就是「闪一下」。
            transition: color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;

            &.is-active {
              color: #fff;
              font-weight: 600;
              background-color: var(--tier-color-soft, rgba(255, 255, 255, 0.07));
              box-shadow: inset 0 0 0 1px var(--tier-color-edge, rgba(255, 255, 255, 0.16));
            }
          }

          // 比上一档更好的行：remote 的 rights[].upgraded
          .cell-up {
            font-size: 13px;
            line-height: 1;
            color: var(--tier-color, var(--store-accent));
            transition: color 0.15s ease;
          }

          // 单元格里的值全是数值型（30k / 10% / ∞），同样按 LTR 单向渲染，
          // 免得阿拉伯语下和相邻的符号被 bidi 拆开重排
          .cell-text {
            direction: ltr;
            unicode-bidi: isolate;
          }

          .cell-check {
            color: var(--tier-color, var(--store-accent));
            font-size: 17px;
            transition: color 0.15s ease;
          }

          .cell-cross {
            color: rgba(255, 255, 255, 0.28);
            font-size: 15px;
          }
        }

        // ---------- 计费周期卡 ----------
        // 列数由 periodColumnCount 按后端返回的套餐条数注入，不再写死。
        .period-cards {
          display: grid;
          grid-template-columns: repeat(var(--period-columns, 2), minmax(0, 1fr));
          gap: clamp(8px, 2vw, 24px);
          max-width: 920px;
          margin: 0 auto 18px;
        }

        .period-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 18px 12px;
          border-radius: 18px;
          // 卡片压在立绘上，底太透会让卡里的字和背后的图打架，比原来实一点
          background: rgba(18, 16, 26, 0.72);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
          cursor: pointer;
          transition: box-shadow 0.2s ease, transform 0.2s ease;

          @media (hover: hover) {
            &:hover:not(.is-disabled) {
              box-shadow: inset 0 0 0 2px var(--tier-color, var(--store-accent)),
                0 14px 30px -18px rgba(0, 0, 0, 0.9);
            }
          }

          &.selected {
            transform: translateY(-2px);
            box-shadow: inset 0 0 0 2px var(--tier-color, var(--store-accent)),
              0 14px 30px -18px rgba(0, 0, 0, 0.9);
          }

          // 后端还没上这一档（没有 productId）：置灰，点了也只会提示即将推出
          &.is-disabled {
            opacity: 0.45;
            cursor: not-allowed;
          }

          .period-badge {
            position: absolute;
            top: -9px;
            left: 50%;
            transform: translateX(-50%);
            padding: 2px 9px;
            border-radius: 999px;
            background: var(--tier-color, var(--store-accent));
            color: #11101a;
            font-size: 11px;
            font-weight: 700;
            white-space: nowrap;
            direction: ltr;
            unicode-bidi: isolate;
            // 底色也是 --tier-color，和上面同理必须显式过渡
            transition: background-color 0.15s ease;
          }

          .period-name {
            font-size: 16px;
            font-weight: 700;
            color: #fff;
          }

          // 大号周价 + 右侧划线的总价，同一行（设计稿是 "$0.77 /Week | $39.99 Total"）
          // 三列并排时每张卡只有 ~240px，周价 + 总价一行放不下，会自动折成两行 ——
          // 折行时给足行距，否则 26px 的周价和下面那行小字会贴在一起像叠字。
          .period-price-row {
            display: flex;
            align-items: baseline;
            justify-content: center;
            flex-wrap: wrap;
            gap: 2px 8px;
            min-height: 43px;
          }

          .period-per-week {
            display: inline-flex;
            align-items: baseline;
            gap: 5px;
            font-size: 26px;
            font-weight: 700;
            line-height: 1.15;
            color: #fff;
            direction: ltr;
            unicode-bidi: isolate;

            strong { font-weight: 700; }
            small {
              color: rgba(255, 255, 255, 0.55);
              font-size: 13px;
              font-weight: 400;
              line-height: 1;
            }
          }

          .period-total {
            font-size: 12px;
            line-height: 1.3;
            color: rgba(255, 255, 255, 0.5);
            direction: ltr;
            unicode-bidi: isolate;

            // 划线的是原价，当前价保持正常字重，别一起被划掉
            .period-was {
              color: rgba(255, 255, 255, 0.38);
              margin-inline-end: 4px;
            }

            .period-now {
              color: rgba(255, 255, 255, 0.85);
            }
          }

          // 每张卡自带下单按钮。设计稿上没有底部的总 CTA —— 点哪张买哪张才对得上，
          // 一个总按钮反而说不清买的是哪一档。
          .period-btn {
            width: 100%;
            margin-top: 4px;
            padding: 11px 12px;
            border: none;
            border-radius: 10px;
            background: linear-gradient(180deg, #ffffff 0%, #eceaff 100%);
            color: #6d4bff;
            font-size: 15px;
            font-weight: 700;
            white-space: normal;
            cursor: pointer;
            transition: filter 0.2s ease;

            @media (hover: hover) {
              &:hover {
                filter: brightness(0.96);
              }
            }

            &:disabled {
              cursor: not-allowed;
              filter: grayscale(0.6);
            }
          }

          // 单价后缀在 ru / it 下远长于中文（$0.77/неделя），必须允许折行
          .period-note {
            min-height: 31px;
            margin-top: 2px;
            font-size: 12px;
            line-height: 1.3;
            color: rgba(255, 255, 255, 0.45);
            text-align: center;
            overflow-wrap: anywhere;
          }
        }
      }

      .moreGems {
        // 「获取更多宝石」这一页用粉紫色（violet 系）。
        // 只覆盖本区块：两个 tab 都读 var(--store-accent)，直接改页面级变量会把
        // 订阅 tab 的主题色一起改掉（那边的主题色是 subscriptions_config 下发的）。
        --store-accent: #8b5cf6;
        --store-accent-soft: #a78bfa;

        // 改成 tab 面板后不再是右栏，容器本身不再画卡片底
        margin-top: 0;

        // ---- 余额卡片 ----
        .gems-balance-card {
          margin: 0 auto 20px;
          max-width: 1180px;
          padding: 20px 26px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid rgba(139, 92, 246, 0.28);
          border-radius: 20px;
          background:
            linear-gradient(100deg, rgba(139, 92, 246, 0.22), rgba(139, 92, 246, 0) 62%),
            #170d13;

          .balance-gem-icon {
            width: 34px;
            height: 34px;
            flex-shrink: 0;
          }

          .balance-text {
            display: flex;
            align-items: baseline;
            gap: 10px;
            min-width: 0;

            .balance-label {
              font-size: 16px;
              color: var(--store-muted);
            }

            .balance-value {
              font-size: 34px;
              font-weight: 700;
              line-height: 1;
              color: #fff;
            }

            .balance-unit {
              font-size: 18px;
              font-weight: 600;
              color: var(--store-accent);
            }
          }
        }

        // ---- 6 个钻石包：纵向一行一个（设计稿右栏）----
        .gem-rows {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: 0 0 20px;
        }

        .gem-row {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          background-color: #1a1016;
          text-align: start;
          cursor: pointer;

          // 有赠送丝带时，给左上角留出角标高度，避免盖住宝石图
          &.has-bonus {
            padding-top: 38px;
          }
          // 左上角的赠送角标是贴角的方块，靠卡片自己的圆角把它裁出弧度来
          overflow: hidden;
          transition: border-color 0.18s ease;

          &.selected {
            border-color: var(--tier-color, var(--store-accent));
          }

          @media (hover: hover) {
            &:hover {
              border-color: rgba(255, 255, 255, 0.2);
            }
          }
        }

        // 赠送角标：左上角的浅色斜角丝带（设计稿样式）。
        // 贴死左上角、右侧用 clip-path 斜切一刀；外圈那点弧度是上面 .gem-row 的
        // overflow:hidden 配合圆角裁出来的，所以角标自己不需要圆角。
        .gem-row-tag {
          position: absolute;
          inset-block-start: 0;
          inset-inline-start: 0;
          z-index: 2;
          padding: 5px 24px 1px 12px;
          background: linear-gradient(100deg, #ffffff 0%, #dbe7ff 100%);
          color: #1a1016;
          font-size: 15px;
          font-weight: 800;
          line-height: 1.2;
          white-space: nowrap;
          clip-path: polygon(0 0, 100% 0, 76% 100%, 0 100%);
          pointer-events: none;
          direction: ltr;
          unicode-bidi: isolate;
        }

        .gem-row-img {
          display: block;
          width: 56px;
          height: 56px;
          flex-shrink: 0;
          overflow: hidden;

          img {
            display: block;
            width: 56px;
            height: 56px;
            object-fit: contain;
          }

          &.is-gems-sprite img {
            width: 45px;
            max-width: none;
            object-fit: cover;
            object-position: left center;
          }
        }

        // 数量和价格同属这一层：够宽时价格靠右排在同一行，
        // 不够宽时折到下一行 —— 因为折行的基准是这里（紧挨着宝石图之后），
        // 价格就正好落在数量下面，而不是跑到整行最左边。
        .gem-row-body {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px 12px;
          flex-wrap: wrap;
        }

        .gem-row-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
          // 兜底：下面几行都是 nowrap，一旦放不下会画到自己盒子外面、压在右边的价格上。
          // 裁掉比叠在价格上强。
          overflow: hidden;
        }

        .gem-row-count {
          font-size: 20px;
          font-weight: 700;
          line-height: 1.2;
          color: #fff;
          // 「x660 寶石」是个整体，中间那个空格会让它在窄行里断成两行
          // （CJK 还会从词中间断，变成「x660 寶」/「石」），必须禁止换行
          white-space: nowrap;

          .gem-unit {
            font-size: 13px;
            font-weight: 500;
            color: var(--store-muted);
          }
        }

        // 订阅加成的小字算式（600 × (1+20%)）。数值型，按 LTR 单向渲染
        .gem-row-note {
          font-size: 11px;
          line-height: 1.3;
          color: var(--tier-color, #fff);
          opacity: 0.85;
          direction: ltr;
          unicode-bidi: isolate;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: color 0.15s ease;
        }

        .gem-row-base {
          font-size: 12px;
          line-height: 1.3;
          color: #8a8a9a;
          direction: ltr;
          unicode-bidi: isolate;
          white-space: nowrap;
        }

        .gem-row-price {
          flex: 0 0 auto;
          display: flex;
          flex-direction: column;
          // 价格的位置交给 .gem-row-body 的 space-between —— 同一行时被推到最右，
          // 折行后那一行只有它一个，自然落在数量正下方（不要再加 margin-auto，
          // 那会把它顶到卡片最右边，和上方的数量脱开）。
          // 订阅加成的「+10%」以前也在这个列里，现在挪去右上角当角标了。
          align-items: flex-end;
          gap: 2px;
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          direction: ltr;
          unicode-bidi: isolate;
        }

        // 订阅加成角标：固定在右上角，和左上角的 .gem-row-tag 一左一右。
        // 这里不做成丝带而用描边胶囊 —— 一张卡上摆两个实心丝带太吵，
        // 加成只是个提示，颜色沿用档位色就够了。
        .gem-row-bonus {
          position: absolute;
          inset-block-start: 6px;
          inset-inline-end: 8px;
          z-index: 2;
          padding: 1px 8px;
          //border: 1px solid var(--tier-color, var(--store-accent));
          border-radius: 999px;
          color: var(--tier-color, var(--store-accent));
          font-size: 12px;
          font-weight: 700;
          line-height: 1.5;
          white-space: nowrap;
          pointer-events: none;
          // 数值型内容，按 LTR 单向渲染，RTL 下不会被当成双向文本重排
          direction: ltr;
          unicode-bidi: isolate;
          transition: color 0.15s ease, border-color 0.15s ease;
        }

        // ---- What Gems Do ? ----
        .gems-rule {
          margin-top: 4px;
          padding-top: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .gems-rule-title {
          margin-bottom: 10px;
          font-size: 18px;
          font-weight: 700;
          color: #fff;
        }

        .gems-rule-line {
          font-size: 14px;
          line-height: 1.9;
          color: var(--store-muted);
        }
      }

      // ---------- 宽屏：左订阅 + 右宝石 ----------
      // 断点沿用 store1.vue 那套：≥1024 是 60/40，900–1023 是 55/45，<900 回到单列 + 顶部 tab。
      @media (min-width: 900px) {
        .store-main-layout {
          display: flex;
          gap: 20px;
          align-items: stretch;
          max-width: 100%;
          // 面板不要贴着顶部导航栏：留出和卡片一致的呼吸空间，
          // 否则两块面板的圆角会和 header 的直角叠在一起，看着像没有圆角。
          margin-top: 20px;
        }

        // 两栏都露出来了，顶部那个胶囊切换就没用了
        .store-tabs {
          display: none;
        }

        .aiChat {
          flex: 55;
          min-width: 0;
          margin-top: 0;
          border-radius: 24px;
        }

        .moreGems {
          flex: 45;
          min-width: 0;
          margin-top: 0;
          padding: 22px;
          border-radius: 24px;
          overflow: hidden;
          background-color: #1d1d29;
        }
      }

      @media (min-width: 1024px) {
        // 右栏是「侧栏」不是第二主栏：按 60/40 分的话钻石行会被拉到 500px 上下，
        // 一行里就一张小图标 + 两个数字，显得又宽又空，整页比例也失衡。
        // 改成左栏吃掉剩余空间、右栏收在一个窄区间里（设计稿里它只占两成多）。
        .aiChat {
          flex: 1 1 auto;
        }

        // 上下限写成 rem 而不是 px：postcss-pxtorem 不会转换 clamp() 里的 px，
        // 写死 px 的话这里会变成「字号随视口放大、侧栏一直 400px」——
        // 大屏上文字撑破行就是那么来的。rem 跟着根字号一起缩放，比例才稳定。
        .moreGems {
          flex: 0 0 clamp(19rem, 27%, 25rem);
        }
      }

      @media (min-width: 900px) and (max-width: 1023px) {
        .store-main-layout {
          max-width: 100%;
          margin-top: 20px;
          padding: 0 10px 24px;
        }
      }

      // 从「三张套餐卡横滑」改成「周期卡 + 权益表」后不再需要横滑：
      // 周期卡本来就三张并排（要同时可见才能左右对比），权益表在 ≤767 收成单档。
      // 这里只收一档间距，给 768–899 这段留余量。
      @media (max-width: 899px) {
        .period-cards {
          gap: 10px;
        }

        // 这个宽度以下两栏收成单栏、靠顶部那两个 tab 切换，
        // tab 上已经写着「订阅等级 / 获得更多宝石」了，面板标题再写一遍是重复的
        .panel-title {
          display: none;
        }

        // 单栏时宝石面板会铺满整宽（768–899 那段有 700+px），
        // 一行里变成「左边图标+数字、右边价格、中间一大片空」，比侧栏里难看得多。
        // 把内容收窄居中，行宽维持在侧栏那个量级。
        .moreGems {
          .gems-balance-card,
          .gem-rows,
          .gems-rule {
            max-width: 520px;
            margin-inline: auto;
          }
        }
      }

      @media (max-width: 767px) {
        .store-main-layout {
          margin-top: 0;
          padding: 0 0 24px;
          overflow: hidden;
        }

        // 窄屏：两个 tab 铺满、字号收一档
        .store-tabs {
          width: calc(100% - 24px);
          margin: 1.2vw auto 16px;

          .store-tab {
            flex: 1;
            min-width: 0;
            padding: 0 12px;
            font-size: 15px;
          }
        }

        .gems-balance-card {
          margin: 0 12px 16px;
          padding: 16px 18px;

          // 手机上单行排不下：30px 的数字 + 标签 + 单位挤一行很局促，
          // 改成标签独占一行、数字和单位换到第二行。flex-wrap + 标签 width:100%，
          // 不用改模板结构。
          .balance-text {
            flex-wrap: wrap;
            gap: 2px 10px;

            .balance-label { width: 100%; }
            .balance-value { font-size: 30px; }
          }
        }

        .top-menu {
          display: none;
        }

        .aiChat {
          padding: 12px 0 0;
          border-radius: 0;

          .panel-title { font-size: 20px; }

          .tier-tabs {
            margin-bottom: 16px;

            .tier-tab { font-size: 15px; }
          }

          // 手机上 4 列对比表放不下。这里收成「权益 + 当前档位」两列 ——
          // 档位标签就在表格正上方，「点档位 → 看该档」是一次手势，
          // 比横向滚动 + sticky 首列省事，也避开横滑容器和整页竖滚的滚动条冲突。
          // 另两档只是隐藏，DOM 仍在，桌面端照样是完整对比表。
          .benefit-table {
            .benefit-head,
            .benefit-row {
              grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
            }

            .benefit-cell { padding: 8px 6px; }
            .benefit-row { font-size: 14px; }

            .benefit-col {
              display: none;

              // 必须是 flex 不能写 block —— 桌面端把 .benefit-col 改成了 flex 容器
              // （值 + ↑ 要一起居中），这里覆盖 display 时得跟着改，否则箭头会掉到下一行。
              &.is-active { display: flex; }
            }
          }

          .period-cards { gap: 8px; }

          .period-card {
            padding: 14px 8px;
            border-radius: 14px;

            .period-badge {
              font-size: 10px;
              padding: 2px 6px;
            }

            .period-name { font-size: 13px; }
            .period-per-week { font-size: 20px; }

            // ru / it 的单价后缀比中文长得多，窄卡里必须能折行
            .period-total {
              font-size: 11px;
              white-space: normal;
              overflow-wrap: anywhere;
            }

            .period-btn { font-size: 13px; }
            .period-note { font-size: 11px; }
          }
        }

        .moreGems {
          padding: 12px;

          .panel-title { font-size: 20px; }

          .gem-row {
            gap: 8px;
            padding: 10px 12px;

            &.has-bonus {
              padding-top: 32px;
            }
          }

          .gem-row-img {
            margin-right: 13px;
            width: 33px;
            height: 60px;

            img {
              margin-top: 15px;
              width: 33px;
              height: 40px;
            }

            &.is-gems-sprite img {
              width: 106px;
              max-width: none;
            }
          }

          .gem-row-tag {
            padding: 4px 20px 4px 10px;
            font-size: 13px;
          }

          .gem-row-count { font-size: 16px; }
          .gem-row-note { font-size: 10px; }
          .gem-row-base { font-size: 11px; }
          .gem-row-price { font-size: 17px; }
          .gem-row-bonus { font-size: 11px; }
          .gems-rule-line { font-size: 13px; }
        }
      }
    }
  }
</style>

<!--
  购买确认框的深色主题。
  这段**故意不写 scoped** —— ElMessageBox 是 teleport 到 body 的，
  .vue 的 scoped 属性选择器根本够不到它。所有规则都收在 .store-confirm-box 这个
  customClass 下，不会污染别处；也只有真的点过钻石才会加载。
  accent 用硬编码的紫色而不是 var(--store-accent)：那个变量定义在 .store-page 上，
  弹窗不在那棵子树里，取不到。
-->
<style lang="scss">
.store-confirm-box {
  padding: 22px 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  background-color: #1d1d29;
  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.85);

  .el-message-box__header {
    padding: 0 0 10px;
  }

  .el-message-box__title {
    color: #fff;
    font-size: 18px;
    font-weight: 700;
  }

  .el-message-box__headerbtn {
    top: 16px;
    right: 16px;

    .el-message-box__close {
      color: rgba(255, 255, 255, 0.55);

      &:hover {
        color: #fff;
      }
    }
  }

  .el-message-box__content {
    padding: 0;
    color: rgba(255, 255, 255, 0.72);
    font-size: 15px;
  }

  // 那个橙色感叹号图标在深底上很突兀，这一处不需要它
  .el-message-box__status {
    display: none;
  }

  .el-message-box__message {
    padding: 0;
  }

  .el-message-box__btns {
    padding: 20px 0 0;
    gap: 10px;
  }

  // 两个按钮样式统一按深色重写，避免再去猜 element-plus 那串 --el-button-* 变量名
  .el-button {
    min-width: 96px;
    padding: 10px 18px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 10px;
    background-color: transparent;
    color: rgba(255, 255, 255, 0.85);
    font-weight: 600;

    &:hover,
    &:focus {
      border-color: rgba(255, 255, 255, 0.3);
      background-color: rgba(255, 255, 255, 0.06);
      color: #fff;
    }

    &.el-button--primary {
      border-color: transparent;
      background: linear-gradient(93.06deg, #8b5cf6 0%, #6d4bff 100%);
      color: #fff;

      &:hover,
      &:focus {
        background: linear-gradient(93.06deg, #9d70ff 0%, #7d5cff 100%);
        color: #fff;
      }
    }
  }
}
</style>
