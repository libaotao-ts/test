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
        :class="{ 'is-stacked': isStacked }"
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
        <section v-show="activeTab === 'subscribe'" class="tab-panel aiChat">
          <div class="plan-panel">
            <!-- 档位切换。指示器是独立的 span，放在按钮外层，
                 否则会被按钮自己的背景盖住；位移用 transform 而不是 left，避免移动端重排。 -->
            <div class="tier-tabs" role="tablist">
              <span
                class="tier-indicator"
                :style="{ '--tier-index': selectedTierIndex }"
                aria-hidden="true"
              ></span>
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
                </div>
              </div>
            </div>

            <!-- 计费周期。三张必须同时可见才能对比，所以窄屏也保持三列 -->
            <div class="period-cards">
              <article
                v-for="card in periodCards"
                :key="card.key"
                class="period-card"
                :class="{ selected: selectedPeriod === card.key, 'is-disabled': card.disabled }"
                :style="{ '--tier-color': card.highlightColor || activeHighlightColor }"
                @click="selectedPeriod = card.key"
              >
                <span v-if="card.badge" class="period-badge">{{ card.badge }}</span>
                <div class="period-name">{{ card.name }}</div>
                <div class="period-price">{{ card.price }}</div>
                <div class="period-weekly">{{ card.duration }}</div>
                <div v-if="card.note" class="period-note">{{ card.note }}</div>
              </article>
            </div>

            <button type="button" class="cta-btn" @click="handleEnjoyNowClick">
              <span class="cta-label">{{ ctaLabel }}</span>
            </button>
          </div>
        </section>

        <!-- tab2：获取更多宝石 -->
        <section v-show="activeTab === 'gems'" class="tab-panel moreGems">
          <!-- 余额卡片 -->
          <div class="gems-balance-card">
            <img class="balance-gem-icon" src="@/assets/pic/coinsIcn.png" alt="" />
            <div class="balance-text">
              <span class="balance-label">{{ t('subscribe.balanceLabel') }}</span>
              <span class="balance-value">{{ user?.gems || 0 }}</span>
              <span class="balance-unit">{{ t('gems.gemsUnit') }}</span>
            </div>
          </div>

          <div class="gems-columns">
            <div class="gems-main-col">
              <div class="gems-title">{{ t('store.getMoreGems') }}</div>
              <div class="gems-grid">
                <div
                  v-for="(item, index) in gemPacks"
                  :key="item.name"
                  class="gem-card"
                  :class="{
                    selected: !isBelow && selectedGem === index,
                    // 有赠送角标的卡片要留出顶部空间，否则角标会压住居中的宝石数量
                    'has-tag': item.data.showBonus
                  }"
                  @click="isBelow ? handleGemClick(index) : selectedGem = index"
                >
                  <!-- 赠送标签：显不显示由配置的 showBonus 决定 -->
                  <div
                    v-if="item.data.showBonus"
                    class="gem-tag"
                  >
                    <span class="gem-tag-text">+{{ bonusText(item.data.bonus) }}</span>
                    <img class="gem-tag-icon" src="@/assets/images/subscribe/gem3.png" alt="" />
                  </div>
                  <!-- 订阅的「储值额外宝石」加成。赠送角标在左上，这个放右上，互不打架 -->
                  <div v-if="topupBonus" class="gem-tag-topup">+{{ topupBonus }}</div>
                  <div class="gem-content">
                    <div class="gem-info-left">
                      <div class="gem-count">
                        x{{ gemFinalTotal(item) }}
                        <span class="gem-unit">{{ t('gems.gemsUnit') }}</span>
                      </div>
                      <!-- 订阅加成的小字：写清算式，让上面那个数对得上 -->
                      <div class="gem-topup-note" v-if="topupPercent">
                        {{ gemTotal(item) }} × (1+{{ topupBonus }})
                      </div>
                      <!-- 划线的是基础数量，和赠送一起构成上面那个总数 -->
                      <div class="gem-original-price" v-if="item.data.showBonus">
                        <s>{{ item.data.gemCount }} {{ t('gems.gemsUnit') }}</s>
                      </div>
                    </div>
                    <!-- 图片名由配置给，缺图时 gemImage 会退回默认图（见脚本里的说明） -->
                    <img class="gem-img" :src="gemImage(item)" alt="" />
                  </div>
                  <!-- 价格条本身就是下单按钮：点哪一档就买哪一档。
                       不再需要「先选中、再点下面的立即充值」两步。
                       @click.stop 是为了不让它顺带触发外层的「选中卡片」。 -->
                  <div
                    class="gem-price-bar"
                    :class="{ active: isBelow || selectedGem === index }"
                    role="button"
                    :aria-label="`${item.data.price}`"
                    @click.stop="handleGemClick(index)"
                  >{{ item.data.price }}</div>
                </div>
              </div>
            </div>

            <!-- 设计稿这里是「赚取任务栏」（签到/分享/邀请），暂不做。
                 右列先放原有的兑换规则说明，保持信息不丢；不需要就删掉这个 aside。 -->
            <aside class="gems-side-col">
              <div class="gems-info-row">
                <div class="gems-info-tag gems-info-tag-small" v-html="isBelow ? t('store.tradeRule.gemToMessage') : t('store.tradeRule.gemToMessage').replace('=', '<br/>=')"></div>
                <div class="gems-info-tag" v-html="isBelow ? t('store.tradeRule.gemsForPhoto') : t('store.tradeRule.gemsForPhoto').replace('=', '<br/>=')"></div>
                <div class="gems-info-tag" v-html="isBelow ? t('store.tradeRule.createAIVideos') : t('store.tradeRule.createAIVideos').replace(/ /, '<br/>')"></div>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import Good from '@/components/Good.vue'
