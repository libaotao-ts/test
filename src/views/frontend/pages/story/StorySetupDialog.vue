<template>
  <div class="story-setup" :class="{ 'is-rtl': isRtl, 'is-auto': autoEnter }" role="dialog" aria-modal="true">
    <!-- autoEnter（桌面端点「開始你的故事」直接进场）只借这个组件建会话，
         不渲染设定页的信息卡：否则会先闪一下设定页的布局，再切到剧场，
         看起来就是图片和文字整体下移一下。背景沿用角色视频，只叠一个加载层。 -->
    <!-- 角色图铺满整屏当背景，不再塞在卡片里的框中。
         用 <img> 而不是 CSS background-image：这样才有 error 事件可以兜底 -->
    <img v-if="!mediaVideo" class="story-setup-bg" :src="backgroundSrc" alt="" @error="onBgError" />
    <video
      v-else
      class="story-setup-bg story-setup-video"
      :src="mediaVideo"
      :poster="backgroundSrc"
      autoplay
      muted
      loop
      playsinline
      webkit-playsinline
      @error="onVideoError"
    ></video>

    <template v-if="!autoEnter">
      <div class="story-setup-scrim"></div>

      <div class="story-setup-panel">
        <div class="story-setup-top">
          <button class="story-setup-back pointer" type="button" :aria-label="$t('common.close')" @click="onClose">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <img class="story-setup-avatar" :src="avatarSrc" alt="" @error="onAvatarError" />

          <div class="story-setup-names">
            <div class="story-setup-name">{{ name }}</div>
            <div class="story-setup-sub">{{ $t('story.settings') }}</div>
          </div>
        </div>

        <div class="story-setup-body">
          <div class="story-setup-card">
            <!-- <div class="story-setup-tag">{{ $t('story.setupTitle') }}</div>
            <h2 v-if="name" class="story-setup-title">{{ name }}</h2> -->

            <div v-if="personality.length" class="story-setup-chips">
              <span v-for="tag in personality" :key="tag" class="story-setup-chip">{{ tag }}</span>
            </div>

            <section v-if="bio" class="story-setup-section">
              <div class="story-setup-label">{{ $t('story.bioLabel') }}</div>
              <p class="story-setup-text">{{ bio }}</p>
            </section>

            <section v-if="greeting" class="story-setup-section">
              <div class="story-setup-label">{{ $t('story.greetingLabel') }}</div>
              <p class="story-setup-text">{{ greeting }}</p>
            </section>

            <!-- description 是结构化的角色档案（Name/Age/Personality/Background…），
                 通常最长，放最后；纯文本渲染，靠 white-space: pre-wrap 保留原本的换行 -->
            <!-- <section v-if="description" class="story-setup-section">
              <div class="story-setup-label">{{ $t('story.descriptionLabel') }}</div>
              <p class="story-setup-text">{{ description }}</p>
            </section> -->
          </div>
        </div>

        <div class="story-setup-footer">
          <p v-if="error" class="story-setup-error">{{ error }}</p>
          <button class="story-setup-enter pointer" type="button" :disabled="loading" @click="onEnter">
            {{ loading ? $t('story.preparing') : $t('story.enterTheater') }}
          </button>
        </div>
      </div>
    </template>

    <div v-else class="story-setup-auto" role="status" aria-live="polite">
      <template v-if="error">
        <p class="story-setup-auto-error">{{ error }}</p>
        <button class="story-setup-auto-close pointer" type="button" @click="onClose">
          {{ $t('common.close') }}
        </button>
      </template>
      <template v-else>
        <span class="story-setup-auto-spinner" aria-hidden="true"></span>
        <p>{{ $t('story.preparing') }}</p>
      </template>
    </div>
  </div>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { parseActionParams } from '@/utils/global'
import { userChat } from '@/utils/api'
import {
  createStorySessionId,
  createStorySessionRecord,
  findLatestStorySessionByCharacter,
  resolveStoryScope,
  saveStorySession
} from '@/utils/story/storySessionRepository'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { useCharacterInfo } from '@/store/info/index.ts'
import { storeToRefs } from 'pinia'
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import { getStorePath } from '@/utils/storeEntry'
import { ensurePersonaBeforeStory } from '@/utils/persona'
import { readCachedDefaultPersonaId, bindDefaultPersonaToConversation } from '@/utils/chatPersona'
import { resolveStoryModel } from './useStoryModel'

