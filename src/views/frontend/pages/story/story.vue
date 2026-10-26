<template>
  <div class="story-page">
    <!-- 竖屏全屏视频流：一屏一个角色，上下滑动切换 -->
    <div
      ref="feedRef"
      class="story-feed"
      @scroll.passive="onScroll"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <story-feed-item
        v-for="(character, index) in characters"
        :key="character._id"
        class="feed-item"
        :character="character"
        :active="index === playIndex"
        :mount-video="Math.abs(index - windowIndex) <= 2"
        :preload-video="Math.abs(index - windowIndex) <= 1"
        :muted="isMuted"
        @start="onStart"
      />

      <!-- 末尾：到底 或者 翻页失败后的重试 -->
      <div v-if="characters.length && (!hasMore || tailError)" class="feed-item story-tail">
        <template v-if="tailError">
          <div class="story-tail-text">{{ $t('story.loadFailed') }}</div>
          <button class="story-pill-btn pointer" type="button" @click="retry">
            {{ $t('story.retry') }}
          </button>
        </template>
        <div v-else class="story-tail-text">{{ $t('story.noMore') }}</div>
      </div>
    </div>

    <!-- 首屏：加载中 / 空 / 失败 -->
    <div v-if="status !== 'ready'" class="story-state">
      <img v-if="status === 'loading'" class="story-state-loading" src="@/assets/pic/loading.svg" alt="" />
      <template v-else>
        <div class="story-state-text">
          {{ status === 'empty' ? $t('story.empty') : $t('story.loadFailed') }}
        </div>
        <button class="story-pill-btn pointer" type="button" @click="retry">
          {{ $t('story.retry') }}
        </button>
      </template>
    </div>

    <!-- 顶栏被隐藏了，页面自己给一个菜单入口。
         弹窗打开时收起：桌面端弹窗是居中的，这两个按钮会在半透明遮罩下透出来。 -->
    <button
      v-if="!setupCharacter"
      class="story-icon-btn story-menu-btn pointer"
      type="button"
      :title="$t('story.menu')"
      :aria-label="$t('story.menu')"
      @click="isShowSide = true"
    >
      <img src="@/assets/pic/side-menu.png" alt="" />
    </button>

    <!-- 浏览器禁止非静音自动播放，所以一律静音起播，声音由这里手动打开 -->
    <button
      v-if="!setupCharacter"
      class="story-icon-btn story-mute-btn pointer"
      type="button"
      :title="isMuted ? $t('story.unmute') : $t('story.mute')"
      :aria-label="isMuted ? $t('story.unmute') : $t('story.mute')"
      @click="toggleMute"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
        <path
          v-if="isMuted"
          d="M16.5 9.5l5 5M21.5 9.5l-5 5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
        <path
          v-else
          d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>
    </button>

    <!-- overlay：全屏页里侧栏在所有宽度下都当抽屉用，不常驻占掉 200px -->
    <side-menu v-model="isShowSide" overlay></side-menu>

    <!-- 设定弹窗：拿到会话后自己跳到 /story/scene -->
    <story-setup-dialog
      v-if="setupCharacter"
      :character="setupCharacter"
      @close="setupCharacter = null"
    ></story-setup-dialog>
  </div>
</template>

<script setup>
import { logEvent } from '@/utils/logger'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import StoryFeedItem from './StoryFeedItem.vue'
import StorySetupDialog from './StorySetupDialog.vue'
import { useStoryFeed } from './useStoryFeed'
import { useMainStore } from '@/store/main'
import { findLatestStorySessionByCharacter, resolveStoryScope } from '@/utils/story/storySessionRepository'

useSetFontSize()

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)

const isShowSide = ref(false)
// 当前打开设定弹窗的角色；null 表示弹窗关闭
const setupCharacter = ref(null)
// 正在查历史会话的角色 uuid：防止连点开多个弹窗 / 重复请求
const startingUuid = ref('')

const {
  feedRef,
  characters,
  status,
  hasMore,
  tailError,
  windowIndex,
  playIndex,
  isMuted,
  retry,
  onScroll,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  toggleMute
} = useStoryFeed()

const goToScene = (sessionId) => router.push({
  name: 'story-scene',
  params: route.params.lang ? { lang: route.params.lang } : {},
  query: { sessionId }
})