import TopMessage from '@/components/mine/top-message.vue'
import { config } from '@/config/data.ts' //引入订阅数据
import { useSetFontSize } from '@/hook/useSetFontSize'
import { settingStore as useSettingStore } from '@/store/notPresist'
import { getStoreSetting, getNewUserEntitlements } from '@/utils/api'
import {
  ensureSubscriptionsConfig,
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
import { safeBackNavigate } from '@/utils/navigation-back'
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
const { t } = useI18n()

const router = useRouter()
const route = useRoute()
const isBelow = useMediaQuery('(max-width: 767px)')
const settingStore = useSettingStore()
const selectedGem = ref(0)

// ---- 订阅套餐：档位（基本/高级/精英）× 周期（每周/每月/年缴）= 9 种组合 ----
// 权益、价格、首购价、主题色全部由 remote 接口的 subscriptions_config 下发。
const subscriptionsConfig = ref(null)
// 新版钻石档位。挂在 purchase_config 下面（不是顶层），2026-10 起才下发；
// 没下发时 gemPacks 会回退到旧的 config.GEM_SETMEAL，页面不会空。
const gemsConfig = ref(null)

// 首购资格。该字段名以后端为准；样例返回里暂时没有这一项，
// 缺失或接口失败一律按「非首购」处理（对齐仓库既有的 fail-closed 基调，绝不会显示错价）。
const FIRST_SUBSCRIPTION_ENTITLEMENT = 'can_buy_first_subscription'
const canBuyFirstSubscription = ref(false)

const TIER_KEYS = ['basic', 'premium', 'elite']
const PERIOD_KEYS = ['weekly', 'monthly', 'yearly']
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

// 卡片下方那行「折算价」。配置里的 durationPrice / firstDurationPrice 是**折算到每周**的
// （形如 $2.31/Week，九档全是 /Week），但原文是英文；这里只取里面的金额，
// 后缀统一换成按语言本地化的「/週」。
//
// 注意不能用当前周期（/月、/年）当后缀 —— 那会把周价标成月价/年价，
// 数字和单位就对不上了（之前 $2.31/Week 被渲染成 $2.31/mo 就是这个原因）。
// 万一以后后端换了周期单位，就原样展示，不张冠李戴。
const durationText = (raw) => {
  const text = String(raw ?? '').replace(/<\/?highlight>/g, '').trim()
  if (!text) return ''
  const weekly = /^(.+?)\s*\/\s*week$/i.exec(text)
  return weekly ? `${weekly[1]}${localText('store.plan.per.weekly', '')}` : text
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

// Responsive layout
const layoutMode = ref('desktop') // 'desktop' | 'tablet' | 'stacked' | 'mobile'

// 断点必须与 <style> 里的 media query 保持一致,否则会出现样式叠加冲突:
//   ≤767px → mobile(@media max-width:767px)
//   768–899px → stacked(.is-stacked 类)
//   900–1023px → tablet(@media 900–1023px)
//   ≥1024px → desktop(@media min-width:1024px)
const updateLayout = () => {
  const width = window.innerWidth
  if (width < 768) {
    layoutMode.value = 'mobile'
  } else if (width < 900) {
    layoutMode.value = 'stacked'
  } else if (width < 1024) {
    layoutMode.value = 'tablet'
  } else {
    layoutMode.value = 'desktop'
  }
}

const isStacked = computed(() => layoutMode.value === 'stacked')

// 周期判定：productId 的后缀最可靠（basic.weekly → weekly），
// 退回 name 里的关键字（BasicMonthSetmeal → month，注意不是 monthly）。
const resolvePeriodKey = (setmeal) => {
  const productId = readField(setmeal, 'productId')
  const suffix = typeof productId === 'string' ? productId.split('.').pop() : ''
  if (PERIOD_KEYS.includes(suffix)) return suffix
  const name = String(readField(setmeal, 'name') || '').toLowerCase()
  return PERIOD_KEYS.find((key) => name.includes(key === 'monthly' ? 'month' : key)) || ''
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

// 档位指示器的选中下标，靠它做 translateX
const selectedTierIndex = computed(() => {
  const index = tierTabs.value.findIndex((item) => item.key === selectedTier.value)
  return index < 0 ? 0 : index
})

// 当前档位的 3 条套餐。顺序沿用远程数组顺序（weekly → monthly → yearly，与设计稿一致）；
// 远程另给了 index 字段，要改排序改这里一行即可。
const tierSetmeals = computed(() => {
  const list = subscriptionsConfig.value?.[TIER_CONFIG_KEY[selectedTier.value]]
  return Array.isArray(list) ? list : []
})

// 某档在指定周期下的那一条
const setmealFor = (tierKey, periodKey) => {
  const list = subscriptionsConfig.value?.[TIER_CONFIG_KEY[tierKey]]
  if (!Array.isArray(list)) return null
  return list.find((item) => resolvePeriodKey(item) === periodKey) ?? null
}

const activeSetmeal = computed(() => setmealFor(selectedTier.value, selectedPeriod.value))

// 权益对比表。base_rights 是 12 行全量清单，但各档的 rights 只有 6 行 ——
// 剩下 6 行标了 fixed: true、三档共用，值直接取 base_rights 里的。两张表必须合起来看。
const benefitRows = computed(() => {
  const baseRights = subscriptionsConfig.value?.base_rights
  if (!Array.isArray(baseRights)) return []
  return baseRights.map((right) => {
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
        return { tier, ...formatCell(fixed ? fixedValue : readField(match, 'value')) }
      })
    }
  })
})

