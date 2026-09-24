<template>
  <div
    ref="rootRef"
    class="banner-character pointer"
    @click="clickBannerImg(chatArr)"
  >
    <div class="img">
      <SimpleCover :isShow="isShowCover" @coverClick="doNothing" />
      <img
        :src="character.webp_cover || character.cover"
        :fetchpriority="imgFetchPriority"
        alt=""
        @error="onImgError"
      />
    </div>
    <div class="description-wrapper" v-show="isShowCover">
      <p class="description-name">{{ character.name }}</p>
      <p class="description">{{ character.bio }}</p>
    </div>
    <div class="title" :class="{ 'is-show-cover': isShowCover }">
      <p>
        {{ bannerTitle }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import SimpleCover from '@/components/SimpleCover.vue'
import type { Character } from '@/definition/character'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { tryRefreshOnImageError } from '@/hook/lazyload.js'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

useSetFontSize()

const characterStore = useCharacterInfo()
const { chatArr } = storeToRefs(characterStore)
const { t } = useI18n()

const props = defineProps({
  character: {
    type: Object,
    required: true
  },
  obj: {
    type: Object,
    required: true
  },
  // 鼠标是否悬浮在轮播区域内
  isHoveringBanner: {
    type: Boolean,
    default: false
  },
  // 当前居中（active）的 slide 索引，由 Swiper 实例的 realIndex 提供。
  // 不用 slot 的 isActive：在 loop + centeredSlides 下，向前/向后切换后它的
  // 更新时机不一致，会出现「点 > 后悬浮生效、点 < 后悬浮失效」这类不对称问题。
  activeIndex: {
    type: Number,
    default: 0
  }
})

const rootRef = ref<HTMLElement | null>(null)

// 本张是否为当前居中那张。
// 用 DOM 判断：Swiper 会实时维护 .swiper-slide-active，比任何 prop 索引都可靠。
// 仅用于点击（此时读 DOM 是准确的；class 变化不可响应式订阅，所以不用于渲染条件）。
const isActiveSlide = () => {
  const slideEl = rootRef.value?.closest('.swiper-slide')
  return Boolean(slideEl?.classList.contains('swiper-slide-active'))
}

// 悬浮显示：鼠标在轮播区域内 + 本张是当前居中那张。
// 不再依赖逐张卡片的 mouseenter —— 卡片是斜切的平行四边形（clip-path），
// 四个被切掉的角不参与命中测试，鼠标落在那里时事件会穿透到下层容器，
// 导致「悬浮当前图片却没反应、光标还是箭头」。
const isHovered = computed(() => {
  return props.isHoveringBanner && props.activeIndex === props.obj?.index
})

const bannerTitle = computed(() => {
  return isHovered.value ? t('home.chatNow') : props.character.name
})

const isShowCover = computed(() => isHovered.value)

// 首屏轮播的中心图是页面的 LCP 元素，明确标记高优先级让浏览器尽早开始下载。
// 其余 slide 用默认优先级，避免多张图一起抢带宽反而拖慢中心图。
// index === 0 是兜底：Swiper 初始化是异步的，首次渲染时 activeIndex 可能还没置位。
const imgFetchPriority = computed(() => {
  return props.activeIndex === props.obj?.index || props.obj?.index === 0 ? 'high' : 'auto'
})

const doNothing = () => {
  console.log('doNothing')
}

const onImgError = (e) => {
  tryRefreshOnImageError(e.target?.src)
}

const clickBannerImg = (chatArr) => {
  // 只有点当前居中那张才进入聊天
  if (isActiveSlide()) {
    enterCharacterChatPage(props.character as unknown as Character, chatArr)
  }
}
</script>

<style lang="scss" scoped>
  .banner-character {
    width: 250px;
    height: 300px;
    position: relative;
    clip-path: polygon(10% 0, 100% 0, 90% 100%, 0 100%);

    .img {
      width: 100%;
      height: 100%;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    --title-height: 35px;
    --title-bottom: 25px;

    .description-wrapper {
      width: 100%;
      position: absolute;
      z-index: 101;
      left: 0;
      bottom: calc(var(--title-bottom) + var(--title-height) + 10px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      --description-width: 80%;

      .description-name {
        width: var(--description-width);
        margin-bottom: 0px;

        font-family: SF Pro;
        font-weight: 700;
        font-size: 16px;
        line-height: 30px;
        color: #fff;
      }

      .description {
        width: var(--description-width);
        height: 75px;
        margin-bottom: 0px;
        overflow: hidden;

        line-height: 25px;
        color: #ddd;
        font-family: SF Pro;
        font-weight: 400;
        font-size: 14px;
        letter-spacing: 0%;

        position: relative;

        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        display: -webkit-box;
      }
    }

    .title {
      width: 100%;
      padding: 0 5%;

      height: var(--title-height);
      line-height: var(--title-height);
      background-color: rgba(255, 255, 255, 0.4);
      // background: rgba(255, 255, 255, 0.1);
      // backdrop-filter: blur(5px);

      position: absolute;
      z-index: 101;
      left: 0;
      bottom: var(--title-bottom);

      display: flex;
      justify-content: center;
      align-items: center;
      p{
        margin: 0;
        padding: 5%;

        color: #000;
        font-weight: 500;
        font-style: italic;
        font-size: 18px;
        line-height:100%;

        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .is-show-cover {
      background: linear-gradient(to right, rgba(255, 255, 255, 0.8), rgba(0, 0, 0, 0.8));
      p{
        color: #ffef63;
        font-family: Notable;
        font-weight: 400;
        font-size: 18px;
      }
    }
  }
</style>
