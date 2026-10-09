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
          <div class="story-scene-status">{{ statusText }}</div>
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

      <!-- 点这块文字 → 拉分支选项；拿到后换成下面的选择面板 -->
      <div v-if="!panelOpen" class="story-scene-caption" @click="advanceStory">
        <p class="story-scene-text">{{ captionText }}</p>
        <p v-if="choicesError" class="story-scene-hint is-error">{{ choicesError }}</p>
      </div>

      <div v-else class="story-scene-choices">
        <div class="story-scene-choices-head">
          <div class="story-scene-choices-title">{{ $t('story.chooseNext') }}</div>
          <div class="story-scene-choices-sub">{{ $t('story.orTypeYourOwn') }}</div>
        </div>

        <button
          v-for="(choice, index) in choices"
          :key="choice.id"
          class="story-scene-choice pointer"
          type="button"
          :disabled="busy"
          @click="onPick(choice)"
        >
          <span class="story-scene-choice-spark" aria-hidden="true">✦</span>
          <span class="story-scene-choice-text">{{ index + 1 }}. {{ choice.text }}</span>
          <span class="story-scene-choice-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5l8 7-8 7z" fill="currentColor" />
            </svg>
          </span>
        </button>

        <p v-if="choicesError" class="story-scene-hint is-error">{{ choicesError }}</p>

        <div class="story-scene-input">
          <input
            ref="inputRef"
            v-model="customText"
            class="story-scene-input-field"
            type="text"
            :disabled="busy"
            :placeholder="$t('story.inputPlaceholder')"
          />
          <button
            class="story-scene-input-send pointer"
            type="button"
            :disabled="busy"
            :aria-label="$t('story.inputPlaceholder')"
            @click="onPickCustom"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="1.9"
                stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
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
import { userChat } from '@/utils/api'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { logEvent } from '@/utils/logger'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { resolveStoryModel } from './useStoryModel'

useSetFontSize()

const { t } = useI18n()
const router = useRouter()
const mainStore = useMainStore()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)

const scene = computed(() => setStore.storyScene || {})
const character = computed(() => scene.value.character || null)
const ready = computed(() => Boolean(character.value && scene.value.opening?.content))

const characterName = computed(() => character.value?.name || character.value?.original_name || '')

// 底部那段文字：初始是开场白，之后每次选完分支会被 AI 的新回复替换
const captionText = ref('')
watch(() => scene.value.opening?.content, (v) => { captionText.value = v || '' }, { immediate: true })

const imageSrc = ref(IMG_DEFAULT)
const avatarSrc = ref(IMG_DEFAULT)

