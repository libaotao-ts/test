<template>
  <Teleport to="body">
    <div v-if="visible" class="story-history" role="dialog" aria-modal="true" :aria-label="$t('story.historyTitle')" @click.self="emit('close')">
      <section class="story-history-panel">
        <!-- 详情：逐条查看某一会话的对话（用户回复、AI 回复、图片） -->
        <template v-if="detailRecord">
          <header class="story-history-header">
            <div class="story-history-headline">
              <button class="story-history-back pointer" type="button" :aria-label="$t('story.historyBack')" @click="emit('back')">‹</button>
              <div>
                <h2>{{ detailRecord.character?.name || detailRecord.character?.original_name || $t('story.settingsUnnamed') }}</h2>
                <p>{{ $t('story.historyTranscript') }}</p>
              </div>
            </div>
            <button class="story-history-close pointer" type="button" :aria-label="$t('common.close')" @click="emit('close')">×</button>
          </header>

          <div v-if="detailLoading" class="story-history-state">{{ $t('story.historyTranscriptLoading') }}</div>
          <div v-else-if="detailError" class="story-history-state is-error">
            <p>{{ detailError }}</p>
            <button class="story-history-retry pointer" type="button" @click="emit('retry')">{{ $t('story.retry') }}</button>
          </div>
          <template v-else>
            <div class="story-history-transcript">
              <div v-if="!detailMessages.length" class="story-history-state">{{ $t('story.historyNoMessages') }}</div>
              <article
                v-for="event in detailMessages"
                :key="event.id"
                class="story-history-message"
                :class="isUserEvent(event) ? 'is-user' : 'is-assistant'"
              >
                <div class="story-history-message-head">
                  <span>{{ isUserEvent(event) ? $t('story.historyYou') : (detailRecord.character?.name || detailRecord.character?.original_name || $t('story.historyAssistant')) }}</span>
                  <span v-if="isUserEvent(event)" class="story-history-quill" aria-hidden="true">✎</span>
                </div>
                <p v-if="event.content" class="story-history-message-text">{{ event.content }}</p>
                <ul v-if="event.choices?.length" class="story-history-choices">
                  <li v-for="choice in event.choices" :key="choice.id || choice.text">{{ choice.text }}</li>
                </ul>
                <img
                  v-if="event.image"
                  class="story-history-message-image"
                  :src="event.image"
                  alt=""
                  @error="onImageError(event)"
                />
              </article>
            </div>

            <div class="story-history-footer">
              <button class="story-history-resume pointer" type="button" :disabled="Boolean(openingId)" @click="emit('resume', detailRecord)">
                {{ openingId ? $t('story.historyResuming') : $t('story.historyResume') }}
              </button>
            </div>
          </template>
        </template>

        <!-- 列表 -->
        <template v-else>
          <header class="story-history-header">
            <div>
              <h2>{{ $t('story.historyTitle') }}</h2>
              <p>{{ $t('story.historySubtitle') }}</p>
            </div>
            <button class="story-history-close pointer" type="button" :aria-label="$t('common.close')" @click="emit('close')">×</button>
          </header>

          <div class="story-history-search">
            <input v-model="query" type="search" :placeholder="$t('story.historySearch')" />
          </div>

          <div v-if="loading" class="story-history-state">{{ $t('story.historyLoading') }}</div>
          <div v-else-if="error" class="story-history-state is-error">
            <p>{{ error }}</p>
            <button class="story-history-retry pointer" type="button" @click="emit('retry')">{{ $t('story.retry') }}</button>
          </div>
          <div v-else-if="!filteredSessions.length" class="story-history-state">
            {{ $t('story.historyEmpty') }}
          </div>
          <div v-else class="story-history-list">
            <article v-for="item in filteredSessions" :key="item.sessionId" class="story-history-item">
              <button class="story-history-main pointer" type="button" @click="emit('view', item)">
                <img :src="item.character?.avatar || item.character?.cover || item.character?.webp_cover || fallbackImage" alt="" />
                <span class="story-history-copy">
                  <strong>{{ item.character?.name || item.character?.original_name || $t('story.settingsUnnamed') }}</strong>
                  <small>{{ formatDate(item.updatedAt) }} · {{ item.beatCount || 0 }} {{ $t('story.historyBeats') }}</small>
                  <em>{{ item.lastPreview || $t('story.historyNoPreview') }}</em>
                </span>
                <span class="story-history-arrow" aria-hidden="true">›</span>
              </button>
              <button class="story-history-delete pointer" type="button" :aria-label="$t('story.historyDelete')" @click.stop="emit('delete', item)">×</button>
            </article>
          </div>
        </template>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import IMG_DEFAULT from '@/assets/pic/img_default.png'

