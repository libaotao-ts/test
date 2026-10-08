<template>
  <div class="story-setup" role="dialog" aria-modal="true">
    <div class="story-setup-mask" @click="onClose"></div>

    <div class="story-setup-panel">
      <div class="story-setup-bg" :style="bgStyle"></div>

      <div class="story-setup-header">
        <div class="story-setup-title">
          <span class="story-setup-title-script">Story Setup</span>
          <span class="story-setup-title-main">{{ $t('story.setupTitle') }}</span>
        </div>
        <button class="story-setup-close pointer" type="button" :aria-label="$t('common.close')" @click="onClose">
          <img src="@/assets/pic/close.png" alt="" />
        </button>
      </div>

      <div class="story-setup-body">
        <div class="story-setup-card">
          <div v-if="title" class="story-setup-heading">{{ title }}</div>
          <p v-if="bio" class="story-setup-text">{{ bio }}</p>
          <div v-if="greeting" class="story-setup-bubble">{{ greeting }}</div>
          <img class="story-setup-image" :src="imageSrc" alt="" @error="onImgError" />
        </div>
      </div>

      <div class="story-setup-footer">
        <p v-if="error" class="story-setup-error">{{ error }}</p>
        <button class="story-setup-enter pointer" type="button" :disabled="loading" @click="onEnter">
          <span class="story-setup-spark" aria-hidden="true">✦</span>
          <span class="story-setup-enter-text">
            {{ loading ? $t('story.preparing') : $t('story.enterTheater') }}
          </span>
          <span class="story-setup-spark" aria-hidden="true">✦</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { getModel, userChat } from '@/utils/api'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import { settingStore } from '@/store/notPresist'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const props = defineProps({
  // randomCharacters 返回的那个角色对象
  character: { type: Object, default: null }
})

const emit = defineEmits(['close'])

useSetFontSize()

const { t } = useI18n()
const router = useRouter()
const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const setStore = settingStore()
const { user } = storeToRefs(mainStore)

const loading = ref(false)
const error = ref('')

// 关掉弹窗 / 重新发起时自增。在飞的响应回来发现 token 变了就丢弃，
// 不然会出现「用户已经关掉弹窗，页面却自己跳走了」。
let requestToken = 0

const imageSrc = ref(IMG_DEFAULT)
const posterSrc = computed(() => {
  const c = props.character || {}
  return c.webp_cover || c.cover || c.thumbnail_cover || c.avatar || IMG_DEFAULT
})
// 兜底图只走安全字段：photos[] 每项带 paid/price，退到 ultra_hd 会把付费锁图放出来
watch(posterSrc, (value) => { imageSrc.value = value || IMG_DEFAULT }, { immediate: true })

const bgStyle = computed(() => ({ backgroundImage: `url("${imageSrc.value}")` }))

// 标题优先取 description 里的 "Title:" 那一行，取不到退回角色名。
// 这个映射是对着参考图猜的，看着不对改这里就行。
const title = computed(() => {
  const description = props.character?.description || ''
  const matched = description.match(/^[ \t]*Title:[ \t]*(.+)$/im)
  return matched?.[1]?.trim() || props.character?.name || ''
})

const bio = computed(() => props.character?.bio || '')
const greeting = computed(() => props.character?.greeting || '')

const onImgError = () => { imageSrc.value = IMG_DEFAULT }

// 与聊天页保持一致（chat-content.vue:2193-2208）：按 id 升序取第一个当默认，
// store 里已经有选择就沿用，保证两个页面用的是同一个 model。
const resolveModel = async() => {
  if (characterStore.model) return characterStore.model
  try {
    const res = await getModel()
    if (!Array.isArray(res) || !res.length) return ''
    res.sort((a, b) => a.id - b.id)
    const clientId = res[0]?.client_id || ''
    if (clientId) characterStore.model = clientId
    return clientId
  } catch (err) {
    console.error('获取 model 列表失败:', err)
    return ''
  }
}

