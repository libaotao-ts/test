<template>
  <div class="story-page">
    <story-character-rail
      v-if="characters.length"
      :characters="characters"
      :active-index="windowIndex"
      :is-loading-more="isLoadingMore"
      @select="selectCharacter"
      @scroll="onRailScroll"
    />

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
        :active="!setupCharacter && index === playIndex"
        :mount-video="!setupCharacter && (mediaWindowOpen ? isNormalMediaIndex(index) : isInitialMediaIndex(index))"
        :mount-image="!setupCharacter && (mediaWindowOpen ? isNormalMediaIndex(index) : isInitialMediaIndex(index))"
        :preload-video="!setupCharacter && index === windowIndex"
        :muted="isMuted"
        :show-swipe-hint="showSwipeHint && index === 0"
        @media-ready="openMediaWindow"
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

    <aside v-if="characters.length" class="story-overview" aria-live="polite">
      <div v-if="activeCharacter" class="story-overview-header">
        <div class="story-overview-avatar-wrap">
          <span v-if="avatarLoading" class="story-overview-avatar-loading" aria-label="Loading"></span>
          <img
            v-show="!avatarLoading"
            class="story-overview-avatar"
            :src="activeCharacter.cover || activeCharacter.avatar "
            alt=""
            @load="avatarLoading = false"
            @error="avatarLoading = false"
          />
        </div>
        <div class="story-overview-heading">
          <h1>{{ activeCharacter.name || activeCharacter.original_name }}</h1>
          <p>{{ $t('story.settings') }}</p>
        </div>
      </div>

      <div v-if="activeCharacter" class="story-overview-body">
        <!-- <div class="story-overview-tag">{{ $t('story.setupTitle') }}</div> -->
        <!-- <h2>{{ activeCharacter.name || activeCharacter.original_name }}</h2> -->
        <div v-if="activePersonality.length" class="story-overview-chips">
          <span v-for="tag in activePersonality" :key="tag">{{ tag }}</span>
        </div>
        <section v-if="activeCharacter.bio" class="story-overview-section">
          <h3>{{ $t('story.bioLabel') }}</h3>
          <p>{{ activeCharacter.bio }}</p>
        </section>
        <section v-if="activeCharacter.greeting" class="story-overview-section">
          <h3>{{ $t('story.greetingLabel') }}</h3>
          <p>{{ activeCharacter.greeting }}</p>
        </section>
        <!-- <section v-if="activeCharacter.description" class="story-overview-section">
          <h3>{{ $t('story.descriptionLabel') }}</h3>
          <p>{{ activeCharacter.description }}</p>
        </section> -->
      </div>

      <button
        v-if="activeCharacter"
        class="story-overview-enter pointer"
        type="button"
        :disabled="startingUuid === activeCharacter.uuid"
        @click="onStart(activeCharacter)"
      >
        {{ $t('story.enterTheater') }}
      </button>
    </aside>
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
    <!-- <button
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
    </button> -->

    <!-- overlay：全屏页里侧栏在所有宽度下都当抽屉用，不常驻占掉 200px -->
    <side-menu v-model="isShowSide" overlay></side-menu>

    <!-- 设定弹窗：拿到会话后自己跳到 /story/scene -->
    <story-setup-dialog
      v-if="setupCharacter"
      :character="setupCharacter"
      :auto-enter="isDesktop"
      @close="setupCharacter = null"
    ></story-setup-dialog>
  </div>
</template>

<script setup>
import { logEvent } from '@/utils/logger'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { ref, computed, watch, nextTick, onActivated, onDeactivated } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { useMediaQuery } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import StoryFeedItem from './StoryFeedItem.vue'
import StoryCharacterRail from './StoryCharacterRail.vue'
import StorySetupDialog from './StorySetupDialog.vue'
import { useStoryFeed } from './useStoryFeed'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { findLatestStorySessionByCharacter, resolveStoryScope } from '@/utils/story/storySessionRepository'
import { ensurePersonaBeforeStory } from '@/utils/persona'
useSetFontSize({ min: 16, rem: 0, vw: 0, max: 16 })
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const mainStore = useMainStore()
const setStore = settingStore()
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
  isLoadingMore,
  windowIndex,
  playIndex,
  isMuted,
  rememberCurrentPosition,
  restoreCurrentPosition,
  restorePositionForCharacter,
  retry,
  onScroll,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  toggleMute,
  selectIndex,
  onRailScroll
} = useStoryFeed()

