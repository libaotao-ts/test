<template>
  <!-- 订阅页 -->
  <div class="store-page">
    <DesktopAppDownloadPopup
      :model-value="forcePopupVisible"
      @update:modelValue="handlePopupVisibleChange"
      @close="exitStorePage"
      :auto-show-on-load="true"
      :desktop-only="false"
      :once-per-session="false"
      :close-on-mask="false"
      :show-close-button="true"
      :close-after-open="false"
      session-key="storeDownloadPrompt"
      title="Save more in the app"
      tagline="App subscriptions are easier to manage and usually cost less than paying on the web."
      status-text="Better pricing and a smoother purchase flow"
      promo-text="Using the app can be cheaper, and subscriptions are often more cost-effective than web checkout."
      open-button-text="Get the app and continue"
      event-place="store_page"
      :benefit-items="benefitItems"
    />
    <template v-if="!shouldForceDownload">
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
      <div class="aiChat">
        <div class="tit">
          <div class="tit-message">
            <img src="@/assets/pic/crown.png" alt="" />
            <span class="transColor">AI Chat</span>
            <div class="pro">Pro</div>
          </div>
        </div>
        <div class="desc">
          Upgrade your experience and unleash 
          <br>your imagination with advanced features
        </div>
        <!-- 订阅套餐 -->
        <div class="group" :class="isBelow ? 'isBelow-group' : ''">
          <SubscribeSetmealNoticeBoard :setmealList="config.PREMIUM_SETMEAL.list" />
        </div>
      </div>
      <!-- 购买钻石 -->
      <div class="moreGems">
        <div class="gems-usage-tips-wrapper">
          <GemsUsageTips :gemUsageTips="config.GEM_TRADE_RULE.list" title="Get More Gems" />
        </div>
        <div class="group">
          <GemSetmealGrid
            class="gem-setmeal-grid-override"
            :gemSetmealList="config.GEM_SETMEAL.list"
          />
        </div>
      </div>
    </main>
    </template>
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
  import GemSetmealGrid from '@/views/Subscribe/GemSetmealGrid.vue'
  import GemsUsageTips from '@/views/mine/store/GemsUsageTips.vue'
  import SubscribeSetmealNoticeBoard from '@/views/mine/store/SubscribeSetmealNoticeBoard.vue'
  import { useMediaQuery } from '@vueuse/core'
  import { onActivated, onMounted, provide, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  provide('HotIcon', Good)

  useSetFontSize()

  const router = useRouter()
  const route = useRoute()
  const isBelow = useMediaQuery('(max-width: 767px)')
  const settingStore = useSettingStore()
  const forcePopupVisible = ref(true)
  const isExitingStore = ref(false)
  const shouldForceDownload = true

  const benefitItems = [
    {
      badge: 'Cheaper',
      text: 'App pricing is usually more favorable than web checkout.'
    },
    {
      badge: 'Better value',
      text: 'Subscriptions are easier to manage and often feel more cost-effective in-app.'
    },
    {
      badge: 'Faster',
      text: 'Get back to chatting with fewer steps and a cleaner flow.'
    }
  ]

  onMounted(async () => {
    if (shouldForceDownload) {
      return
    }

    makeSetmealHasPowerItems()
    await storeSetting()
  })

  onActivated(() => {
    // /store uses keepAlive; reset exit guard when user comes back.
    isExitingStore.value = false
    if (shouldForceDownload) {
      forcePopupVisible.value = true
    }
  })

  const handlePopupVisibleChange = (visible) => {
    if (!visible) {
      exitStorePage()
      return
    }

    forcePopupVisible.value = true
  }

  const exitStorePage = () => {
    if (isExitingStore.value) {
      return
    }

    isExitingStore.value = true
    const currentPath = route.fullPath

    router.back()

    // Fallback: if back navigation keeps user on the same store route, go home.
    setTimeout(() => {
      if (router.currentRoute.value.fullPath === currentPath) {
        router.replace('/home')
      }
    }, 120)
  }

  const goBack = () => {
    // if (route.query?.isTask == 'true') {
    //   settingStore.showBenefits = false
    //   // router.push({ path: '/' })
    //   router.back()
    // }else{
    router.back()
    // }
  }

  // 宝石套餐
  const coinsArr = ref([
    {
      bonus: 260,
      icon: 'Pro_icon_small',
      islike: false,
      messages: 0,
      price: '$ 9.99',
      productid: 'item1',
      quantity: 1,
      subtitle: '',
      title: '260'
    },
    {
      bonus: 520,
      icon: 'Pro_icon_largest',
      islike: false,
      messages: 0,
      price: '$ 19.99',
      productid: 'item2',
      quantity: 1,
      subtitle: '',
      title: '520'
    },
    {
      bonus: 1500,
      icon: 'Pro_icon_ultra',
      islike: false,
      messages: 0,
      price: '$ 49.99',
      productid: 'item3',
      quantity: 1,
      subtitle: '',
      title: '1500'
    },
    {
      bonus: 0,
      icon: 'Pro_icon_smallest',
      islike: true,
      messages: 100,
      price: '$ 4.99',
      productid: 'item4',
      quantity: 1,
      subtitle: '',
      title: '100'
    },
    {
      bonus: 0,
      icon: 'Pro_icon_medium',
      islike: true,
      messages: 220,
      price: '$ 9.99',
      productid: 'item5',
      quantity: 1,
      subtitle: '',
      title: '220'
    },
    {
      bonus: 0,
      icon: 'Pro_icon_large',
      islike: false,
      messages: 500,
      price: '$ 19.99',
      productid: 'item6',
      quantity: 1,
      subtitle: '',
      title: '660'
    }
  ])
  const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  // 获取购买配置项
  const storeSetting = async () => {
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
        margin-top: 35px;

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
          margin: 44px auto 0;
          padding: 0 20px;
          padding-bottom: 20px;
          display: grid;
          /* 修改第 390 行 */
          grid-template-columns: repeat(auto-fill, minmax(max(240px, 30%), 1fr));
          justify-items: center;
          gap: calc(10px + 4vw);
        }
        .isBelow-group{
          display: flex;
          flex-direction: column;
          align-items: center;
        }
      }

      .moreGems {
        .gems-usage-tips-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .group {
          width: 100%;
          max-width: 1100px;
          margin: 45px auto;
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
            gap: clamp(10px, 4vw, 40px);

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
            }

            :deep(.item-wrapper .item .content) {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: flex-end;
            }

            :deep(.item-wrapper .item .content .gem_icon) {
              // 使用响应式尺寸而不是固定尺寸
              max-width: 120px;
              max-height: 90px;
              width: clamp(32px, 12vw, 120px);
              height: clamp(24px, 9vw, 90px);
              min-width: 0;
              flex-shrink: 1;
            }

            :deep(.item-wrapper .item .content .gem_count) {
              // 使用响应式高度
              height: clamp(20px, 10vw, 70px);
              line-height: clamp(20px, 10vw, 70px);
              min-width: 0;
              padding-top: 0;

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
    }
  }
</style>