const onEnter = async() => {
  if (loading.value || !props.character?.uuid) return

  loading.value = true
  error.value = ''
  const token = ++requestToken

  try {
    const model = await resolveModel()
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
      { silent: true }
    )

    if (token !== requestToken) return

    setStore.storyScene = {
      character: props.character,
      conversation: res?.conversation || '',
      topic: Array.isArray(res?.topic) ? res.topic : [],
      opening: res?.message || null
    }

    router.push('/story/scene')
  } catch (err) {
    console.error('开始故事失败:', err)
    if (token === requestToken) error.value = t('story.createFailed')
  } finally {
    if (token === requestToken) loading.value = false
  }
}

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
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .story-setup-mask {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.72);
  }

  .story-setup-panel {
    position: relative;
    width: 100%;
    max-width: calc(560 / 16 * 1rem);
    height: 100%;
    max-height: 100dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  // 角色图铺满整个弹窗底，压暗+模糊，保证上面的文字都读得清
  .story-setup-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    filter: blur(14px) brightness(0.4);
    transform: scale(1.1);
  }

  .story-setup-header {
    position: relative;
    flex: 0 0 auto;
    padding: calc(env(safe-area-inset-top, 0px) + 18 / 16 * 1rem) calc(16 / 16 * 1rem) calc(12 / 16 * 1rem);
    display: flex;
    align-items: center;
    justify-content: center;

    .story-setup-title {
      display: flex;
      flex-direction: column;
      align-items: center;
      line-height: 1.15;

      .story-setup-title-script {
        font-family: Georgia, 'Times New Roman', serif;
        font-style: italic;
        font-size: calc(13 / 16 * 1rem);
        letter-spacing: 0.12em;
        color: rgba(255, 255, 255, 0.85);
      }

      .story-setup-title-main {
        font-family: Georgia, 'Times New Roman', serif;
        font-weight: 700;
        font-size: calc(26 / 16 * 1rem);
        letter-spacing: 0.02em;
        color: #fff;
      }
    }

    .story-setup-close {
      position: absolute;
      top: calc(env(safe-area-inset-top, 0px) + 16 / 16 * 1rem);
      right: calc(16 / 16 * 1rem);
      width: calc(36 / 16 * 1rem);
      height: calc(36 / 16 * 1rem);
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;

      &:dir(rtl) {
        right: auto;
        left: calc(16 / 16 * 1rem);
      }

      img {
        width: 50%;
        height: 50%;
        object-fit: contain;
      }
    }
  }

  .story-setup-body {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    padding: 0 calc(16 / 16 * 1rem);
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }

  .story-setup-card {
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: calc(20 / 16 * 1rem);
    background: rgba(24, 22, 34, 0.62);
    backdrop-filter: blur(8px);
    padding: calc(20 / 16 * 1rem);
    margin-bottom: calc(16 / 16 * 1rem);

    .story-setup-heading {
      font-family: Georgia, 'Times New Roman', serif;
      font-weight: 700;
      font-size: calc(20 / 16 * 1rem);
      line-height: 1.35;
      color: #fff;
      text-align: center;
      margin-bottom: calc(14 / 16 * 1rem);
    }

    .story-setup-text {
      font-size: calc(14 / 16 * 1rem);
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.86);
      margin: 0 0 calc(14 / 16 * 1rem);
      white-space: pre-wrap;
    }

    .story-setup-bubble {
      font-size: calc(14 / 16 * 1rem);
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.9);
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: calc(14 / 16 * 1rem);
      padding: calc(12 / 16 * 1rem) calc(14 / 16 * 1rem);
      margin-bottom: calc(14 / 16 * 1rem);
      white-space: pre-wrap;
    }

    .story-setup-image {
      display: block;
      width: 100%;
      border-radius: calc(14 / 16 * 1rem);
      object-fit: cover;
    }
  }

  .story-setup-footer {
    position: relative;
    flex: 0 0 auto;
    padding: calc(10 / 16 * 1rem) calc(16 / 16 * 1rem)
      calc(env(safe-area-inset-bottom, 0px) + 18 / 16 * 1rem);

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
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: calc(10 / 16 * 1rem);
      border-radius: 999px;
      border: 1px solid rgba(255, 239, 99, 0.55);
      background: rgba(20, 20, 39, 0.7);
      backdrop-filter: blur(6px);
      cursor: pointer;
      transition: background-color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

      &:hover:not(:disabled) {
        background: rgba(20, 20, 39, 0.85);
        border-color: #ffef63;
      }

      &:disabled {
        opacity: 0.6;
        cursor: default;
      }

      .story-setup-enter-text {
        font-size: calc(17 / 16 * 1rem);
        font-weight: 600;
        color: #ffef63;
      }

      .story-setup-spark {
        font-size: calc(12 / 16 * 1rem);
        line-height: 1;
        color: #ffef63;
      }
    }
  }
</style>