const props = defineProps({
  visible: { type: Boolean, default: false },
  sessions: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  openingId: { type: String, default: '' },
  // 详情：选中会话的完整记录（含 events），由父组件读取后传进来
  detailRecord: { type: Object, default: null },
  detailLoading: { type: Boolean, default: false },
  detailError: { type: String, default: '' }
})
const emit = defineEmits(['close', 'view', 'resume', 'delete', 'retry', 'back'])
const query = ref('')
const fallbackImage = IMG_DEFAULT
// 图片加载失败的 event id：只隐藏那张图，正文和其余消息保持不变
const brokenImages = ref([])

watch(() => props.visible, (visible) => {
  if (!visible) {
    query.value = ''
    brokenImages.value = []
  }
})

const isUserEvent = (event) => event?.role === 'user' || event?.type === 'user-choice' || event?.type === 'user-custom'

// 只渲染「消息」：opening / assistant-beat 显示为 AI 回复，user-choice / user-custom 显示为用户回复。
// choices 事件本身是选项提示（正文为空），不单独占一条消息。
const detailMessages = computed(() => {
  const events = Array.isArray(props.detailRecord?.events) ? props.detailRecord.events : []
  return events.filter((event) => {
    if (brokenImages.value.includes(event.id) && !String(event.content || '').trim()) return false
    if (event.type === 'choices') return false
    if (event.type === 'opening' || event.type === 'assistant-beat') {
      return Boolean(String(event.content || '').trim() || event.image)
    }
    if (event.type === 'user-choice' || event.type === 'user-custom') {
      return Boolean(String(event.content || '').trim())
    }
    return Boolean(String(event.content || '').trim() || event.image)
  })
})

const onImageError = (event) => {
  brokenImages.value = [...brokenImages.value, event.id]
}

const filteredSessions = computed(() => {
  const value = query.value.trim().toLowerCase()
  if (!value) return props.sessions
  return props.sessions.filter((item) => {
    const haystack = [item.character?.name, item.character?.original_name, item.lastPreview, item.model, item.persona?.name]
      .filter(Boolean).join(' ').toLowerCase()
    return haystack.includes(value)
  })
})

const formatDate = (value) => {
  if (!value) return ''
  try { return new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) } catch { return '' }
}
</script>

