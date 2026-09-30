<template>
  <div class="home-banner-container">
    <!-- 左侧信息 -->
    <div class="banner-left">
      <div class="banner-title">{{ $t('home.bannerTitle') }}</div>
      <div class="banner-info">
        {{ $t('home.bannerInfo') }}
      </div>
      <div class="banner-bottom">
        <div class="banner-bottom-item">
          <div class="bottom-item-count">102.4<span>{{ $t('home.thousandsUnit') }}</span></div>
          <div class="botton-item-icon">
            <div class="icon-img"><img src="@/assets/pic/people-icon.png" alt="" /></div>
            <div class="icon-text">{{ $t('chat.chats') }}</div>
          </div>
        </div>
        <div class="banner-bottom-item">
          <div class="bottom-item-count">232.7<span>{{ $t('home.thousandsUnit') }}</span></div>
          <div class="botton-item-icon">
            <div class="icon-img talk"><img src="@/assets/pic/conversations-icon.png" alt="" /></div>
            <div class="icon-text">{{ $t('home.conversationCount') }}</div>
          </div>
        </div>
      </div>
    </div>
    <!-- 右侧轮播图 -->
    <div
      class="banner-right"
      @click="handleBannerClick"
      @mouseenter="isHoveringBanner = true"
      @mouseleave="isHoveringBanner = false"
    >
      <!-- 左右切换按钮：默认隐藏，悬浮轮播区域时显示 -->
      <div class="banner-nav banner-nav-prev pointer" @click="slidePrev">
        <el-icon color="#fff" size="18"><ArrowLeft /></el-icon>
      </div>
      <div class="banner-nav banner-nav-next pointer" @click="slideNext">
        <el-icon color="#fff" size="18"><ArrowRight /></el-icon>
      </div>
      <swiper
        v-if="bannerArr.length"
        :key="swiperKey"
        :modules="modules"
        :effect="'coverflow'"
        :grabCursor="false"
        :centeredSlides="true"
        :slidesPerView="'auto'"
        :loop="true"
        :roundLengths="true"
        :autoplay="{
          delay: 2000,
          disableOnInteraction: false,
        }"
        :coverflowEffect="{
          rotate: 15,
          stretch: 0,
          depth: 200,
          modifier: 1,
          slideShadows: false,
        }"
        class="my-swiper"
        @swiper="setSwiper"
        @slideChange="handleSlideChange"
      >
        <swiper-slide v-for="(character, index) in bannerArr" :key="character._id">
          <SwiperImg
            :character="character"
            :obj="{ index: index }"
            :activeIndex="activeIndex"
            :isHoveringBanner="isHoveringBanner"
          />
        </swiper-slide>
      </swiper>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import { getExploreCharacter } from '@/utils/api'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useWindowSize } from '@vueuse/core'
import { enterCharacterChatPage } from '@/shared/char.ts'

// Swiper导入
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, EffectCoverflow } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-coverflow'

import SwiperImg from './SwiperImg.vue'

useSetFontSize()

const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const characterStore = useCharacterInfo()
const { chatArr } = storeToRefs(characterStore)
const bannerArr = ref([])
// 鼠标是否悬浮在轮播区域内（整个区域悬浮即展示当前居中卡片的信息）
const isHoveringBanner = ref(false)
// 当前居中 slide 的真实下标（Swiper 的 realIndex），用于判断哪一张是当前卡片
const activeIndex = ref(0)
const modules = [Autoplay, EffectCoverflow]

// 轮播图数据获取
const tempFetchBannerImgData = async() => {
  try {
    const bannerRes = await getExploreCharacter({ userId: user.value?.user_id, page: 1 })
    const data = bannerRes?.data || []
    const selectedCharacter = new Map()
    data.forEach(cat => cat.character.forEach(c => selectedCharacter.set(c._id, c)))
    bannerArr.value = Array.from(selectedCharacter.values()).slice(0, 5)
  } catch (error) {
    console.error('获取轮播数据失败:', error)
  }
}

const swiperKey = ref(0)
onMounted(tempFetchBannerImgData)
onActivated(() => {
  swiperKey.value += 1
  tempFetchBannerImgData()
}
)

const handleSlideChange = (swiper) => {
  // 同步当前居中下标（含自动轮播与左右按钮触发的切换）
  activeIndex.value = swiper?.realIndex ?? 0
}

// 左右切换按钮：拿到 swiper 实例后调用其切换方法
const swiperRef = ref(null)
const setSwiper = (instance) => {
  swiperRef.value = instance
  // loop 模式下用 realIndex 才是 bannerArr 里的真实下标
  activeIndex.value = instance?.realIndex ?? 0
}
const slidePrev = () => {
  swiperRef.value?.slidePrev()
}
const slideNext = () => {
  swiperRef.value?.slideNext()
}