const props = defineProps({
  // randomCharacters 返回的那个角色对象
  character: { type: Object, default: null },
  // 桌面端简介栏已经展示过设置内容，点击进入时直接创建/恢复剧场会话。
  autoEnter: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])


const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)

// 用命名路由 + lang 参数跳转：硬编码 '/story/scene' 会丢掉语言前缀
const goToScene = (sessionId) => {
  const navigate = route.name === 'story-scene' ? router.replace : router.push
  return navigate({
    name: 'story-scene',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query: { ...route.query, sessionId }
  })
}

const goToStoreFromAction = () => {
  const lang = typeof route.params.lang === 'string' ? `/${route.params.lang}` : ''
  router.push(`${lang}${getStorePath()}`)
}

const loading = ref(false)
// 路由按语言在 afterEach 里设置 html[dir]；弹窗晚于导航挂载，这里直接读即可。
// 宽屏「左图右文」用逻辑属性镜像，只有渐变方向需要这个标记（CSS 渐变没有逻辑方向）。
const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
const error = ref('')

// 关掉弹窗 / 重新发起时自增。在飞的响应回来发现 token 变了就丢弃，
// 不然会出现「用户已经关掉弹窗，页面却自己跳走了」。
let requestToken = 0

// 背景用 cover 而不是 webp_cover：两者是同一张图，但 webp_cover 被压成了
// 320x487 的低清版本（实测 6 个角色都是），铺满全屏会明显发虚，
// 而且体积反而是 cover 的 10~60 倍（1.8~3.4MB vs 57~231KB）。
const backgroundSrc = ref(IMG_DEFAULT)
const coverSrc = computed(() => {
  const c = props.character || {}
  return c.cover || c.webp_cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})
const videoFailed = ref(false)
const mediaVideo = computed(() => (videoFailed.value ? '' : props.character?.video || ''))
watch(coverSrc, (v) => { backgroundSrc.value = v || IMG_DEFAULT }, { immediate: true })
const onBgError = () => { backgroundSrc.value = IMG_DEFAULT }
const onVideoError = () => { videoFailed.value = true }
watch(
  () => [props.character?.uuid, props.character?.video],
  () => { videoFailed.value = false }
)

const avatarSrc = ref(IMG_DEFAULT)
const avatarSrcRaw = computed(() => {
  const c = props.character || {}
  return c.avatar || c.cover || IMG_DEFAULT
})
watch(avatarSrcRaw, (v) => { avatarSrc.value = v || IMG_DEFAULT }, { immediate: true })

// 标题就是角色名（对齐参考图）
const name = computed(() => props.character?.name || props.character?.original_name || '')
const bio = computed(() => props.character?.bio || '')
const description = computed(() => props.character?.description || '')
const greeting = computed(() => props.character?.greeting || '')
const personality = computed(() => {
  const list = props.character?.personality
  return Array.isArray(list) ? list.filter(Boolean) : []
})

const onAvatarError = () => { avatarSrc.value = IMG_DEFAULT }

