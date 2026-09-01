<template>
  <!-- 订阅页 -->
  <div class="store-page">
    <DesktopAppDownloadPopup
      :model-value="forcePopupVisible"
      @update:modelValue="handlePopupVisibleChange"
      @close="handlePopupClose"
      :auto-show-on-load="false"
      :desktop-only="false"
      :once-per-session="false"
      :close-on-mask="false"
      :show-close-button="true"
      :close-after-open="false"
      session-key="storeDownloadPrompt"
      i18n-key="storeDownloadPopup"
      event-place="store_page"
      :enable-safe-back="false"
    />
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
      <div class="store-main-layout">
        <div class="aiChat">
        <div class="tit">
          <div class="tit-message">
            <img src="@/assets/pic/crown.png" alt="" />
            <span class="transColor">{{ t('store.aiChat') }}</span>
            <div class="pro">{{ t('store.pro') }}</div>
          </div>
        </div>
        <div class="desc">
          {{ t('store.upgradeDescLine1') }}
          <br>{{ t('store.upgradeDescLine2') }}
        </div>
        <!-- 订阅套餐 -->
        <div class="group" :class="isBelow ? 'isBelow-group' : ''">
          <SubscribeSetmealNoticeBoard :setmealList="config.PREMIUM_SETMEAL.list" />
        </div>
        </div>
        <!-- 购买钻石 -->
        <div class="moreGems" ref="gemsSectionRef">
        <div class="gems-usage-tips-wrapper">
          <GemsUsageTips :gemUsageTips="config.GEM_TRADE_RULE.list" :title="t('store.getMoreGems')" />
        </div>
        <div class="group">
          <GemSetmealGrid
            class="gem-setmeal-grid-override"
            :gemSetmealList="config.GEM_SETMEAL.list"
          />
        </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import DesktopAppDownloadPopup from '@/components/common/DesktopAppDownloadPopup.vue'