// 背景用 cover：它和 webp_cover 是同一张画，但 webp_cover 被压成了 320x487 的低清版
// （实测体积反而是 cover 的 10~60 倍），铺满全屏会明显发虚
const posterSrc = computed(() => {
  const c = character.value || {}
  return c.cover || c.webp_cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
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

// --- 分支选择 ---
const choices = ref([])
const panelOpen = ref(false)
const loadingChoices = ref(false)
const sending = ref(false)
const choicesError = ref('')
const customText = ref('')
const inputRef = ref(null)

// 拉选项和发选项都算在生成，顶栏都显示「撰寫中」
const busy = computed(() => loadingChoices.value || sending.value)

// 顶栏状态三态：生成中是「撰寫中」，面板开着是「分支選擇」，平时是「閱讀中」
const statusText = computed(() => {
  if (busy.value) return t('story.writing')
  if (panelOpen.value) return t('story.branchStatus')
  return t('story.reading')
})

// 刷新会丢：storyScene 存在非持久化的 store 里，没有会话数据就回故事流
onMounted(() => {
  if (!ready.value) router.replace('/story')
})

const onBack = () => {
  if (window.history.state?.back) router.back()
  else router.replace('/story')
}

// 点底部文字 → 用 continue:true 推进一步。
// 这一步的返回有两种形态（实测）：
//   给 choices  → 说明轮到玩家做选择了，弹面板
//   给 message  → 只是剧情往前推了一段，把底部文字顶掉即可
const advanceStory = async() => {
  if (busy.value || panelOpen.value) return

  const conversation = scene.value.conversation
  if (!conversation) return

  loadingChoices.value = true
  choicesError.value = ''

  try {
    const model = await resolveStoryModel()
    const res = await userChat(
      {
        storymode: true,
        userId: user.value?.user_id,
        conversation,
        model,
        auto_gen: false,
        continue: true
      },
      // silent：失败在这块文字下面内联提示，不弹全局弹窗
      { silent: true }
    )

    const list = Array.isArray(res?.choices) ? res.choices : []
    if (list.length) {
      choices.value = list
      panelOpen.value = true
      logEvent('story_choices_open', { conversation })
    } else if (res?.message?.content) {
      captionText.value = res.message.content
      logEvent('story_advance', { conversation })
    } else {
      choicesError.value = t('story.choicesFailed')
    }
  } catch (err) {
    console.error('推进故事失败:', err)
    choicesError.value = t('story.choicesFailed')
  } finally {
    loadingChoices.value = false
  }
}

// 选中的那一句作为用户的 message 发出去，返回的新 message.content 顶掉底部文字
const sendChoice = async(raw) => {
  const text = String(raw || '').trim()
  if (!text || busy.value) return

  const conversation = scene.value.conversation
  if (!conversation) return

  sending.value = true
  choicesError.value = ''

  try {
    const model = await resolveStoryModel()
    const res = await userChat(
      {
        storymode: true,
        userId: user.value?.user_id,
        conversation,
        model,
        auto_gen: false,
        message: { content: text, ts: Date.now() }
      },
      { silent: true }
    )

    if (res?.message?.content) captionText.value = res.message.content

    // 收起面板并清掉这一轮选项；下次点底部文字会重新拉一轮
    panelOpen.value = false
    choices.value = []
    customText.value = ''
    logEvent('story_choice_sent', { conversation })
  } catch (err) {
    console.error('发送分支选择失败:', err)
    // 面板留着，用户可以直接重选
    choicesError.value = t('story.sendFailed')
  } finally {
    sending.value = false
  }
}

const onPick = (choice) => {
  // 「寫下自己的」那一项不是一句台词，点它只把焦点交给输入框
  if (choice?.id === 'choice_custom') {
    nextTick(() => inputRef.value?.focus())
    return
  }
  logEvent('story_choice_pick', {
    choice: choice?.id || '',
    conversation: scene.value.conversation || ''
  })
  sendChoice(choice?.text)
}

const onPickCustom = () => {
  if (!customText.value.trim()) {
    inputRef.value?.focus()
    return
  }
  logEvent('story_choice_pick', {
    choice: 'choice_custom',
    conversation: scene.value.conversation || ''
  })
  sendChoice(customText.value)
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
    bottom:10%;
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    padding: calc(18 / 16 * 1rem) calc(18 / 16 * 1rem) calc(16 / 16 * 1rem);
    background: rgba(12, 10, 18, 0.62);
    backdrop-filter: blur(4px);
    cursor: pointer;

    .story-scene-text {
      margin: 0;
      font-size: calc(16 / 16 * 1rem);
      line-height: 1.75;
      color: #fff;
      white-space: pre-wrap;
    }

    .story-scene-hint {
      margin: calc(8 / 16 * 1rem) 0 0;
      font-size: calc(13 / 16 * 1rem);
      color: rgba(255, 255, 255, 0.6);

      &.is-error {
        color: #ff8a8a;
      }
    }
  }

  // 分支选择面板：占掉文字的槽位，把它顶上去
  .story-scene-choices {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    margin: 0 calc(14 / 16 * 1rem) calc(10 / 16 * 1rem);
    padding: calc(16 / 16 * 1rem);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: calc(20 / 16 * 1rem);
    background: rgba(18, 16, 26, 0.78);
    backdrop-filter: blur(10px);

    .story-scene-choices-head {
      margin-bottom: calc(12 / 16 * 1rem);

      .story-scene-choices-title {
        font-size: calc(20 / 16 * 1rem);
        font-weight: 700;
        color: #fff;
      }

      .story-scene-choices-sub {
        margin-top: calc(4 / 16 * 1rem);
        font-size: calc(13 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .story-scene-choice {
      width: 100%;
      display: flex;
      align-items: center;
      gap: calc(10 / 16 * 1rem);
      padding: calc(12 / 16 * 1rem) calc(12 / 16 * 1rem);
      margin-bottom: calc(8 / 16 * 1rem);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: calc(12 / 16 * 1rem);
      background: rgba(255, 255, 255, 0.06);
      text-align: start;
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease;

      &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 239, 99, 0.5);
      }

      &:disabled {
        opacity: 0.45;
        cursor: default;
      }

      .story-scene-choice-spark {
        flex: 0 0 auto;
        font-size: calc(12 / 16 * 1rem);
        line-height: 1;
        color: #ffef63;
      }

      .story-scene-choice-text {
        flex: 1 1 auto;
        min-width: 0;
        font-size: calc(15 / 16 * 1rem);
        line-height: 1.5;
        color: #fff;
      }

      .story-scene-choice-arrow {
        flex: 0 0 auto;
        width: calc(16 / 16 * 1rem);
        height: calc(16 / 16 * 1rem);
        color: rgba(255, 255, 255, 0.75);

        svg {
          width: 100%;
          height: 100%;
        }
      }
    }

    .story-scene-hint {
      margin: 0 0 calc(10 / 16 * 1rem);
      font-size: calc(13 / 16 * 1rem);
      color: rgba(255, 255, 255, 0.6);

      &.is-error {
        color: #ff8a8a;
      }
    }

    .story-scene-input {
      display: flex;
      align-items: center;
      gap: calc(8 / 16 * 1rem);
      margin-top: calc(4 / 16 * 1rem);

      .story-scene-input-field {
        flex: 1 1 auto;
        min-width: 0;
        height: calc(40 / 16 * 1rem);
        padding: 0 calc(12 / 16 * 1rem);
        border: 0;
        background: transparent;
        color: #fff;
        font-size: calc(15 / 16 * 1rem);
        outline: none;

        &::placeholder {
          color: rgba(255, 255, 255, 0.45);
        }
      }

      .story-scene-input-send {
        flex: 0 0 auto;
        width: calc(34 / 16 * 1rem);
        height: calc(34 / 16 * 1rem);
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        svg {
          width: 55%;
          height: 55%;
        }

        &:disabled {
          opacity: 0.45;
          cursor: default;
        }
      }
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