// model 的解析抽到了 useStoryModel.js，场景页也要用同一套
const onEnter = async() => {
  if (loading.value || !props.character?.uuid) return

  loading.value = true
  const token = ++requestToken

  try {
    // 建会话会调用一次 userChat；先确认昵称/人设，没设置完就不要把这次 chat 打出去。
    const canEnter = await ensurePersonaBeforeStory({
      userId: user.value?.user_id,
      character: props.character,
      owner: 'setup'
    })
    if (token !== requestToken) return
    if (!canEnter) return
    error.value = ''

    const defaultPersonaId = readCachedDefaultPersonaId()
    const scope = resolveStoryScope(user.value?.user_id)

    // 进弹窗后、真正建会话前再查一次：从 feed 点进来时已经查过，但用户可能在弹窗停留期间
    // 另一个标签页/入口已经为该角色建过会话，这里挡住「重复建会话」。
    const existing = await findLatestStorySessionByCharacter(scope, props.character.uuid, props.character._id)
    if (token !== requestToken) return
    if (existing?.sessionId) {
      // 先把目标记录交给新剧场实例，让它不用等 IndexedDB 再渲染。
      setStore.storyScenePendingRecord = existing
      // 先等导航落地再关弹窗：提前关掉会先露出 story 流的原页面（左侧视频 + 右侧简介），
      // 再切到剧场，看起来就是两个页面同时「移动」了一下。
      await goToScene(existing.sessionId)
      emit('close')
      return
    }

    const model = await resolveStoryModel()
    const res = await userChat(
      {
        storymode: true,
        userId: user.value?.user_id,
        character: props.character.uuid,
        model,
        auto_gen: false
      },
      // silent：失败在弹窗里内联提示。全局错误弹窗没有重试入口，
      // 弹出来只会盖住这个弹窗。
      // forceNonStream：剧场的建场请求同样不请求流式，和 StoryScene 保持一致。
      { silent: true, forceNonStream: true }
    )

    if (parseActionParams(res?.action).type === 'store') {
      goToStoreFromAction()
      return
    }

    if (token !== requestToken) return

    const sessionId = createStorySessionId()
    const openingMessage = res?.message || null
    const openingImage = res?.image || res?.message?.image || ''
    // 和普通聊天一致：全局开启期间新建的 Story，自己的模型/记忆上限就是当时的
    // 全局值。关闭全局后显示的是这份值，而不是默认值。
    const globalModelId = String(characterStore.allCharactersModelId || '').trim()
    const globalMemoryLimit = Number(characterStore.allCharactersMemoryLimit || 0)
    const followsGlobal = Boolean(globalModelId && globalMemoryLimit > 0)
    if (res?.conversation) {
      characterStore.clearConversationGlobalModelDisabled(res.conversation)
      if (followsGlobal) {
        characterStore.setConversationModel(globalModelId, res.conversation, false)
        characterStore.setConversationMemoryLimit(globalMemoryLimit, res.conversation, false)
      }
    }
    const sessionRecord = createStorySessionRecord({
      scope,
      userId: user.value?.user_id,
      sessionId,
      character: props.character,
      conversationId: res?.conversation || '',
      persona: defaultPersonaId ? { id: defaultPersonaId } : null,
      model: followsGlobal ? globalModelId : model,
      baseModel: followsGlobal ? globalModelId : '',
      baseMemoryLimit: followsGlobal ? globalMemoryLimit : 0,
      memoryLimit: followsGlobal ? globalMemoryLimit : 0,
      topic: Array.isArray(res?.topic) ? res.topic : [],
      // 新故事是否一开始就套用全局模型；进入故事时据此恢复套用状态
      settings: { storyModelAppliesGlobal: followsGlobal },
      opening: openingMessage ? { ...openingMessage, image: openingImage } : { content: '', image: openingImage }
    })
    await saveStorySession(scope, sessionRecord)
    bindDefaultPersonaToConversation(res?.conversation || '', defaultPersonaId)

    setStore.storyScene = {
      character: props.character,
      conversation: res?.conversation || '',
      topic: Array.isArray(res?.topic) ? res.topic : [],
      opening: openingMessage,
      sessionId,
      model
    }

    // 和上面恢复历史的路径一样：导航完成后再关弹窗，避免先闪回 story 流。
    await goToScene(sessionId)
    // 进入剧场后关闭父页面里缓存的设定弹窗；否则从剧场返回 Story 流时，
    // 被 keep-alive 保留的 story.vue 会再次显示旧的设定页。
    emit('close')
  } catch (err) {
    console.error('开始故事失败:', err)
    if (token === requestToken) error.value = t('story.createFailed')
  } finally {
    if (token === requestToken) loading.value = false
  }
}

// 补完昵称/人设后，自动继续刚才被拦下的进场请求
watch(() => setStore.personaNicknameSavedAt, (value, oldValue) => {
  if (!value || value === oldValue) return
  if (setStore.pendingStoryEntryOwner !== 'setup') return
  if (String(setStore.pendingStoryCharacterId) !== String(props.character?.uuid || '')) return
  setStore.pendingStoryCharacter = null
  setStore.pendingStoryCharacterId = ''
  setStore.pendingStoryEntryOwner = ''
  // 已经离开故事流/剧场：不续跳（keep-alive 下这个 watcher 仍然活着）
  if (route.name !== 'story' && route.name !== 'story-scene') return
  void onEnter()
})

onMounted(() => {
  if (props.autoEnter) onEnter()
})

onBeforeUnmount(() => {
  // 外部直接卸载弹窗（不是点关闭）时也要让在途的建会话请求失效，
  // 避免请求回来后在已卸载的组件上继续改状态或跳路由。
  requestToken += 1
})

const onClose = () => {
  requestToken += 1
  emit('close')
}
</script>