import Good from '@/components/Good.vue'
import TopMessage from '@/components/mine/top-message.vue'
import { config } from '@/config/data.ts' //引入订阅数据
import { useSetFontSize } from '@/hook/useSetFontSize'
import { settingStore as useSettingStore } from '@/store/notPresist'
import { getStoreSetting } from '@/utils/api'
import { logEvent } from '@/utils/logger'
import { ga4ViewItemList } from '@/utils/ga4.ts'
import { safeBackNavigate } from '@/utils/navigation-back'
import GemSetmealGrid from '@/views/Subscribe/GemSetmealGrid.vue'
import GemsUsageTips from '@/views/mine/store/GemsUsageTips.vue'
import SubscribeSetmealNoticeBoard from '@/views/mine/store/SubscribeSetmealNoticeBoard.vue'
import { useMediaQuery } from '@vueuse/core'
import { onActivated, onMounted, provide, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
provide('HotIcon', Good)

useSetFontSize()
const { t } = useI18n()

const router = useRouter()
const route = useRoute()
const isBelow = useMediaQuery('(max-width: 767px)')
const settingStore = useSettingStore()
// 初始为 false，等远程配置返回后再决定是否弹出，避免进入页面时弹窗闪现
const forcePopupVisible = ref(false)
// 记录远程配置是否已加载（首次进入需等待接口，keepAlive 返回时直接读缓存）
const storeSettingLoaded = ref(false)
const gemsSectionRef = ref(null)

const scrollToGems = () => {
  gemsSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(async() => {
  makeSetmealHasPowerItems()
  await storeSetting()
  logEvent('view_store_page', {
    payment_method: config.PAYMENT_SWITCH.method,
    place: 'store_page'
  })
  ga4ViewItemList('store', 'Store')

  // 支持 #gems hash 直达购买 gems 区域
  if (route.hash === '#gems') {
    setTimeout(scrollToGems, 300)
  }
})

onActivated(() => {
  // /store uses keepAlive; 仅在远程配置已加载后按开关重置，避免未加载完成时闪现
  if (storeSettingLoaded.value) {
    forcePopupVisible.value = !!config.STORE_DOWNLOAD_POPUP?.enabled
  }
})

const handlePopupVisibleChange = (visible) => {
  forcePopupVisible.value = visible
}

const handlePopupClose = () => {
  forcePopupVisible.value = false
}

const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home'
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

// 解析订阅页下载App弹窗开关，兼容多种远程字段格式：
// STORE_DOWNLOAD_POPUP: { enabled } / true|false / 'true'|'false' / 1|0
// storeDownloadPopup / store_download_popup / downloadPopup 等同义字段
const parseStoreDownloadPopup = (remoteConfig) => {
  const rawValue = remoteConfig?.STORE_DOWNLOAD_POPUP?.enabled
    ?? remoteConfig?.STORE_DOWNLOAD_POPUP
    ?? remoteConfig?.storeDownloadPopup?.enabled
    ?? remoteConfig?.storeDownloadPopup
    ?? remoteConfig?.store_download_popup?.enabled
    ?? remoteConfig?.store_download_popup
    ?? remoteConfig?.downloadPopup?.enabled
    ?? remoteConfig?.downloadPopup

  if (rawValue === undefined || rawValue === null) {
    return
  }

  if (typeof rawValue === 'boolean') {
    config.STORE_DOWNLOAD_POPUP.enabled = rawValue
    return
  }

  if (typeof rawValue === 'number') {
    config.STORE_DOWNLOAD_POPUP.enabled = rawValue !== 0
    return
  }

  if (typeof rawValue === 'string') {
    const normalized = rawValue.trim().toLowerCase()
    if (['true', '1', 'yes', 'on', 'enabled'].includes(normalized)) {
      config.STORE_DOWNLOAD_POPUP.enabled = true
    } else if (['false', '0', 'no', 'off', 'disabled'].includes(normalized)) {
      config.STORE_DOWNLOAD_POPUP.enabled = false
    }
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
    parseStoreDownloadPopup(res)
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
  } finally {
    // 远程配置加载完成（成功或失败）后再按开关决定是否弹出，避免弹窗闪现
    storeSettingLoaded.value = true
    forcePopupVisible.value = !!config.STORE_DOWNLOAD_POPUP?.enabled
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
    width: 100%;
    height: 100%;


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
        background-color: #141427;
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
        background-color: #141427;
      }
    }

    main {
      position: relative;

      .store-main-layout {
        width: 100%;
        max-width: 1380px;
        margin: 14px auto 0;
        padding: 0 12px 24px;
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
        // min-width: 900px;
        margin-top: 10px;

        .tit {
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: space-between;

          > * {
            flex-basis: 100px;
            flex-grow: 1;
            flex-shrink: 1;
          }

          .task-center-mini-icon {
            width: 36px;
            height: 36px;
            cursor: pointer;
          }

          .task-center-wrapper {
            display: flex;
            align-items: center;
            justify-content: center;

            .task-center {
              min-width: var(--side-tit-item-min-width);
              padding: 6px 20px;
              border-radius: 10px;
              background: #5f576b;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;

              .task-center-icon {
                width: 36px;
                height: 36px;
              }

              .task-center-text {
                text-overflow: ellipsis;
                overflow: hidden;
                white-space: nowrap;
                margin-bottom: 0;
                display: block;
                text-align: center;
                flex: 1;
                min-width: 0;

                font-family: SF Pro;
                font-weight: 510;
                font-size: calc(14px + 0.6vw);
                letter-spacing: 0%;
                text-transform: capitalize;
              }
            }
          }

          .tit-message {
            display: flex;
            align-items: center;
            justify-content: center;

            > img {
              width: 48px;
              height: 48px;
            }

            > span {
              font-size: calc(16px + 0.7vw);
              display: block;
              margin: 0 20px;
              @media(max-width: 767px) {
                font-size: 50px;
                font-weight: 600;
              }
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
              background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
              @media(max-width: 767px) {
                font-size: 26px;
              }
            }
          }
        }

        .desc {
          text-align: center;
          font-size: 18px;
          @media (max-width: 767px) {
            font-size: 26px;
            margin-top: 20px;
          }
        }

        .group {
          width: 100%;
          max-width: 1180px;
          margin: 24px auto 0;
          padding: 0 12px;
          padding-bottom: 20px;
          display: grid;
          grid-template-columns: repeat(3, minmax(220px, 1fr));
          justify-items: center;
          gap: clamp(12px, 1.6vw, 22px);
        }
        .isBelow-group{
          display: flex;
          flex-direction: column;
          align-items: center;
        }

      }

      .moreGems {
        margin-top: 6px;

        .gems-usage-tips-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .group {
          width: 100%;
          max-width: 1100px;
          margin: 20px auto 0;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;

          --gem-setmeal-item-height: 100%;
          --gem-setmeal-item-price-bar-height: 20%;

          .gem-setmeal-grid-override {
            width: 100%;
            padding: 0 20px;
            display: grid;
            grid-template-columns: repeat(3, minmax(1px, 1fr));
            grid-template-rows: repeat(2, 1fr);
            justify-content: center;
            gap: clamp(10px, 1.8vw, 24px);

            --simple-gradient-stroke-width: 7px;

            // SimpleGradientBorderWrapper组件的样式设置
            --simple-gradient-border-wrapper-border-radius: 22px;
            --simple-gradient-border-wrapper-padding: 4px;

            :deep(.simple-gradient-border-wrapper) {
              width: 100%;
              aspect-ratio: 1 / 1;
            }

            :deep(.item-wrapper) {
              width: 100%;
              height: 100%;
              border-radius: 20px;
              overflow: hidden;
            }

            :deep(.item-wrapper .item .content) {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: clamp(6px, 1vw, 10px);
            }

            :deep(.item-wrapper .item .content .gem_icon) {
              // 使用响应式尺寸而不是固定尺寸
              max-width: 120px;
              max-height: 90px;
              width: clamp(32px, 12vw, 120px);
              height: clamp(24px, 9vw, 90px);
              min-width: 0;
              flex-shrink: 1;
              object-fit: contain;
              object-position: center;
              transform: scale(1.2) translateY(12%);
            }

            :deep(.item-wrapper .item .content .gem_count) {
              // 使用响应式高度
              height: clamp(20px, 10vw, 70px);
              line-height: clamp(20px, 10vw, 70px);
              min-width: 0;
              padding-top: 0;
              padding-bottom: 0;

              flex-shrink: 1;

              font-family: PingFang HK;
              font-weight: 500;
              font-style: Medium;
              font-size: calc(12px + 1vw);
              letter-spacing: 0%;
            }

            :deep(.item-wrapper .gem_gif) {
              font-family: Arial;
              font-weight: 700;
              font-style: Italic;
              font-size: calc(14px + 0.8vw);
              line-height: 100%;
              letter-spacing: 2%;
              top: 4px;
              left: 6px;
              transform: none;
            }

            :deep(.item-wrapper .good_flag) {
              width: clamp(10px, 10vw, 86px);
              height: clamp(8px, 10vw, 80px);
            }

            :deep(.item-wrapper .price) {
              font-family: Radio Canada Big;
              font-weight: 600;
              font-style: SemiBold;
              font-size: calc(10px + 1vw);
              line-height: 100%;
              letter-spacing: 0%;
            }
          }
        }
      }

      .go-back-btn {
        position: absolute;
        top: 10px;
        right: 100px;
      }

      @media (min-width: 1024px) {
        .store-main-layout {
          display: grid;
          grid-template-columns: minmax(560px, 1.2fr) minmax(380px, 1fr);
          gap: 16px;
          align-items: stretch;
          max-width: 1400px;
          margin-top: 12px;
        }

        .aiChat,
        .moreGems {
          height: 100%;
          display: flex;
          flex-direction: column;
          margin-top: 0;
        }

        .aiChat .group {
          margin-top: 16px;
          padding: 0 8px;
          grid-template-columns: repeat(3, minmax(190px, 1fr));
          gap: 12px;
        }

        .moreGems .group {
          flex: 1;
          display: flex;
          align-items: stretch;
          margin-top: 12px;
          max-width: none;
        }

        .moreGems .group .gem-setmeal-grid-override {
          height: 100%;
          padding: 0 2px;
          align-content: stretch;
          gap: 8px;
        }

        .moreGems .group .gem-setmeal-grid-override :deep(.simple-gradient-border-wrapper) {
          aspect-ratio: 1 / 1.35;
        }
      }

      @media (min-width: 768px) and (max-width: 1023px) {
        .store-main-layout {
          max-width: 980px;
          margin-top: 8px;
          padding: 0 10px 24px;
        }

        .aiChat .group {
          max-width: 860px;
          margin-top: 20px;
          grid-template-columns: repeat(2, minmax(260px, 360px));
          justify-content: center;
          gap: 14px;
        }

        .aiChat .group :deep(.setmeal-item:last-child) {
          grid-column: 1 / -1;
          justify-self: center;
        }

        .moreGems .group {
          margin-top: 14px;
        }

        .moreGems .group .gem-setmeal-grid-override {
          grid-template-columns: repeat(2, minmax(180px, 1fr));
          grid-template-rows: none;
          gap: 14px;
        }
      }

      @media (max-width: 767px) {
        .store-main-layout {
          margin-top: 0;
          padding: 0 0 24px;
        }

        .aiChat .group,
        .aiChat .isBelow-group {
          width: 100%;
          padding: 0;
          margin: 20px auto 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .aiChat .isBelow-group :deep(.setmeal-item) {
          margin-left: auto;
          margin-right: auto;
        }
      }
    }
  }
</style>