// 点击轮播区域进入聊天（只有点当前居中那张才进）。
//
// 为什么不把 click 挂在卡片（SwiperImg 的 .banner-character）上：
// coverflow 会按 depth 给每张 slide 写 translateZ，居中那张是 -depth * |offset| 的
// 负值（depth 200 时约 -0.4px），卡片因此落在 .swiper-wrapper 平面之后，Chrome 的
// 命中测试会把整张卡片判给 wrapper —— 点击直接穿透，卡片上的 click 根本不触发
// （表现就是「滑动/点箭头之后点中间没反应」）。挂在容器上 + 用几何范围判断，
// 就不再依赖卡片元素能否被命中。
const handleBannerClick = (event) => {
  // 点左右切换按钮：交给按钮自己的处理，不要顺带进聊天
  if (event.target?.closest?.('.banner-nav')) return

  const swiper = swiperRef.value
  if (!swiper) return

  // 自动轮播 / 拖动回弹的过渡动画期间，active slide 的 DOM 位置还在中间态，
  // getBoundingClientRect() 拿到的是过渡中间值，几何命中判断会把中间卡片误判成
  // 两侧（或反之）。此时直接忽略本次点击，等动画结束（transitionEnd）后再允许命中。
  if (swiper.animating) return

  const activeSlideEl = swiper.el?.querySelector('.swiper-slide-active')
  if (!activeSlideEl) return

  // 用当前居中卡片的几何范围判断点的是不是中间那张
  const { left, right, top, bottom } = activeSlideEl.getBoundingClientRect()
  const hitCenterCard = event.clientX >= left && event.clientX <= right &&
    event.clientY >= top && event.clientY <= bottom
  // 点的是两侧卡片：保持原行为，不进入聊天
  if (!hitCenterCard) return

  // loop 下 data-swiper-slide-index 才是 bannerArr 里的真实下标（取不到时退回 realIndex）
  const rawIndex = activeSlideEl.getAttribute('data-swiper-slide-index')
  const parsedIndex = rawIndex === null || rawIndex === '' ? Number.NaN : Number(rawIndex)
  const index = Number.isInteger(parsedIndex) ? parsedIndex : swiper.realIndex
  const character = bannerArr.value[index]
  if (!character) return

  enterCharacterChatPage(character, chatArr.value)
}
</script>

<style lang="scss" scoped>
  .home-banner-container {
    border: 1px solid var(--tab_select_color, #5f576b);
    border-radius: 24px;
    background: linear-gradient(to right, #180a2a 30%, #865cbe, #180a2a);
    min-height: 300px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    gap: 20px;

    .banner-left {
      // flex: 1;
      width: 45%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 300px;
      margin: 20px 0;

      .banner-title {
        color: #fff;
        font-weight: 600;
        font-size: 30px;
      }

      .banner-info {
        color: #8883a6;
        font-size: 16px;
        margin-top: 10px;
      }

      .banner-bottom {
        display: flex;
        align-items: center;
        gap: 20px;
        margin-top: 20px;

        .banner-bottom-item {
          flex: 1;
          height: 80px;
          border-radius: 12px;
          background: linear-gradient(
            180deg,
            rgba(130, 110, 254, 0.2) 0%,
            rgba(37, 36, 38, 0.2) 100%
          );
          box-shadow: 0px -0.4px 0px 0px #c4baffb5;
          padding: 5px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          .bottom-item-count {
            color: #ffffff;
            font-size: 16px;
            text-align: center;

            span {
              color: #ffef63;
            }
          }

          .botton-item-icon {
            display: flex;
            align-items: center;
            justify-content: center;

            .icon-img {
              width: 20px;
              height: 20px;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-right: 5px;

              img {
                width: 100%;
                height: 100%;
              }
            }

            .icon-text {
              text-align: center;
              font-size: 14px;
              color: rgba(255, 255, 255, 0.5);
            }
          }
        }
      }
    }


    .banner-right {
      flex-grow: 1;
      width: 50%;
      height: 350px;
      display: flex;
      align-items: center;
      position: relative;
      // Swiper 拖动/点击时容易触发浏览器文本选择，
      // 表现为整片蓝色高亮盖住轮播图（z-index 高于它的按钮不受影响，所以按钮看起来是正常的）
      user-select: none;
      -webkit-user-select: none;

      // 左右切换按钮：默认隐藏，悬浮轮播区域时淡入
      .banner-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
        transition: opacity 0.25s ease, background-color 0.2s ease;
        // 支持 hover 的设备默认隐藏，悬浮时显示
        @media (hover: hover) {
          opacity: 0;
          visibility: hidden;
        }

        &:hover {
          background: rgba(0, 0, 0, 0.7);
        }
      }

      .banner-nav-prev {
        left: 4px;
      }

      .banner-nav-next {
        right: 4px;
      }

      @media (hover: hover) {
        &:hover .banner-nav {
          opacity: 1;
          visibility: visible;
        }
      }

      .my-swiper {
        width: 100%;
        padding: 20px 0;
        // 兜底：Swiper 的 grabCursor 会往容器写内联 cursor: grab（张开的手型光标），
        // 卡片之间有间隙时鼠标会露出手型图标；这里强制回默认光标
        cursor: default !important;
      }

      // swiper 运行时给 wrapper/container 写的内联 cursor 也一并覆盖
      :deep(.swiper),
      :deep(.swiper-wrapper) {
        cursor: default !important;
      }

      .swiper-slide {
        width: 250px;
        transition: opacity 0.3s;
        opacity: 0.4; // 非active状态透明度

        &.swiper-slide-active {
          opacity: 1;
        }
      }
    }
    :deep(.swiper-slide){
      will-change: transform;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      transform: translateZ(0);
      backface-visibility: hidden;
    }
    :deep(.swiper-img-container) {
      image-rendering: -webkit-optimize-contrast; //提高图片显示对比度和清晰度
    }
  }
</style>