// 远程的 price_note / first_price_note 是整句中文（还带 <highlight> 标记）。
// 和权益标题同理：这里按形态映射到本地 key，远程只负责判断「这一档有没有这条说明」。
const noteText = (noteRaw, { firstPrice, price, periodKey }) => {
  const raw = String(noteRaw ?? '').trim()
  if (!raw) return ''
  const key = firstPrice ? 'store.plan.note.first' : 'store.plan.note.bestValue'
  const translated = firstPrice
    ? t(key, {
      unit: localText(`store.plan.unit.${periodKey}`, ''),
      firstPrice,
      price,
      per: localText(`store.plan.per.${periodKey}`, '')
    })
    : t(key, { price, per: localText(`store.plan.per.${periodKey}`, '') })
  return translated === key ? raw.replace(/<\/?highlight>/g, '') : translated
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
  tierSetmeals.value.map((setmeal) => {
    const periodKey = resolvePeriodKey(setmeal)
    const firstPrice = readField(setmeal, 'firstPrice')
    const price = readField(setmeal, 'price')
    // 首购价只在「有资格 + 该周期确实配了首购价」时才用。
    // 年缴三档的 firstPrice 都是空串，所以即便有资格也照常走正常价。
    const useFirst = canBuyFirstSubscription.value && Boolean(firstPrice)
    const durationRaw = useFirst
      ? readField(setmeal, 'firstDurationPrice')
      : readField(setmeal, 'durationPrice')
    return {
      key: periodKey,
      name: localText(`store.plan.period.${periodKey}`, readField(setmeal, 'title')),
      price: (useFirst ? firstPrice : price) || '',
      duration: durationText(durationRaw),
      note: noteText(useFirst ? readField(setmeal, 'first_price_note') : readField(setmeal, 'price_note'), {
        firstPrice: useFirst ? firstPrice : '',
        price,
        periodKey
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

const ctaLabel = computed(() => localText('store.plan.cta', readField(activeSetmeal.value, 'upgradeTitle')))

const handleEnjoyNowClick = async () => {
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
    if (pendingPaymentWindow && !pendingPaymentWindow.closed) {
      pendingPaymentWindow.close()
    }
    console.error(err)
    ElMessage({ showClose: true, message: t('subscribe.failedPurchaseSubscription'), type: 'error' })
  } finally {
    Loading.close()
  }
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

// 把 purchase_config.gems_config 的一条（扁平字段：price / gemCount / gemAdd /
// gemImgSrc / imagesNum / isHot / productId）归一化成卡片模板一直在用的
// GEM_SETMEAL 形状（{ name, data, interact_data }），这样模板和 handleGemClick 都不用改。
// 两个字段名对不上：新版的 gemAdd 就是旧版的 bonus（都表示「额外赠送」），空串表示没赠送。
const normalizeGemPack = (pack) => {
  const gemAdd = String(readField(pack, 'gemAdd') ?? '').trim()
  const productId = readField(pack, 'productId') || readField(pack, 'name')
  return {
    name: readField(pack, 'name') || productId,
    data: {
      price: readField(pack, 'price') || '',
      gemCount: readField(pack, 'gemCount') || '0',
      bonus: gemAdd,
      showBonus: Boolean(gemAdd),
      isHot: readField(pack, 'isHot') === true,
      gemImgSrc: readField(pack, 'gemImgSrc') || '',
      imagesNum: readField(pack, 'imagesNum') || ''
    },
    interact_data: {
      // 配置里给的是短名（pack1），支付系统认的是 com.aismart.webchat.pack1
      setmealId: toPayProductId(productId)
    }
  }
}

const gemPacks = computed(() => {
  const fromRemote = gemsConfig.value
  return Array.isArray(fromRemote) && fromRemote.length
    ? fromRemote.map(normalizeGemPack)
    : config.GEM_SETMEAL.list
})

// gems_config 里指的图片（subscribe/less_gem.png、new-subscribe/…、profile/…）
// 现在仓库里一张都没有，直接 require 会抛 "Cannot find module" 把整张卡搞白。
// 先用 require.context 查一遍，缺图就退回原来的宝石图，资源补齐后自动生效。
// 注意用相对路径：require.context 不吃 @ 别名。
const gemImageCtx = require.context('../../assets/images', true, /\.(png|webp|jpg)$/)
const FALLBACK_GEM_IMG = 'subscribe/multi_gems1.webp'
const gemImage = (item) => {
  const src = String(item?.data?.gemImgSrc || '').replace(/^\/+/, '')
  const key = `./${src}`
  if (src && gemImageCtx.keys().includes(key)) return gemImageCtx(key)
  return gemImageCtx.keys().includes(`./${FALLBACK_GEM_IMG}`) ? gemImageCtx(`./${FALLBACK_GEM_IMG}`) : ''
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

const handleGemClick = async (index) => {
  const gemSetmeal = gemPacks.value[index]
  if (!gemSetmeal?.interact_data?.setmealId) return

  if (!user.value?.user_id) {
    ElMessage({ showClose: true, message: t('subscribe.pleaseLoginFirst'), type: 'warning' })
    return
  }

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
  makeSetmealHasPowerItems()
  // 配置和首购资格互不依赖，并行拉；default_product 的解析在 storeSetting 内部完成
  await Promise.all([storeSetting(), loadSubscriptionEntitlement()])
  logEvent('view_store_page', {
    payment_method: config.PAYMENT_SWITCH.method,
    place: 'store_page'
  })
  ga4ViewItemList('store', 'Store')
  updateLayout()
  window.addEventListener('resize', updateLayout)
})

onUnmounted(() => {
  syncPageScrollbarClass(false)
  window.removeEventListener('resize', updateLayout)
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
    const res = await getStoreSetting()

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
    // 新版钻石档位挂在 purchase_config 下面（不是顶层）
    gemsConfig.value = res?.purchase_config?.gems_config ?? null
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
// 初始选中项取远程的 default_product（形如 elite.yearly），解析不了就用页面默认值。
const applyDefaultSelection = () => {
  const preset = readField(subscriptionsConfig.value?.subscription_ui_config, 'default_product')
  if (typeof preset !== 'string' || !preset.includes('.')) return
  const [tier, period] = preset.split('.')
  if (TIER_KEYS.includes(tier)) selectedTier.value = tier
  if (PERIOD_KEYS.includes(period)) selectedPeriod.value = period
}

// 首购资格。失败或字段缺失一律按「非首购」处理，绝不沿用上一次的结果
// （换号后不能带着上个账号的资格，对齐 /v3/ai/entitlements 的既有语义）。
const loadSubscriptionEntitlement = async() => {
  if (!user.value?.user_id) {
    canBuyFirstSubscription.value = false
    return
  }
  try {
    const res = await getNewUserEntitlements({ userId: user.value.user_id })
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

const handleTaskCenterClick = () => {
  settingStore.showBenefits = true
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

      .logo {
        height: 48px;
        position: fixed;
        top: 0;
        left: 60px;
        z-index: 99;

        display: flex;
        align-items: center;

        .logo-icon {
          width: 40px;
          height: 40px;
        }

        .logo-text {
          width: 80px;
          height: 40px;
        }
      }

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

      // 改成 tab 结构后不再左右分栏：整页单列，两个面板各自排版
      .store-main-layout {
        width: 100%;
        max-width: 1380px;
        margin: 0 auto;
        padding: 0 20px 24px;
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
        margin-top: 6px;
        padding: 0 8px 0 0;

        .plan-panel {
          max-width: 1020px;
          margin: 0 auto;
        }

        // ---------- 档位切换（基本 / 高级 / 精英） ----------
        // 它下面还压着页面级的 .store-tabs（订阅 / 获取更多宝石），两个都是胶囊形。
        // 这里刻意做得更大、选中态用实心档位色，免得看上去像「四个 tab 分成两组」。
        .tier-tabs {
          position: relative;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          width: min(100%, 420px);
          margin: 4px auto 20px;
          padding: 4px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.05);

          // 指示器必须是独立的 span 且放在按钮外层，否则会被按钮自己的背景盖住。
          //
          // 这里用逻辑属性 inset-inline-start，而不是 left + translateX：
          // 阿拉伯语下 <html dir="rtl">（见 router/index.js 的 getDocumentDirection）会让
          // grid 的列序左右翻转——Basic 跑最右、Elite 跑最左——但物理 left 仍停在最左边，
          // translateX 也只会往右走，指示器就整个落到对面的档位上（点 Basic 高亮 Elite）。
          // 逻辑属性在 LTR / RTL 下都对，不需要为阿拉伯语单独写一套规则。
          // 代价是过渡的是布局属性而非合成层的 transform，但这只是个三格胶囊，
          // 且只在点击时触发，实际开销可以忽略。
          .tier-indicator {
            position: absolute;
            top: 4px;
            bottom: 4px;
            inset-inline-start: calc(4px + var(--tier-index, 0) * (100% - 8px) / 3);
            width: calc((100% - 8px) / 3);
            border-radius: 999px 999px 999px 999px / 999px 999px 999px 999px;
            background: var(--tier-color, var(--store-accent));
            transition: inset-inline-start 0.28s cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
          }

          .tier-tab {
            position: relative;
            z-index: 1;
            height: 38px;
            border: none;
            border-radius: 999px;
            background: transparent;
            color: var(--store-muted);
            font-size: 16px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
            transition: color 0.2s ease;

            @media (hover: hover) {
              &:hover {
                color: #fff;
              }
            }

            &.active {
              color: #11101a;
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

          // 单元格里的值全是数值型（30k / 10% / ∞），同样按 LTR 单向渲染，
          // 免得阿拉伯语下和相邻的符号被 bidi 拆开重排
          .cell-text {
            direction: ltr;
            unicode-bidi: isolate;
          }

          .cell-check {
            color: var(--tier-color, var(--store-accent));
            font-size: 17px;
          }

          .cell-cross {
            color: rgba(255, 255, 255, 0.28);
            font-size: 15px;
          }
        }

        // ---------- 计费周期卡 ----------
        // 三张必须同时可见才能左右对比，所以窄屏也保持三列
        //
        // 下面的 .period-badge / .period-price / .period-weekly 都写了
        // `direction: ltr; unicode-bidi: isolate`：这几处是「数字 + 拉丁单位」的混排
        // （$1.92/yr、60% off、$99.99），阿拉伯语下会被 bidi 算法重排成 yr/$1.92、off 60%。
        // 它们本质是数值，按 LTR 单向渲染才对。别把这两行加到会翻译成阿拉伯语的文案节点上
        // （.period-name / .period-note / .cta-label 都保持自然方向）。
        .period-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(8px, 2vw, 24px);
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
          background: rgba(255, 255, 255, 0.05);
          box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
          cursor: pointer;
          transition: box-shadow 0.2s ease, transform 0.2s ease;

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
          }

          .period-name {
            font-size: 15px;
            font-weight: 600;
            color: #fff;
          }

          .period-price {
            font-size: 24px;
            font-weight: 700;
            line-height: 1.2;
            color: #fff;
            direction: ltr;
            unicode-bidi: isolate;
          }

          // 单价后缀在 ru / it 下远长于中文（$0.77/неделя），必须允许折行
          .period-weekly {
            font-size: 13px;
            color: rgba(255, 255, 255, 0.6);
            text-align: center;
            white-space: normal;
            overflow-wrap: anywhere;
            direction: ltr;
            unicode-bidi: isolate;
          }

          .period-note {
            margin-top: 4px;
            font-size: 12px;
            line-height: 1.3;
            color: rgba(255, 255, 255, 0.45);
            text-align: center;
            overflow-wrap: anywhere;
          }
        }

        .cta-btn {
          display: block;
          width: 100%;
          padding: 15px 24px;
          border: none;
          border-radius: 999px;
          background: linear-gradient(180deg, #ffffff 0%, #eceaff 100%);
          cursor: pointer;
          transition: filter 0.2s ease, transform 0.2s ease;

          @media (hover: hover) {
            &:hover {
              filter: brightness(0.96);
              transform: translateY(-2px);
            }
          }

          // 设计稿是浅底 + 渐变字：渐变打在文字上，按钮底色保持浅色
          .cta-label {
            font-size: 19px;
            font-weight: 700;
            color: transparent;
            background: linear-gradient(93.06deg, #7b5cff 0.21%, #ff2d78 98.89%);
            background-clip: text;
            -webkit-background-clip: text;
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

        // ---- 左：宝石礼包 / 右：留白（现放兑换规则说明）----
        .gems-columns {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }

        .gems-main-col {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .gems-side-col {
          min-width: 0;
        }

        .gems-title {
          font-size: 30px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 12px;
          text-align: center;
        }

        .gems-grid {
          display: grid;
          // 设计稿是 3 列 × 2 行
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-template-rows: repeat(2, 1fr);
          gap: 12px;
          width: 96%;
          // 整组收窄并居中：不限宽的话，大屏下每张卡会被拉到 400px 左右，
          // 里面只有一张宝石图 + 数量 + 价格，显得又宽又空。
          max-width: 720px;
          margin: 0 auto;
        }

        .gem-card {
          position: relative;
          background-color: #1a1016;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          transition: transform 0.2s;
          border: 2px solid #33202b;
          min-width: 0;
          min-height: 120px;

          &:hover {
            transform: translateY(-2px);
          }

          &.selected {
            // 关键：保留 2px 边框本身，只换「画法」。
            // 角标是绝对定位的，基准是卡片的**内边距盒** —— 原来把 border 换成 padding，
            // 基准就外移 2px，点击选中时角标会跟着往下右跳。这里用「双层背景」
            // （内层铺满 padding-box、外层在 border-box 显色）拿到同样的渐变描边，
            // 但边框宽度不变，基准稳定，角标不会再动。
            border: 2px solid transparent;
            background:
              linear-gradient(#170d13, #170d13) padding-box,
              linear-gradient(to right, var(--store-accent), var(--store-accent-soft)) border-box;

            .gem-content {
              background:
            linear-gradient(100deg, rgba(139, 92, 246, 0.22), rgba(139, 92, 246, 0) 62%),
            #170d13;
              // background-color: #1a1016;
              border-radius: 8px 8px 0 0;
            }

            .gem-price-bar {
              background-color: var(--store-accent);
              border-radius: 0 0 8px 8px;
            }
          }

          // 有赠送角标的卡片：把内容整体下移，避开左上角那个角标。
          // 一定要改「内容」的 padding，不能改卡片的 —— 卡片的 padding 被选中态
          // 拿去当 2px 描边用了（.gem-card.selected { padding: 2px }），
          // 改它会把这圈描边在顶部撑成一条很宽的紫色带。
          &.has-tag .gem-content {
            padding-top: 30px;
          }

          .gem-tag {
            position: absolute;
            top: -18px;
            left: -12px;
            background: url('@/assets/images/subscribe/gem-bonus-tag.png') no-repeat center / contain;
            color: #333333;
            font-size: 13px;
            font-weight: 700;
            // 原来 20px 28px 20px 22px：卡片收窄到 ~230px 后角标会压住内容，收小一档
            padding: 14px 20px 14px 16px;
            // 定宽 + 内容居中：旗子背景是 contain 居中等比缩放的，盒子宽度跟着文字长度
            // 变（+100 短、+8000 长）时，图片缩放/居中结果就不同，看起来像没对齐。
            // 用 em 让它在移动端（字号更小）自动跟着缩。
            min-width: 7em;
            justify-content: center;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: 4px;

            .gem-tag-text {
              line-height: 1;
            }

            .gem-tag-icon {
              width: 16px;
              height: 16px;
              object-fit: contain;
            }
          }

          // 订阅的「储值额外宝石」加成，右上角一枚小胶囊。
          // 用档位色（和订阅 tab 的选中列、周期卡描边同一套变量），
          // 切档时这里也跟着变，一眼能看出「这个加成来自哪个档位」。
          .gem-tag-topup {
            position: absolute;
            top: -8px;
            right: -6px;
            z-index: 2;
            padding: 4px 9px;
            border-radius: 999px;
            background: var(--tier-color-soft, rgba(255, 255, 255, 0.12));
            box-shadow: inset 0 0 0 1px var(--tier-color-edge, rgba(255, 255, 255, 0.24));
            color: #fff;
            font-size: 12px;
            font-weight: 700;
            line-height: 1;
            white-space: nowrap;
            pointer-events: none;
          }

          .gem-content {
            // 撑满卡片剩余高度：网格行是等高的，内容少的那几档（比如没赠送角标的）
            // 会在内容与价格条之间留一段空白 —— 选中时那里会露出卡片的紫色底，
            // 看起来像一条很宽的紫边。撑满之后这块由内容自己的底色覆盖。
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            // 原来是 34px，卡片变窄后这个间距会把「数量」和「宝石图」撑得很散
            gap: 10px;
            padding: 12px 8px;
            width: 100%;
            min-width: 0;
          }

          .gem-info-left {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            padding-top: 8px;
            min-width: 0;
            flex-shrink: 1;
          }

          .gem-count {
            font-size: clamp(14px, 1.3vw, 18px);
            font-weight: 800;
            color: #ffffff;

            .gem-unit {
              font-weight: 300;
            }
          }

          .gem-original-price {
            font-size: 12px;
            color: #999999;
          }

          // 订阅加成的小字算式（600 × (1+20%)）。用档位色，和右上角标、上方的总数呼应；
          // 比划线的原始数量更亮一点，免得和「基础数量」那行混成一片。
          .gem-topup-note {
            font-size: 11px;
            line-height: 1.3;
            color: var(--tier-color, #ffffff);
            opacity: 0.85;
            white-space: nowrap;
          }

          .gem-img {
            width: clamp(48px, 5vw, 88px);
            height: clamp(48px, 5vw, 88px);
            object-fit: contain;
            flex-shrink: 0;
          }

          .gem-price-bar {
            width: 100%;
            // 浅紫 → 浅粉的渐变底。底色是浅色，所以文字必须用深色，
            // 否则白字压在这个渐变上几乎看不见。
            background: linear-gradient(135deg, #C4B5FD, #FBCFE8);
            padding: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
            color: #2a1a24;
            transition: background 0.2s, transform 0.2s;
            border-radius: 0 0 8px 8px;
            margin-top: auto;
            // 价格条现在就是下单按钮，要给一点可点的暗示
            cursor: pointer;

            @media (hover: hover) {
              &:hover {
                background: linear-gradient(135deg, #D8CCFF, #FFE3F0);
              }
            }

            // 选中态：同一渐变提亮一档（卡片本身还有一圈紫色描边，两者叠加够明显）
            &.active {
              background: linear-gradient(135deg, #D8CCFF, #FFE3F0);
              color: #2a1a24;
            }
          }
        }

        .gems-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin:10px auto 0;
          width: 96%;
        }

        .gems-info-tag {
          background-color: #170d13;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 8px;
          padding: 6px 10px;
          color: var(--store-muted);
          font-size: 14px;
          text-align: center;
          white-space: normal;
          word-break: break-word;
          flex: 1;
        }

        .gems-info-tag-small {
          flex: 0.6;
        }

      }

      .go-back-btn {
        position: absolute;
        top: 10px;
        right: 100px;
      }

      @media (min-width: 1024px) {
        .store-main-layout {
          max-width: 100%;
          margin-top: 0;
        }

      
        .moreGems .gems-columns {
          margin: 0 auto;
          width:68vw;
          grid-template-columns: minmax(0, 2fr) ;
          align-items: start;
        }

        .moreGems {
          .gems-grid .gem-card:nth-child(1) .gem-tag,
          .gems-grid .gem-card:nth-child(3) .gem-tag {
            top: -20px;
          }

          .gems-grid .gem-card:nth-child(5) .gem-tag,
          .gems-grid .gem-card:nth-child(6) .gem-tag {
            top: -20px;
          }
        }
      }

      @media (min-width: 900px) and (max-width: 1023px) {
        .store-main-layout {
          max-width: 100%;
          margin-top: 0;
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

          // 手机上单行排不下：34px 的数字 + 标签 + 单位挤在一行会很局促。
          // 改成设计稿那种两行 —— 标签独占一行，数字和单位换到第二行。
          // 用 flex-wrap + 标签 width:100% 实现，不用改模板结构。
          .balance-text {
            flex-wrap: wrap;
            gap: 2px 10px;

            .balance-label {
              width: 100%;
            }

            .balance-value {
              font-size: 30px;
            }
          }
        }

        .top-menu {
          display: none;
        }

        .aiChat {
          padding: 0;

          .tier-tabs {
            width: calc(100% - 24px);
            margin-bottom: 16px;

            .tier-tab {
              font-size: 15px;
            }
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

            .benefit-cell {
              padding: 8px 6px;
            }

            .benefit-row {
              font-size: 14px;
            }

            .benefit-col {
              display: none;

              &.is-active {
                display: block;
              }
            }
          }

          .period-cards {
            gap: 8px;
          }

          .period-card {
            padding: 14px 6px;
            border-radius: 14px;

            .period-badge {
              font-size: 10px;
              padding: 2px 6px;
            }

            .period-name {
              font-size: 13px;
            }

            .period-price {
              font-size: 18px;
            }

            // ru / it 的单价后缀比中文长得多，窄卡里必须能折行
            .period-weekly {
              font-size: 11px;
              line-height: 1.2;
            }

            .period-note {
              font-size: 11px;
            }
          }

          .cta-btn {
            .cta-label {
              font-size: 17px;
            }
          }
        }

        .moreGems {
          .gems-title {
            font-size: 32px;
            word-break: break-word;
            line-height: 1.1;
            margin-bottom: 12px;
          }

          .gems-grid {
            gap: 10px;

            .gem-card:nth-child(1) .gem-tag,
            .gem-card:nth-child(3) .gem-tag {
              top: -10px;
            }
            .gem-card:nth-child(5) .gem-tag,
            .gem-card:nth-child(6) .gem-tag {
              top: -10px;
            }
          }

          .gem-card {
            min-height: 100px;
            border: 2px solid #33202b;
            padding: 0;

            .gem-content {
              padding: 8px 8px 8px 16px;
              gap: 2px;
              background-color: #1d1d29;
              border-radius: 8px 8px 0 0;
            }

            .gem-info-left {
              padding-top: 14px;
              padding-left: 0;
            }

            .gem-tag {
              padding: 10px 14px 10px 12px;
              font-size: 12px;
              top: -12px;
              left: -6px;

              .gem-tag-icon {
                width: 14px;
                height: 14px;
              }
            }

            .gem-count {
              font-size: 12px;
              white-space: nowrap;
            }

            .gem-original-price {
              font-size: 10px;
              margin-left: 0;
              white-space: nowrap;
            }

            .gem-unit {
              font-size: 10px;
            }

            .gem-img {
              width: 52px;
              height: 52px;
              margin-left: 0;
              margin-top: 6px;
            }

            .gem-price-bar,
            &.selected .gem-price-bar,
            .gem-price-bar.active {
              font-size: 14px !important;
              line-height: 1 !important;
              padding: 8px !important;
              border-radius: 0 0 6px 6px !important;
              background: linear-gradient(135deg, #C4B5FD, #FBCFE8) !important;
              color: #2a1a24 !important;
            }
          }

          .gems-info-row {
            gap: 8px;
            flex-wrap: wrap;
          }

          .gems-info-tag {
            font-size: 11px;
            padding: 6px 8px;
            word-break: break-word;
            overflow-wrap: break-word;
            flex: 1;
            min-height: 56px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .gems-info-tag-small {
            flex: 1;
          }

        }
      }
    }
  }
</style>