<style lang="scss" scoped>
  .story-setup {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100vh;
    height: 100dvh;
    // 高于侧栏(99)和遮罩(90)：弹窗是模态的
    z-index: 120;
    overflow: hidden;
    background: #000;
  }

  // 桌面端 autoEnter：不画设定页（角色图/信息卡），只在 feed 上盖一层加载遮罩，
  // 避免「设定页布局 → 剧场布局」切换时图片和文字跳一下。
  .story-setup.is-auto {
    background: transparent;
  }
  .story-setup.is-auto .story-setup-bg {
    display: none;
  }
  .story-setup-auto {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    background: rgba(8, 7, 12, 0.5);
    color: rgba(255, 255, 255, 0.82);
    font-size: calc(14 / 16 * 1rem);
    text-align: center;
  }
  .story-setup-auto-spinner {
    width: 1.6rem;
    height: 1.6rem;
    border: 2px solid rgba(255, 255, 255, 0.24);
    border-top-color: #ffef63;
    border-radius: 50%;
    animation: story-setup-auto-spin 0.8s linear infinite;
  }
  @keyframes story-setup-auto-spin {
    to { transform: rotate(360deg); }
  }
  .story-setup-auto-error { margin: 0; color: #ff9b9b; }
  .story-setup-auto-close {
    padding: 0.55rem 1.1rem;
    border: 1px solid rgba(255, 255, 255, 0.24);
    border-radius: 0.5rem;
    background: transparent;
    color: #fff;
  }

  // 桌面端把内容收在居中的一列里，否则一行文字会横跨 1440px，很难读
  .story-setup-panel {
    position: relative;
    width: 100%;
    height: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;

    @media (min-width: 768px) {
      width: 66.6667%;
      max-width: none;
      // 逻辑方向：LTR 时面板在右、RTL 时面板在左（图片镜像到右侧）
      margin-inline-start: 33.3333%;
      background: rgba(10, 9, 15, 0.96);
    }
  }

  .story-setup-bg {
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 33.3333%;
    height: 100%;
    object-fit: cover;
    // 和剧场左侧大图（StoryScene 的 .story-scene-bg）用同一个取景：
    // 点「進入劇場」时图不会上下跳一下
    object-position: center 20%;

    @media (max-width: 767px) {
      width: 100%;
    }
  }

  // 压暗，保证上面卡片里的文字都读得清
  .story-setup-scrim {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      to bottom,
      rgba(8, 6, 14, 0.28) 0%,
      rgba(8, 6, 14, 0.66) 32%,
      rgba(8, 6, 14, 0.88) 70%,
      rgba(8, 6, 14, 0.95) 100%
    );

    @media (min-width: 768px) {
      inset-inline-start: 33.3333%;
      background: linear-gradient(to right, rgba(8, 6, 14, 0.08), rgba(8, 6, 14, 0.96) 18%);
    }

    // 阿拉伯语下遮罩盖住左半屏，渐变方向跟着翻：贴着图片的一侧透明、向面板一侧变暗
    @media (min-width: 768px) {
      .story-setup.is-rtl & {
        background: linear-gradient(to left, rgba(8, 6, 14, 0.08), rgba(8, 6, 14, 0.96) 18%);
      }
    }
  }

  .story-setup-top {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: calc(10 / 16 * 1rem);
    padding: calc(env(safe-area-inset-top, 0px) + 12 / 16 * 1rem) calc(14 / 16 * 1rem) calc(10 / 16 * 1rem);

    .story-setup-back {
      flex: 0 0 auto;
      width: calc(30 / 16 * 1rem);
      height: calc(30 / 16 * 1rem);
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

      // 桌面端是「左图右文」：返回键放到角色图左上角（和剧场里的返回键同一个位置），
      // 不再挤在右侧文字的标题栏里。fixed 是相对视口的，不受右侧面板的盒子影响。
      @media (min-width: 768px) {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 1.25rem);
        // 跟随图片所在的一侧：LTR 在左、RTL 在右
        inset-inline-start: 1.5rem;
        z-index: 3;
        width: 2.5rem;
        height: 2.5rem;
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(8px);

        svg {
          width: 70%;
          height: 70%;
        }
      }
    }

    .story-setup-avatar {
      flex: 0 0 auto;
      width: calc(42 / 16 * 1rem);
      height: calc(42 / 16 * 1rem);
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.35);
    }

    .story-setup-names {
      flex: 1 1 auto;
      min-width: 0;

      .story-setup-name {
        font-size: calc(17 / 16 * 1rem);
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .story-setup-sub {
        margin-top: calc(2 / 16 * 1rem);
        font-size: calc(13 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.62);
      }
    }
  }

  .story-setup-body {
    position: relative;
    z-index: 2;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    // 卡片自己就是滚动区的视觉边界，再挂一条系统滚动条很难看
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    padding: 0 calc(14 / 16 * 1rem);
    // 给底部按钮让位，否则最后一段会被按钮压住
    padding-bottom: calc(96 / 16 * 1rem);
  }

  .story-setup-card {
    border-radius: calc(24 / 16 * 1rem);
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(18, 16, 26, 0.55);
    backdrop-filter: blur(10px);
    padding: calc(18 / 16 * 1rem);

    .story-setup-tag {
      display: inline-block;
      padding: calc(5 / 16 * 1rem) calc(12 / 16 * 1rem);
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.08);
      font-size: calc(13 / 16 * 1rem);
      color: rgba(255, 255, 255, 0.85);
    }

    .story-setup-title {
      margin: calc(14 / 16 * 1rem) 0 0;
      font-size: calc(30 / 16 * 1rem);
      font-weight: 700;
      line-height: 1.2;
      color: #fff;
    }

    .story-setup-chips {
      display: flex;
      flex-wrap: wrap;
      gap: calc(8 / 16 * 1rem);
      margin-top: calc(14 / 16 * 1rem);

      .story-setup-chip {
        padding: calc(5 / 16 * 1rem) calc(12 / 16 * 1rem);
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.08);
        font-size: calc(13 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.92);
        white-space: nowrap;
      }
    }

    .story-setup-section {
      margin-top: calc(14 / 16 * 1rem);
      border-radius: calc(16 / 16 * 1rem);
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      padding: calc(14 / 16 * 1rem);

      .story-setup-label {
        margin-bottom: calc(8 / 16 * 1rem);
        font-size: calc(13 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.55);
      }

      .story-setup-text {
        margin: 0;
        font-size: calc(15 / 16 * 1rem);
        line-height: 1.75;
        color: rgba(255, 255, 255, 0.92);
        white-space: pre-wrap;
      }
    }
  }

  .story-setup-footer {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    padding: calc(12 / 16 * 1rem) calc(14 / 16 * 1rem)
      calc(env(safe-area-inset-bottom, 0px) + 16 / 16 * 1rem);
    background: linear-gradient(to top, rgba(8, 6, 14, 0.96) 55%, rgba(8, 6, 14, 0));

    .story-setup-error {
      margin: 0 0 calc(10 / 16 * 1rem);
      font-size: calc(13 / 16 * 1rem);
      line-height: 1.5;
      color: #ff8a8a;
      text-align: center;
    }

    .story-setup-enter {
      width: 100%;
      height: calc(52 / 16 * 1rem);
      border-radius: calc(14 / 16 * 1rem);
      border: 1.5px solid rgba(232, 196, 122, 0.75);
      background: rgba(20, 18, 28, 0.8);
      backdrop-filter: blur(6px);
      font-size: calc(17 / 16 * 1rem);
      font-weight: 600;
      color: #f7efdc;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

      &:hover:not(:disabled) {
        background: rgba(32, 28, 44, 0.9);
        border-color: #e8c47a;
      }

      &:disabled {
        opacity: 0.6;
        cursor: default;
      }
    }
  }

  // 手机端字号兜底：useSetFontSize 把根字号压到 10px 上下，
  // 上面 calc(n / 16 * 1rem) 写法的正文实际只有 10px 左右，设定页读起来很吃力。
  // 这里只覆盖字号（间距/布局继续用 rem），桌面端保持原来的随视口缩放。
  @media (max-width: 767px) {
    .story-setup-top {
      .story-setup-name { font-size: 17px; }
      .story-setup-sub { font-size: 13px; }
    }

    .story-setup-card {
      .story-setup-tag { font-size: 13px; }
      .story-setup-title { font-size: 28px; }
      .story-setup-chip { font-size: 13px; }

      .story-setup-section {
        .story-setup-label { font-size: 13px; }

        .story-setup-text {
          font-size: 16px;
          line-height: 1.7;
        }
      }
    }

    .story-setup-footer {
      .story-setup-error { font-size: 13px; }
      .story-setup-enter { font-size: 17px; }
    }

    .story-setup-auto { font-size: 14px; }
  }
</style>
