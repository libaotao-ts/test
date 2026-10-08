<template>
  <div class="story-scene" :style="backdropStyle">
    <!-- 桌面端：整幕收在居中的 9:16 竖栏里，两侧用同一张图做模糊背景 -->
    <div v-if="ready" class="story-scene-frame">
      <img class="story-scene-bg" :src="imageSrc" alt="" @error="onImgError" />

      <div class="story-scene-top">
        <button class="story-scene-back pointer" type="button" :aria-label="$t('common.close')" @click="onBack">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <img class="story-scene-avatar" :src="avatarSrc" alt="" @error="onAvatarError" />

        <div class="story-scene-names">
          <div class="story-scene-name">{{ characterName }}</div>
          <div class="story-scene-status">{{ $t('story.reading') }}</div>
        </div>

        <!-- 视觉占位：功能待定 -->
        <div class="story-scene-orb" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 2l6 6-6 14L6 8z" fill="none" stroke="currentColor" stroke-width="1.6"
              stroke-linejoin="round" />
            <path d="M6 8h12" fill="none" stroke="currentColor" stroke-width="1.6" />
          </svg>
        </div>
      </div>

      <div class="story-scene-spacer"></div>

      <div class="story-scene-caption">
        <p class="story-scene-text">{{ openingText }}</p>
      </div>

      <!-- 视觉占位：本轮不接功能 -->
      <div class="story-scene-toolbar">
        <button v-for="tool in TOOLS" :key="tool" class="story-scene-tool" type="button" tabindex="-1" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path :d="TOOL_PATHS[tool]" fill="none" stroke="currentColor" stroke-width="1.7"
              stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { settingStore } from '@/store/notPresist'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

useSetFontSize()

const router = useRouter()
const setStore = settingStore()

const scene = computed(() => setStore.storyScene || {})
const character = computed(() => scene.value.character || null)
const ready = computed(() => Boolean(character.value && scene.value.opening?.content))

const characterName = computed(() => character.value?.name || character.value?.original_name || '')
const openingText = computed(() => scene.value.opening?.content || '')

const imageSrc = ref(IMG_DEFAULT)
const avatarSrc = ref(IMG_DEFAULT)

const posterSrc = computed(() => {
  const c = character.value || {}
  return c.webp_cover || c.cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})
const avatarSrcRaw = computed(() => {
  const c = character.value || {}
  return c.avatar || c.cover || IMG_DEFAULT
})

// 兜底图只走安全字段：photos[] 每项带 paid/price，退到 ultra_hd 会把付费锁图放出来
watch(posterSrc, (v) => { imageSrc.value = v || IMG_DEFAULT }, { immediate: true })
watch(avatarSrcRaw, (v) => { avatarSrc.value = v || IMG_DEFAULT }, { immediate: true })

const onImgError = () => { imageSrc.value = IMG_DEFAULT }
const onAvatarError = () => { avatarSrc.value = IMG_DEFAULT }

const backdropStyle = computed(() => ({ '--story-scene-poster': `url("${imageSrc.value}")` }))

// 刷新会丢：storyScene 存在非持久化的 store 里，没有会话数据就回故事流
onMounted(() => {
  if (!ready.value) router.replace('/story')
})

const onBack = () => {
  if (window.history.state?.back) router.back()
  else router.replace('/story')
}

const TOOLS = ['history', 'feather', 'sun', 'share', 'play']
const TOOL_PATHS = {
  history: 'M12 7v5l3 2M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  feather: 'M19 5c-4 0-9 3-11 9l-3 6 6-3c6-2 9-7 9-11zM9 14l5-5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4',
  share: 'M9 14L20 4M20 4h-5M20 4v5M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5',
  play: 'M7 5l12 7-12 7z'
}
</script>

<style lang="scss" scoped>
  .story-scene {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;
    display: flex;
    justify-content: center;

    // 宽屏下的模糊填充，避免两侧纯黑
    @media (min-width: 768px) {
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: center / cover no-repeat var(--story-scene-poster, none);
        filter: blur(40px) brightness(0.35);
        transform: scale(1.15);
      }
    }
  }

  .story-scene-frame {
    position: relative;
    width: 100%;
    height: 100%;
    max-width: min(100%, 100dvh * 9 / 16);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .story-scene-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 20%;
  }

  .story-scene-top {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: calc(10 / 16 * 1rem);
    padding: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem) calc(14 / 16 * 1rem) calc(12 / 16 * 1rem);
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0));

    .story-scene-back {
      flex: 0 0 auto;
      width: calc(32 / 16 * 1rem);
      height: calc(32 / 16 * 1rem);
      padding: 0;
      border: 0;
      background: transparent;
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;

      svg {
        width: 100%;
        height: 100%;
      }
    }

    .story-scene-avatar {
      flex: 0 0 auto;
      width: calc(40 / 16 * 1rem);
      height: calc(40 / 16 * 1rem);
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.4);
    }

    .story-scene-names {
      flex: 1 1 auto;
      min-width: 0;

      .story-scene-name {
        font-size: calc(16 / 16 * 1rem);
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .story-scene-status {
        margin-top: calc(2 / 16 * 1rem);
        font-size: calc(12 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.7);
      }
    }

    .story-scene-orb {
      flex: 0 0 auto;
      width: calc(36 / 16 * 1rem);
      height: calc(36 / 16 * 1rem);
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;

      svg {
        width: 58%;
        height: 58%;
      }
    }
  }

  .story-scene-spacer {
    flex: 1 1 auto;
    min-height: 0;
  }

  .story-scene-caption {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    padding: calc(18 / 16 * 1rem) calc(18 / 16 * 1rem) calc(16 / 16 * 1rem);
    background: rgba(12, 10, 18, 0.62);
    backdrop-filter: blur(4px);

    .story-scene-text {
      margin: 0;
      font-size: calc(16 / 16 * 1rem);
      line-height: 1.75;
      color: #fff;
      white-space: pre-wrap;
    }
  }

  .story-scene-toolbar {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: calc(12 / 16 * 1rem) calc(22 / 16 * 1rem)
      calc(env(safe-area-inset-bottom, 0px) + 14 / 16 * 1rem);
    background: rgba(12, 10, 18, 0.62);
    backdrop-filter: blur(4px);

    .story-scene-tool {
      width: calc(34 / 16 * 1rem);
      height: calc(34 / 16 * 1rem);
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: rgba(255, 255, 255, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: default;

      svg {
        width: 100%;
        height: 100%;
      }
    }
  }
</style>