// 点「開始你的故事」：先看这个角色有没有存过的剧场会话。
// 有 → 直接回到上次流程（不建新会话、不请求接口）；没有 → 才开设定弹窗新建。
const onStart = async(character) => {
  if (!character?.uuid || startingUuid.value) return
  logEvent('click_story_start', { character: character.uuid })
  startingUuid.value = character.uuid
  try {
    const scope = resolveStoryScope(user.value?.user_id)
    const latest = await findLatestStorySessionByCharacter(scope, character.uuid)
    if (latest?.sessionId) {
      logEvent('story_resume_from_feed', { character: character.uuid, conversation: latest.conversationId || '' })
      goToScene(latest.sessionId)
      return
    }
    setupCharacter.value = character
  } catch (err) {
    // 读取历史失败时不能当成「没有历史」直接建新会话 —— 那样会凭空多出一个会话。
    console.error('查询剧场历史失败:', err)
    ElMessage({ showClose: true, message: t('story.historyLoadFailed'), type: 'error' })
  } finally {
    startingUuid.value = ''
  }
}
</script>

<style lang="scss" scoped>
  .story-page {
    // 刻意不用 inset: 0：top 和 bottom 同时存在时 fixed 元素按 layout 视口（≈100vh）
    // 解析，移动端地址栏会盖住每屏底部一截。height: 100dvh 才跟着动态视口走。
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background: #000;
    color: #fff;

    .story-feed {
      height: 100%;
      overflow-y: scroll;
      overflow-x: hidden;
      scroll-snap-type: y mandatory;
      // 不把滚动冒泡给 <html>，顺带挡掉 Chrome/Android 的下拉刷新
      overscroll-behavior-y: contain;
      // 必须是 pan-y：写成 none 会让浏览器交出自己的纵向滚动，
      // 惯性、回弹、被系统弹窗打断后的恢复就全得手写
      touch-action: pan-y;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      user-select: none;
      -webkit-user-select: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .feed-item {
        position: relative;
        // 等于容器 clientHeight，所以 scrollTop / clientHeight 是精确的整数下标
        height: 100%;
        scroll-snap-align: start;
        // 一次手势只过一个角色（Firefox 不支持，会连跳，先接受）
        scroll-snap-stop: always;
        overflow: hidden;
      }
    }

    .story-tail {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: calc(16 / 16 * 1rem);
      background: #000;

      .story-tail-text {
        font-size: calc(15 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-state {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 3;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: calc(16 / 16 * 1rem);
      background: #000;

      .story-state-loading {
        width: calc(40 / 16 * 1rem);
        height: calc(40 / 16 * 1rem);
      }

      .story-state-text {
        font-size: calc(15 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-pill-btn {
      height: calc(40 / 16 * 1rem);
      padding: 0 calc(22 / 16 * 1rem);
      border-radius: 999px;
      border: 1px solid rgba(255, 239, 99, 0.55);
      background: rgba(20, 20, 39, 0.55);
      color: #ffef63;
      font-size: calc(15 / 16 * 1rem);
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;

      &:hover {
        background: rgba(20, 20, 39, 0.75);
        border-color: #ffef63;
      }
    }

    // z-index 80：低于侧栏遮罩(90)和侧栏本体(99)，
    // 侧栏展开时点这里等于点遮罩、直接收起，符合直觉
    .story-icon-btn {
      position: absolute;
      z-index: 80;
      width: calc(40 / 16 * 1rem);
      height: calc(40 / 16 * 1rem);
      padding: 0;
      border-radius: 50%;
      // 描边是为了在明亮画面上也有轮廓：只靠半透明底，遇到白墙这种背景会糊掉
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      cursor: pointer;
      transition: background-color 0.2s ease;

      &:hover {
        background: rgba(0, 0, 0, 0.65);
      }

      img,
      svg {
        width: 55%;
        height: 55%;
        object-fit: contain;
      }
    }

    .story-menu-btn {
      top: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem);
      left: calc(12 / 16 * 1rem);

      &:dir(rtl) {
        left: auto;
        right: calc(12 / 16 * 1rem);
      }
    }

    .story-mute-btn {
      top: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem);
      right: calc(12 / 16 * 1rem);

      &:dir(rtl) {
        right: auto;
        left: calc(12 / 16 * 1rem);
      }
    }
  }
</style>