const isDesktop = useMediaQuery('(min-width: 768px)')
// 探索提示只给每个用户第一次进入 Story 流时看一次，跨页面/刷新保留已提示状态。
const STORY_SWIPE_HINT_SEEN_KEY = 'story-swipe-hint-seen'
const getSwipeHintStorageKey = () => {
  let userId = String(user.value?.user_id || '').trim()
  if (!userId) {
    try { userId = String(localStorage.getItem('currentUserId') || '').trim() } catch {}
  }
  return `${STORY_SWIPE_HINT_SEEN_KEY}:${userId || 'anonymous'}`
}
const hasSeenSwipeHint = () => {
  try { return localStorage.getItem(getSwipeHintStorageKey()) === '1' } catch { return false }
}
const markSwipeHintSeen = () => {
  try { localStorage.setItem(getSwipeHintStorageKey(), '1') } catch {}
}
// 只有「进入 Story 流并重新获取首批数据」才显示提示；向下翻页加载更多不重新显示。
const shouldShowSwipeHintAfterLoad = ref(!hasSeenSwipeHint())
const showSwipeHint = ref(false)

// 首批数据加载完成（loading → ready）时才把提示放出来：
// 仅初始化时走这里；向下翻页加载更多不会改 status。
watch(status, (next, previous) => {
  if (next !== 'ready' || previous === 'ready' || !shouldShowSwipeHintAfterLoad.value) return
  shouldShowSwipeHintAfterLoad.value = false
  showSwipeHint.value = characters.value.length > 0
  if (showSwipeHint.value) markSwipeHintSeen()
})

// 从第一张滑到下一张就不再提示；回到第一张也不重新出现。
watch(windowIndex, (index, previousIndex) => {
  if (previousIndex === 0 && index > 0) showSwipeHint.value = false
})

const activeCharacter = computed(() => characters.value[playIndex.value] || null)
const selectCharacter = (characterId) => {
  selectIndex(characterId)
}
const isInitialMediaIndex = (index) => index === windowIndex.value || index === windowIndex.value + 1
const isNormalMediaIndex = (index) => Math.abs(index - windowIndex.value) <= 2
const avatarLoading = ref(true)
const activeAvatarSrc = computed(() => activeCharacter.value?.avatar || activeCharacter.value?.cover || '')
watch(activeAvatarSrc, (src) => {
  avatarLoading.value = Boolean(src)
}, { immediate: true })
const activePersonality = computed(() => {
  const personality = activeCharacter.value?.personality
  return Array.isArray(personality) ? personality.filter(Boolean) : []
})

// 从故事流进入剧场时保存角色 ID，而不是只保存索引；这样即使滚动吸附尚未完成，
// 返回时也能精确回到用户刚点击的那一个 Story。
const pendingReturnCharacterId = ref('')
const mediaWindowOpen = ref(false)

const openMediaWindow = () => {
  mediaWindowOpen.value = true
}

const rememberStoryPosition = () => {
  rememberCurrentPosition()
  const currentCharacter = characters.value[playIndex.value]
  if (currentCharacter) mainStore.setStoryReturnCharacter(currentCharacter)
}

// 路由切换时组件可能还未进入 KeepAlive 的 deactivated 阶段；
// 先在 Story 仍可见时记录一次，避免外部页面回来后丢失最后角色。
watch(() => route.name, (name, previousName) => {
  if (previousName === 'story' && name !== 'story') rememberStoryPosition()
})

const pauseFeedVideos = () => {
  rememberStoryPosition()
  feedRef.value?.querySelectorAll('video').forEach((video) => {
    video.pause()
  })
}
const resumeActiveVideo = () => {
  const item = feedRef.value?.querySelectorAll('.feed-item')[playIndex.value]
  const video = item?.querySelector('video')
  if (!video) return
  video.muted = isMuted.value
  void video.play().catch(() => {
    // 浏览器策略或视频尚未 ready 时，StoryFeedItem 的媒体事件会再次尝试播放。
  })
}
onDeactivated(pauseFeedVideos)
onActivated(async() => {
  // 激活时先等 KeepAlive 完成 DOM 恢复和布局，否则 clientHeight 可能还是 0，
  // restoreCurrentPosition 会无法计算，下一次布局稳定后再恢复。
  await nextTick()
  const restore = (attempt = 0) => {
    if (feedRef.value?.clientHeight) {
      restoreStoryPosition()
      return
    }
    if (attempt < 10) requestAnimationFrame(() => restore(attempt + 1))
  }
  requestAnimationFrame(() => restore())
})