<style lang="scss" scoped>
.story-history { position: fixed; inset: 0; z-index: 140; background: rgba(0, 0, 0, 0.62); }
.story-history-panel { position: absolute; top: 0; right: 0; bottom: 0; width: min(100%, 28rem); display: flex; flex-direction: column; overflow: hidden; background: #242021; color: #fff; box-shadow: -1rem 0 3rem rgba(0, 0, 0, 0.35); }
.story-history-header { flex: 0 0 auto; display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; padding: calc(env(safe-area-inset-top, 0px) + 1.1rem) 1.1rem 0.8rem; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
.story-history-headline { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }
.story-history-header h2 { margin: 0; font-size: 1.2rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.story-history-header p { margin: 0.3rem 0 0; color: rgba(255, 255, 255, 0.55); font-size: 0.78rem; }
.story-history-close { width: 2rem; height: 2rem; padding: 0; border: 0; background: transparent; color: #fff; font-size: 1.8rem; line-height: 1; }
.story-history-back { width: 2rem; height: 2rem; padding: 0; border: 0; background: transparent; color: #fff; font-size: 1.6rem; line-height: 1; }
.story-history-search { flex: 0 0 auto; padding: 0.8rem 1rem; }
.story-history-search input { box-sizing: border-box; width: 100%; height: 2.5rem; padding: 0 0.8rem; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 0.6rem; outline: none; background: rgba(255, 255, 255, 0.07); color: #fff; }
.story-history-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 0 0.8rem calc(env(safe-area-inset-bottom, 0px) + 1rem); }
.story-history-item { position: relative; display: flex; align-items: center; gap: 0.25rem; margin-bottom: 0.55rem; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 0.75rem; background: rgba(255, 255, 255, 0.06); }
.story-history-main { display: flex; align-items: center; gap: 0.7rem; flex: 1; min-width: 0; padding: 0.65rem; border: 0; background: transparent; color: #fff; text-align: left; }
.story-history-main img { flex: 0 0 auto; width: 3rem; height: 3rem; border-radius: 0.55rem; object-fit: cover; }
.story-history-copy { display: grid; min-width: 0; flex: 1; gap: 0.15rem; }
.story-history-copy strong, .story-history-copy small, .story-history-copy em { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.story-history-copy strong { font-size: 0.9rem; }
.story-history-copy small { color: rgba(255, 255, 255, 0.5); font-size: 0.7rem; }
.story-history-copy em { color: rgba(255, 255, 255, 0.72); font-size: 0.76rem; font-style: normal; }
.story-history-arrow { margin-right: 0.35rem; color: rgba(255, 239, 99, 0.85); font-size: 1.6rem; }
.story-history-delete { flex: 0 0 auto; width: 2rem; height: 2rem; margin-right: 0.35rem; border: 0; border-radius: 50%; background: transparent; color: rgba(255, 255, 255, 0.55); font-size: 1.3rem; }
.story-history-delete:hover { background: rgba(255, 255, 255, 0.1); color: #ff9b9b; }
.story-history-state { display: grid; place-items: center; min-height: 8rem; padding: 1.5rem; color: rgba(255, 255, 255, 0.6); text-align: center; }
.story-history-state.is-error { color: #ff9b9b; }
.story-history-retry { margin-top: 0.75rem; padding: 0.55rem 1rem; border: 1px solid rgba(255, 239, 99, 0.55); border-radius: 0.5rem; background: transparent; color: #ffef63; }
.story-history-transcript { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 0.85rem 0.9rem; scrollbar-width: thin; scrollbar-color: rgba(255, 239, 99, 0.55) transparent; }
.story-history-transcript::-webkit-scrollbar { width: 0.45rem; }
.story-history-transcript::-webkit-scrollbar-track { background: transparent; }
.story-history-transcript::-webkit-scrollbar-thumb { border-radius: 999px; background: rgba(255, 239, 99, 0.55); }
.story-history-transcript::-webkit-scrollbar-thumb:hover { background: rgba(255, 239, 99, 0.8); }
.story-history-message { margin-bottom: 0.75rem; padding: 0.7rem 0.8rem; border-radius: 0.75rem; background: rgba(255, 255, 255, 0.06); }
.story-history-message.is-user { background: rgba(120, 106, 200, 0.18); }
.story-history-message-head { display: flex; align-items: center; justify-content: space-between; color: rgba(255, 255, 255, 0.65); font-size: 0.74rem; }
.story-history-quill { color: rgba(255, 255, 255, 0.7); }
.story-history-message-text { margin: 0.4rem 0 0; font-size: 0.9rem; line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
.story-history-choices { margin: 0.45rem 0 0; padding-left: 1rem; color: rgba(255, 255, 255, 0.7); font-size: 0.8rem; }
.story-history-message-image { display: block; width: 100%; margin-top: 0.55rem; border-radius: 0.6rem; object-fit: contain; }
.story-history-footer { flex: 0 0 auto; padding: 0.8rem 1rem calc(env(safe-area-inset-bottom, 0px) + 0.9rem); border-top: 1px solid rgba(255, 255, 255, 0.1); }
.story-history-resume { width: 100%; height: 2.9rem; border: 0; border-radius: 0.7rem; background: #ffef63; color: #1b1a20; font-size: 0.95rem; font-weight: 700; }
.story-history-resume:disabled { opacity: 0.55; }
@media (max-width: 767px) { .story-history-panel { top: auto; width: 100%; max-height: 88dvh; border-radius: 1.2rem 1.2rem 0 0; } }
</style>
