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
      <div class="store-main-layout" :class="{ 'is-stacked': isStacked }">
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

        <!-- tab1：订阅套餐。数据与原对比表逐格对应，只是从「表格的列」改成「卡片的行」 -->
        <section v-show="activeTab === 'subscribe'" class="tab-panel aiChat">
          <div class="brand-header">
            <img src="@/assets/pic/crown.png" alt="crown" class="brand-crown" />
            <span class="brand-name">Soultalk</span>
            <div class="pro">Pro</div>
          </div>
          <div class="comparison-intro">
            {{ t('store.upgradeDesc') }}
          </div>
          <div class="plan-cards">
            <article
              v-for="(plan, index) in planCards"
              :key="plan.key"
              class="plan-card"
              :class="[`tint-${index + 1}`, { selected: selectedPlan === plan.key }]"
              @click="selectedPlan = plan.key"
            >
              <h3 class="plan-name">{{ plan.name }}</h3>
              <div class="plan-price">{{ plan.price }}</div>
              <div class="plan-weekly">{{ plan.weekly }}</div>
              <ul class="plan-features">
                <li
                  v-for="(feature, i) in plan.features"
                  :key="i"
                  :class="{ off: feature.value === 'cross' }"
                >
                  <span class="feature-mark">
                    <el-icon v-if="feature.value === 'check'"><Check /></el-icon>
                    <el-icon v-else-if="feature.value === 'cross'"><Close /></el-icon>
                    <span v-else class="feature-value">{{ feature.value }}</span>
                  </span>
                  <span class="feature-text">
                    <span class="white-text">{{ feature.label.keyword }}</span>
                    {{ feature.label.other }}
                  </span>
                </li>
              </ul>
              <button type="button" class="plan-btn" @click.stop="handlePlanBuy(plan.key)">
                {{ t('store.enjoyNow') }}
              </button>
            </article>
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
                  v-for="(item, index) in config.GEM_SETMEAL.list"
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
                  <div class="gem-content">
                    <div class="gem-info-left">
                      <div class="gem-count">
                        x{{ gemTotal(item) }}
                        <span class="gem-unit">{{ t('gems.gemsUnit') }}</span>
                      </div>
                      <!-- 划线的是基础数量，和赠送一起构成上面那个总数 -->
                      <div class="gem-original-price" v-if="item.data.showBonus">
                        <s>{{ item.data.gemCount }} {{ t('gems.gemsUnit') }}</s>
                      </div>
                    </div>
                    <!-- 图片名由配置给，走 webpack 静态 require（写法和 GemSetmealItem 一致） -->
                    <img
                      class="gem-img"
                      :src="require(`@/assets/images/${item.data.gemImgSrc}`)"
                      alt=""
                    />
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
import { getStoreSetting } from '@/utils/api'
import { logEvent } from '@/utils/logger'
import { ga4ViewItemList, ga4BeginCheckout } from '@/utils/ga4.ts'
import { createPayUrl, getCurrentPaymentMethod, openPendingPaymentWindow, navigateToPayment } from '@/utils/paymentRouter.ts'
import { safeBackNavigate } from '@/utils/navigation-back'
import { refreshGemsIfDirty } from '@/utils/gemsBalance'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { ElLoading, ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { computed, onActivated, onDeactivated, onMounted, onUnmounted, provide, ref } from 'vue'
import { Check, Close } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
provide('HotIcon', Good)

useSetFontSize()
const { t, locale } = useI18n()

const router = useRouter()
const route = useRoute()
const isBelow = useMediaQuery('(max-width: 767px)')
const settingStore = useSettingStore()
const selectedGem = ref(0)
const selectedPlan = ref('yearly')

// 顶部两个 tab（沿用仓库里 role-info.vue 的同页 tab 写法，不用 Bootstrap tab）
const activeTab = ref('subscribe')
const switchTab = (tab) => {
  if (activeTab.value === tab) return
  activeTab.value = tab
  logEvent(`click_store_tab_${tab}`, {})
}

const planSetmealMap = {
  yearly: 'YearSetmeal',
  semi: 'SemiannualSetmeal',
  month: 'MonthSetmeal'
}
// 配置里的套餐名 → 页面内部用的档位 key（selectedPlan / planSetmealMap 都用它）
const SETMEAL_PLAN_KEYS = {
  YearSetmeal: 'yearly',
  SemiannualSetmeal: 'semi',
  MonthSetmeal: 'month'
}
// 档位 → 标题的 i18n key（配置里的 data.title 是英文的 "Yearly/Monthly"，不本地化）
const PLAN_TITLE_I18N = {
  yearly: 'store.setmeal.yearly',
  semi: 'store.setmeal.semiannually',
  month: 'store.setmeal.monthly'
}
// 各档的权益取值，顺序对应下面 planRows 的 7 行。
// 这部分 remoteconfig 里没有（PREMIUM_SETMEAL 只有价格/周期），所以仍留在代码里。
const PLAN_FEATURE_VALUES = {
  yearly: ['check', '300', '200', 'check', 'check', 'check', 'check'],
  semi: ['check', '100', '100', 'cross', 'check', 'check', 'check'],
  month: ['check', 'cross', '10', 'cross', 'check', 'check', 'check']
}

const mainStore = useMainStore()
// 必须用 storeToRefs：mainStore.user 是靠「整体替换对象」更新的（store 里 this.user = res），
// 写成 const user = mainStore.user 只是取了一次性快照 —— 登录态或余额刷新后页面不会跟着更新
// （本页还是 keepAlive，问题更明显）。模板里的 {{ user?.gems }} 和下单时的登录判断都读它。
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

// Split text into keyword and other parts for styling
// Only highlight keyword for English locale
const splitKeywordText = (text) => {
  if (!text) return { keyword: '', other: '' }
  // Only apply keyword highlighting for English
  if (locale.value === 'en') {
    const words = text.split(/\s+/)
    const keyword = words[0] || ''
    const other = words.slice(1).join(' ')
    return { keyword, other }
  }
  // For all other languages, no keyword highlighting
  return { keyword: '', other: text }
}

// Pre-split unlimited messages for template
const unlimitedMessages = computed(() => {
  const text = t('store.power.unlimitedMessages')
  return splitKeywordText(text)
})
const unlimitedInspiration = computed(() => {
  const text = t('store.power.unlimitedInspiration')
  return splitKeywordText(text)
})

// 把配置里的 "$0.77/Week" 换成按语言本地化的「$0.77/週」。
// 只认 .../Week 这种格式（配置里就是这个格式），认不出就原样展示。
const formatPriceDetail = (detail) => {
  const matched = /^(.+)\/Week$/i.exec(String(detail || '').trim())
  return matched ? t('store.pricePerWeek', { price: matched[1] }) : String(detail || '')
}

// 三档套餐卡的数据，**价格与周期全部来自 remoteconfig 的 PREMIUM_SETMEAL**，
// 不再写死 —— 后台调价后页面展示会跟着变（原来写死 $39.99/$0.77 这些，
// 远程改了价格就只有下单金额变、展示不变，会误导用户）。
// 权益那 7 行配置里没有，取值见上面的 PLAN_FEATURE_VALUES。
const planRows = computed(() => [
  { label: unlimitedMessages.value },
  { label: { keyword: '', other: t('store.characterImages') } },
  { label: { keyword: '', other: t('store.power.gemsPerDay') } },
  { label: { keyword: '', other: t('store.power.moreModels') } },
  { label: { keyword: '', other: t('store.power.proModel16k') } },
  { label: unlimitedInspiration.value },
  { label: { keyword: '', other: t('store.power.longTermMemory') } }
])

const planCards = computed(() =>
  (config.PREMIUM_SETMEAL?.list || []).map((setmeal) => {
    const planKey = SETMEAL_PLAN_KEYS[setmeal.name] || setmeal.name
    const values = PLAN_FEATURE_VALUES[planKey] || []
    return {
      key: planKey,
      name: t(PLAN_TITLE_I18N[planKey] || 'store.subscriptionLevel'),
      price: setmeal.data?.price || '',
      weekly: formatPriceDetail(setmeal.data?.priceDetail),
      features: planRows.value.map((row, index) => ({ label: row.label, value: values[index] || '' }))
    }
  })
)

// ---- 宝石礼包：卡片上的展示值全部来自 remoteconfig 的 GEM_SETMEAL ----
// 卡片上那个总宝石数 = 基础数量 + 赠送。
// 赠送只在 showBonus 为 true 时计入 —— 配置里 Medium 那档的 bonus 是 "+1000" 但
// showBonus 是 false，说明它不计入总数（和后端实际到账口径一致）。
const gemTotal = (item) => {
  const base = Number(item?.data?.gemCount || 0)
  const bonus = item?.data?.showBonus ? Number(item?.data?.bonus || 0) : 0
  return base + bonus
}

// 配置里的 bonus 有的带 "+"（"+1000"）有的不带（"100"），展示时统一去掉再加
const bonusText = (bonus) => String(bonus ?? '').replace(/^\+/, '')

const handleEnjoyNowClick = async() => {
  const setmealName = planSetmealMap[selectedPlan.value]
  const setmeal = config.PREMIUM_SETMEAL.list.find((item) => item.name === setmealName)
  if (!setmeal?.interact_data?.setmealId) return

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
    logEvent('click_buy_subscription', {
      product: setmeal.interact_data.setmealId,
      payment_method: paymentMethod
    })
    ga4BeginCheckout({
      itemId: setmeal.interact_data.setmealId,
      itemName: setmeal.data.title ?? setmeal.interact_data.setmealId,
      category: 'subscription',
      priceStr: setmeal.data.price ?? '',
      paymentMethod
    })

    const payUrl = await createPayUrl({
      user: user.value,
      productId: setmeal.interact_data.setmealId,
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

// 卡片上的订阅按钮：先选中该档，再走原来的下单逻辑（handleEnjoyNowClick 读 selectedPlan）
const handlePlanBuy = async(planKey) => {
  selectedPlan.value = planKey
  await handleEnjoyNowClick()
}

const handleGemClick = async(index) => {
  const gemSetmeal = config.GEM_SETMEAL.list[index]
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
  // 购买页必须显示最新余额：只在脏标记存在时拉一次，避免重复请求。
  void refreshGemsIfDirty()
  makeSetmealHasPowerItems()
  await storeSetting()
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
    --store-accent-soft: #a78bfa;
    --store-card-1: #4a2a12;
    --store-card-2: #3b1d63;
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
        var(--store-page-top) 0%,
        #171029 45%,
        var(--store-bg) 100%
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
        background-color: var(--store-page-top);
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
        margin: 10px auto 18px;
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

      .transColor {
        color: transparent;
        background: linear-gradient(
          65.61deg,
          #ffffff 9.57%,
          #b1c3ff 24.62%,
          #d7c7ed 53.86%,
          #d6ffff 87.13%
        );
        background-clip: text;
        -webkit-background-clip: text;
      }

      .aiChat {
        margin-top: 6px;
        padding: 0 8px 0 0;

        .brand-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-bottom: 4px;

          .brand-crown {
            width: 40px;
            height: 40px;
          }

          .brand-name {
            font-size: 36px;
            font-weight: 700;
            letter-spacing: 2px;
            color: transparent;
            background: linear-gradient(
              65.61deg,
              #ffffff 9.57%,
              #ddd6fe 24.62%,
              #c4b5fd 53.86%,
              #ede9fe 87.13%
            );
            background-clip: text;
            -webkit-background-clip: text;
          }

          .pro {
            width: 76px;
            height: 36px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 18px;
            color: white;
            font-size: calc(16px + 0.5vw);
            background: linear-gradient(93.06deg, #a78bfa 0.21%, #8b5cf6 98.89%);
          }
        }

        .comparison-intro {
          text-align: center;
          font-size: 16px;
          line-height: 1.4;
          color: var(--store-muted);
          margin-bottom: 12px;
          padding: 0 10px;
        }

        // ---- 三张套餐卡：数据与原对比表逐格对应，只是行优先渲染 ----
        .plan-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(200px, 1fr));
          // 卡片之间拉开距离，同时整体收窄让每张卡变瘦
          gap: clamp(20px, 3vw, 44px);
          max-width: 1020px;
          // 左右必须是 auto：写死 8vw 之类的固定值会让整组卡片贴左、不居中
          margin: 8px auto 0;
        }

        .plan-card {
          display: flex;
          flex-direction: column;
          padding: 26px 22px;
          border-radius: 24px;
          background: var(--plan-tint, var(--store-card-1));
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease;

          &.tint-1 { --plan-tint: var(--store-card-1); }
          &.tint-2 { --plan-tint: var(--store-card-2); }
          &.tint-3 { --plan-tint: var(--store-card-3); }

          // 设计稿三张卡是平等的：选中只做轻微上浮 + 粉色描边，不做强烈的红字紫底
          &.selected {
            transform: translateY(-4px);
            box-shadow: inset 0 0 0 2px var(--store-accent), 0 16px 34px -18px rgba(139, 92, 246, 0.75);
          }

          .plan-name {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
            color: #fff;
          }

          .plan-price {
            margin-top: 14px;
            font-size: 38px;
            font-weight: 700;
            line-height: 1.1;
            color: #fff;
          }

          .plan-weekly {
            margin-top: 4px;
            font-size: 14px;
            color: rgba(255, 255, 255, 0.6);
          }

          .plan-features {
            margin: 22px 0 24px;
            padding: 0;
            list-style: none;
            display: flex;
            flex-direction: column;
            gap: 12px;

            li {
              display: flex;
              align-items: flex-start;
              gap: 8px;
              font-size: 15px;
              line-height: 1.35;
              color: var(--store-muted);

              // 该档没有的权益：整体压暗，不打眼
              &.off {
                opacity: 0.45;
              }

              // 固定宽度的「标记列」：勾/叉图标和「300」这类数字都从这一列的最左边开始，
              // 宽度按最长的数字（三位数）留够，这样每行的说明文字都落在同一条竖线上。
              // 不固定的话数字会撑开这一列，文字就跟着往右跑、和打勾那些行错开。
              .feature-mark {
                flex-shrink: 0;
                width: 36px;
                display: inline-flex;
                align-items: center;
                justify-content: flex-start;
                color: var(--store-accent);

                .feature-value {
                  font-weight: 700;
                  color: #fff;
                }
              }

              .white-text {
                color: #fff;
                font-weight: 600;
              }
            }
          }

          .plan-btn {
            margin-top: auto;
            width: 100%;
            padding: 12px 24px;
            border: none;
            border-radius: 999px;
            background: var(--store-accent);
            color: #fff;
            font-size: 20px;
            font-weight: 700;
            cursor: pointer;
            transition: background-color 0.2s ease, transform 0.2s ease;

            @media (hover: hover) {
              &:hover {
                background: var(--store-accent-soft);
                transform: translateY(-2px);
              }
            }
          }
        }
      }

      .moreGems {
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
            left: -8px;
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
            padding: 10px 8px;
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

      // 小屏（手机 / 竖屏平板）：三张套餐卡改成**横向滑动**，一次露出下一张的边角。
      // 竖着堆会很长（要滑三四屏才能比较完三档），横滑一眼能左右对比，
      // 也让首屏就能看到"还有下一张"的暗示。整块用一个媒体查询覆盖 <900px，
      // 和上面 900–1023 的三列布局无缝衔接。
      @media (max-width: 899px) {
        .plan-cards {
          display: grid;
          grid-auto-flow: column;
          grid-template-columns: none;
          grid-auto-columns: min(76%, 320px);
          justify-content: start;
          gap: 14px;
          max-width: none;
          margin: 8px 0 0;
          // 上下留白给卡片的上浮/阴影，左右留白让第一张和最后一张不贴边
          padding: 6px 16px 12px;
          overflow-x: auto;
          overscroll-behavior-x: contain;
          scroll-snap-type: x mandatory;
          scrollbar-width: none; // 横滑条同样藏掉（竖条刚抱怨过太亮）

          &::-webkit-scrollbar {
            display: none;
          }
        }

        .plan-card {
          scroll-snap-align: center;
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
          margin: 10px auto 16px;

          .store-tab {
            flex: 1;
            min-width: 0;
            padding: 0 12px;
            font-size: 15px;
          }
        }

        // 套餐卡在 <900px 已经是横滑了，这里不再改成竖排（见上面那段媒体查询）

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
          .brand-header {
            .brand-crown {
              width: 36px;
              height: 36px;
            }

            .brand-name {
              font-size: 32px;
              word-break: break-word;
            }

            .pro {
              width: 60px;
              height: 30px;
              font-size: 14px;
            }
          }

          .comparison-intro {
            font-size: 14px;
            padding: 0 6px;
            word-break: break-word;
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
            border: 2px solid #a8b8f0;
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
              // 和桌面端保持一致。这条带 !important，漏改会把桌面端的渐变覆盖回旧的青蓝色。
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