watch(status, (next) => {
  if (next === 'ready' && route.name === 'story') restoreStoryPosition()
})

const restoreStoryPosition = () => {
  // 首批数据还没回来时不能消费返回角色；否则 fetchNext 无法把它插到列表首位。
  const feed = feedRef.value
  if (!characters.value.length || !feed?.clientHeight) return false

  // 外部页面返回时优先按离开前记录的角色 ID 定位，数字索引可能因布局恢复或列表变化失效。
  const pendingCharacterId = pendingReturnCharacterId.value
  pendingReturnCharacterId.value = ''
  const returnedCharacter = mainStore.consumeStoryReturnCharacter()
  const returnedCharacterId = String(returnedCharacter?.uuid || returnedCharacter?._id || '')
  const characterId = pendingCharacterId || returnedCharacterId
  const restored = characterId ? restorePositionForCharacter(characterId) : false
  if (!restored) restoreCurrentPosition()
  onScroll()
  requestAnimationFrame(resumeActiveVideo)
  return true
}

const goToScene = (sessionId) => router.push({
  name: 'story-scene',
  params: route.params.lang ? { lang: route.params.lang } : {},
  query: { sessionId }
})

// 剧场首屏的大图就是角色的 cover（头像是 avatar）。点击时先预热，
// 打开设定弹窗 / 切到剧场时浏览器能直接命中缓存，不用从零握手再等下载。
const preloadStoryMedia = (character) => {
  const sources = [...new Set([character?.cover, character?.avatar].filter(Boolean))]
  sources.forEach((src) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
  })
}

// 点「開始你的故事」：桌面端有历史会话就直接恢复、没有才开设定弹窗；
// 手机端一律先跳「进入剧场」简介页，用户点「進入劇場」后再进场
//（有历史会话也由简介页那一步去恢复，不再直接跳过简介）。
const onStart = async(character) => {
  if (!character?.uuid || startingUuid.value) return
  startingUuid.value = character.uuid
  try {
    // 点了「开始你的故事」就等于已经会操作这一屏了，提示不再出现
    showSwipeHint.value = false
    pendingReturnCharacterId.value = String(character.uuid || character._id || '')
    preloadStoryMedia(character)
    logEvent('click_story_start', { character: character.uuid })

    // 进场前先确认昵称/人设：没有就弹「填昵称 / 创建人设」，设置完成后再继续。
    // 必须放在建会话之前 —— 否则会先白调一次 chat 再补资料。
    const canEnter = await ensurePersonaBeforeStory({
      userId: user.value?.user_id,
      character,
      owner: 'feed'
    })
    if (!canEnter) return

    // 从界面 1 开启新一轮故事链，不能沿用上一轮 A/B/C/D 的返回栈
    mainStore.resetStorySceneSessions()
    if (!isDesktop.value) {
      setupCharacter.value = character
      return
    }
    const scope = resolveStoryScope(user.value?.user_id)
    const latest = await findLatestStorySessionByCharacter(scope, character.uuid, character._id)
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

// 补完昵称/人设后，继续刚才被拦下的进入流程
watch(() => setStore.personaNicknameSavedAt, (value, oldValue) => {
  if (!value || value === oldValue) return
  if (setStore.pendingStoryEntryOwner !== 'feed') return
  const pending = setStore.pendingStoryCharacter
  if (!pending) return
  if (String(setStore.pendingStoryCharacterId) !== String(pending.uuid || pending._id || '')) return
  setStore.pendingStoryCharacter = null
  setStore.pendingStoryCharacterId = ''
  setStore.pendingStoryEntryOwner = ''
  // 用户已经离开故事流：不续跳（keep-alive 下这个 watcher 仍然活着）
  if (route.name !== 'story') return
  void onStart(pending)
})
</script>

<style lang="scss" scoped>
  .story-page {
    // 刻意不用 inset: 0：top 和 bottom 同时存在时 fixed 元素按 layout 视口（≈100vh）
    // 解析，移动端地址栏会盖住每屏底部一截。height: 100dvh 才跟着动态视口走。
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    display: flex;
    background: #000;
    color: #fff;

    .story-overview {
      display: none;
    }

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

  @media (min-width: 768px) {
    .story-feed {
      width: 30%;
      flex: 0 0 30%;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
    }

    .story-page .story-overview {
      position: relative;
      display: flex;
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
      min-height: 0;
      height: 100%;
      box-sizing: border-box;
      flex-direction: column;
      overflow: hidden;
      background: #0b0b11;
      border-left: 1px solid rgba(255, 255, 255, 0.1);
    }

    .story-overview-header {
      flex: 0 0 auto;
      min-width: 0;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: calc(12 / 16 * 1rem);
      padding: calc(22 / 16 * 1rem) calc(28 / 16 * 1rem);
      background: linear-gradient(to bottom, rgba(255, 255, 255, 0.05), transparent);
    }

    .story-overview-avatar {
      width: calc(56 / 16 * 1rem);
      height: calc(56 / 16 * 1rem);
      flex: 0 0 auto;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.28);
    }

    .story-overview-avatar-wrap {
      position: relative;
      width: calc(56 / 16 * 1rem);
      height: calc(56 / 16 * 1rem);
      flex: 0 0 auto;
      overflow: hidden;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.08);
    }

    .story-overview-avatar-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 1.25rem;
      height: 1.25rem;
      margin: -0.625rem;
      border: 2px solid rgba(255, 255, 255, 0.28);
      border-top-color: #ffef63;
      border-radius: 50%;
      animation: story-overview-avatar-spin 0.8s linear infinite;
    }

    @keyframes story-overview-avatar-spin {
      to { transform: rotate(360deg); }
    }

    .story-overview-heading {
      min-width: 0;

      h1 {
        margin: 0;
        overflow: hidden;
        color: #fff;
        font-size: clamp(1.35rem, 2.2vw, 2rem);
        font-weight: 700;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      p {
        margin: 0.25rem 0 0;
        color: rgba(255, 255, 255, 0.58);
        font-size: 0.9rem;
      }
    }

    .story-overview-body {
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      box-sizing: border-box;
      overflow-y: auto;
      padding: 0 calc(28 / 16 * 1rem) calc(18 / 16 * 1rem);
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .story-overview-tag {
        display: inline-block;
        margin-bottom: 1rem;
        padding: 0.45rem 0.9rem;
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        color: rgba(255, 255, 255, 0.9);
      }

      h2 {
        margin: 0 0 1rem;
        color: #fff;
        font-size: clamp(22px, 1.8vw, 32px);
        overflow-wrap: anywhere;
      }
    }

    .story-overview-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
      margin-bottom: 1.2rem;

      span {
        padding: 0.55rem 0.85rem;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.07);
        color: rgba(255, 255, 255, 0.92);
      }
    }

    .story-overview-enter {
      flex: 0 0 auto;
      box-sizing: border-box;
      max-width: 100%;
      width: calc(100% - 56px);
      min-height: calc(52 / 16 * 1rem);
      margin: 0 calc(28 / 16 * 1rem) calc(20 / 16 * 1rem);
      border: 1.5px solid rgba(232, 196, 122, 0.75);
      border-radius: calc(14 / 16 * 1rem);
      background: rgba(20, 18, 28, 0.9);
      color: #f7efdc;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;

      &:disabled {
        cursor: default;
        opacity: 0.6;
      }
    }

    .story-overview-section {
      margin-top: 1rem;
      padding: 1rem 1.1rem;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 1rem;
      background: rgba(255, 255, 255, 0.05);

      h3 {
        margin: 0 0 0.6rem;
        color: rgba(255, 255, 255, 0.58);
        font-size: 0.9rem;
        font-weight: 500;
      }

      p {
        margin: 0;
        color: rgba(255, 255, 255, 0.92);
        font-size: 1rem;
        line-height: 1.7;
        white-space: pre-wrap;
      }
    }
  }
  @media (min-width: 768px) and (max-width: 1024px) {
    // 平板宽度下给媒体流更充足的横向空间；高度仍保持一屏一张。
    .story-feed {
      flex: 0 0 clamp(360px, 44vw, 460px);
      width: clamp(360px, 44vw, 460px);
    }

    .story-page .story-overview {
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
    }

    .story-overview-header,
    .story-overview-body {
      padding-left: calc(18 / 16 * 1rem);
      padding-right: calc(18 / 16 * 1rem);
    }

    .story-overview-enter {
      width: calc(100% - 36px);
      margin-left: calc(18 / 16 * 1rem);
      margin-right: calc(18 / 16 * 1rem);
    }
  }

</style>
