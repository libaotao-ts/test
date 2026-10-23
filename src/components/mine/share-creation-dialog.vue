<template>
  <Teleport to="body">
    <Transition name="share-dialog">
      <div
        v-if="modelValue"
        class="share-dialog-overlay"
        role="presentation"
        @click.self="close"
      >
        <section
          class="share-dialog-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-creation-dialog-title"
          tabindex="-1"
        >
          <button class="share-dialog-close" type="button" :aria-label="t('common.close')" @click="close">
            <span aria-hidden="true"></span>
          </button>

          <header class="share-dialog-hero">
            <div class="share-dialog-eyebrow">{{ t('benefits.shareCreation.eyebrow') }}</div>
            <h2 id="share-creation-dialog-title" class="share-dialog-title">
              {{ t('benefits.shareCreation.title') }}
            </h2>
            <p class="share-dialog-description">
              {{ t('benefits.shareCreation.description') }}
            </p>
          </header>

          <main class="share-dialog-content">
            <section class="share-reward-panel">
              <img class="share-reward-gem" src='@/assets/pic/coinsIcn.png' alt="" aria-hidden="true" />
              <div class="share-reward-copy">
                <h3>{{ t('benefits.shareCreation.rewardTitle') }}</h3>
                <p>{{ t('benefits.shareCreation.rewardDescription') }}</p>
              </div>
            </section>

            <section class="share-panel share-social-panel">
              <h3 class="share-panel-title">{{ t('benefits.shareCreation.socialTitle') }}</h3>
              <p class="share-panel-description">
                {{ t('benefits.shareCreation.socialDescription') }}
              </p>

              <button
                class="share-hashtag"
                type="button"
                :aria-label="t('benefits.shareCreation.copyHashtagAria', { hashtag: '#EmaraChat' })"
                @click="copyHashtag"
              >
                <span class="share-hashtag-value">#EmaraChat</span>
                <span class="share-hashtag-action">
                  {{ t('benefits.shareCreation.copyHashtagAction') }}
                </span>
              </button>

              <div class="share-platform-grid">
                <a
                  v-for="platform in platforms"
                  :key="platform.name"
                  class="share-platform-button"
                  :href="platform.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span
                    class="share-platform-icon"
                    :class="`share-platform-icon--${platform.icon}`"
                    :style="platform.iconStyle"
                    aria-hidden="true"
                  >
                    <svg
                      v-if="platform.icon === 'x'"
                      viewBox="0 0 24 24"
                      role="img"
                    >
                      <path
                        fill="currentColor"
                        d="M18.9 2H22l-6.77 7.74L23.2 22h-6.23l-4.88-6.38L6.5 22H3.37l7.24-8.28L1 2h6.39l4.42 5.84L18.9 2Zm-1.09 18.2h1.73L6.49 3.7H4.64l13.17 16.5Z"
                      />
                    </svg>
                    <svg
                      v-else-if="platform.icon === 'youtube'"
                      viewBox="0 0 24 24"
                      role="img"
                    >
                      <path
                        fill="currentColor"
                        d="M21.58 7.19a2.79 2.79 0 0 0-1.96-1.97C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.62.47a2.79 2.79 0 0 0-1.96 1.97A29.13 29.13 0 0 0 2 12a29.13 29.13 0 0 0 .42 4.81 2.79 2.79 0 0 0 1.96 1.97c1.69.47 7.62.47 7.62.47s5.93 0 7.62-.47a2.79 2.79 0 0 0 1.96-1.97A29.13 29.13 0 0 0 22 12a29.13 29.13 0 0 0-.42-4.81ZM10 15.27V8.73L15.65 12 10 15.27Z"
                      />
                    </svg>
                    <svg
                      v-else-if="platform.icon === 'instagram'"
                      viewBox="0 0 24 24"
                      role="img"
                    >
                      <rect
                        x="3.15"
                        y="3.15"
                        width="17.7"
                        height="17.7"
                        rx="5.3"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="4.1"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      />
                      <circle cx="17.45" cy="6.65" r="1.15" fill="currentColor" />
                    </svg>
                    <svg
                      v-else-if="platform.icon === 'tiktok'"
                      viewBox="0 0 24 24"
                      role="img"
                    >
                      <path
                        fill="#25f4ee"
                        d="M14.35 2h3.1a5.3 5.3 0 0 0 4.45 4.45v3.22a8.47 8.47 0 0 1-4.42-1.32v6.97a6.5 6.5 0 1 1-6.5-6.5c.34 0 .68.03 1 .08v3.3a3.24 3.24 0 1 0 2.37 3.12V2Z"
                      />
                      <path
                        fill="#fe2c55"
                        transform="translate(-.55 .42)"
                        d="M14.35 2h3.1a5.3 5.3 0 0 0 4.45 4.45v3.22a8.47 8.47 0 0 1-4.42-1.32v6.97a6.5 6.5 0 1 1-6.5-6.5c.34 0 .68.03 1 .08v3.3a3.24 3.24 0 1 0 2.37 3.12V2Z"
                      />
                      <path
                        fill="#fff"
                        d="M14.35 2h3.1a5.3 5.3 0 0 0 4.45 4.45v3.22a8.47 8.47 0 0 1-4.42-1.32v6.97a6.5 6.5 0 1 1-6.5-6.5c.34 0 .68.03 1 .08v3.3a3.24 3.24 0 1 0 2.37 3.12V2Z"
                      />
                    </svg>
                    <svg
                      v-else-if="platform.icon === 'discord'"
                      viewBox="0 0 24 24"
                      role="img"
                    >
                      <path
                        fill="currentColor"
                        d="M19.6 5.18A17.7 17.7 0 0 0 15.3 3.8l-.53 1.08a16.4 16.4 0 0 0-5.53 0L8.7 3.8a17.7 17.7 0 0 0-4.3 1.38C1.76 9.1 1.1 12.92 1.42 16.69a17.8 17.8 0 0 0 5.35 2.7l1.3-1.77a11 11 0 0 1-1.8-.87l.44-.34a12.7 12.7 0 0 0 10.58 0l.44.34c-.57.34-1.17.63-1.8.87l1.3 1.77a17.8 17.8 0 0 0 5.35-2.7c.38-4.38-.63-8.16-3.28-11.51ZM8.55 14.32c-1 0-1.82-.92-1.82-2.05s.8-2.05 1.82-2.05 1.84.92 1.82 2.05c0 1.13-.8 2.05-1.82 2.05Zm6.9 0c-1 0-1.82-.92-1.82-2.05s.8-2.05 1.82-2.05 1.84.92 1.82 2.05c0 1.13-.8 2.05-1.82 2.05Z"
                      />
                    </svg>
                  </span>
                  <span class="share-platform-name">{{ platform.label }}</span>
                  <span class="share-platform-open" aria-hidden="true">↗</span>
                </a>
              </div>
            </section>

            <section class="share-panel share-rules-panel">
              <h3 class="share-panel-title">{{ t('benefits.shareCreation.rulesTitle') }}</h3>
              <div class="share-rules-list">
                <p>{{ t('benefits.shareCreation.rule1') }}</p>
                <p>{{ t('benefits.shareCreation.rule2') }}</p>
                <p>{{ t('benefits.shareCreation.rule3') }}</p>
                <p>{{ t('benefits.shareCreation.rule4') }}</p>
                <p>{{ t('benefits.shareCreation.rule5') }}</p>
              </div>
              <p class="share-rules-note">
                {{ t('benefits.shareCreation.rulesNote') }}
              </p>
            </section>

            <section class="share-submit-section">
              <h3 class="share-section-title">{{ t('benefits.shareCreation.linkTitle') }}</h3>
              <div class="share-link-field">
                <svg
                  class="share-link-icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M431.8 350c36.8 0 71.5 7.9 104.3 23.6 24.6 11.6 46.8 27.4 66.8 47.3 19.9 19.9 35.7 42.2 47.3 66.7-15.8 15.8-34.8 23.6-57 23.6-7.8 0-15.6-1.2-23.6-3.5-13.4-21.8-31.8-40.1-53.6-53.6-25.8-15.7-53.9-23.6-84.1-23.6-21 0-41.4 4-61.1 12-19.7 8-37.4 19.8-52.9 35.3l-121 121c-15.5 15.5-27.3 33.2-35.3 52.9-7.9 19.4-12 40.1-12 61.1s4 41.4 12 61.1c8 19.8 19.7 37.4 35.3 52.9 15.6 15.6 33.2 27.3 52.9 35.3 19.4 7.9 40.2 12 61.2 12s41.4-4 61.1-12c19.7-8 37.4-19.8 52.9-35.3l84.7-84.7c26.9 7.3 54.7 11 83.5 11 4.6 0 11.1-0.2 19.5-0.6-3.2 3.5-6.4 7-9.7 10.4l-121 121c-23.3 23.3-49.7 40.9-79.3 52.9-29.1 11.9-60.3 18-91.8 18s-62.2-6-91.8-18.1c-29.7-12.1-56.1-29.7-79.3-52.8-23.3-23.3-40.9-49.7-52.9-79.2-11.9-29.1-18-60.3-18-91.8s6.1-62.7 18-91.8c12-29.5 29.6-55.9 52.9-79.2l121-121c2.3-2.3 5.8-5.5 10.4-9.8 22.5-20 47.6-35.1 75.3-45.5 27.7-10.3 56.1-15.5 85.3-15.6zM714.1 67.8c31.5 0 62.7 6.1 91.8 18 29.5 11.9 55.9 29.6 79.3 52.9 23.3 23.3 41 49.7 52.9 79.2 11.9 29.2 18 60.3 17.9 91.8 0 31.5-6.1 62.1-18.1 91.8-12.1 29.7-29.7 56.1-52.8 79.2l-121 121c-2.3 2.4-5.8 5.6-10.4 9.8-22.4 20-47.5 35.1-75.3 45.5-27.3 10.3-56.2 15.6-85.4 15.6-36.7 0-71.5-7.9-104.3-23.6-24.6-11.6-46.8-27.4-66.8-47.3-19.9-19.9-35.7-42.2-47.3-66.7 15.7-15.8 34.7-23.6 57-23.6 7.8 0 15.7 1.2 23.6 3.5 13.4 21.8 31.7 40.1 53.5 53.6 25.9 15.7 53.9 23.6 84.1 23.6 21 0 41.4-4 61.1-12 19.8-8 37.4-19.8 52.9-35.3l121-121c15.6-15.5 27.3-33.2 35.3-52.9 7.9-19.4 12-40.1 12-61.1s-4-41.4-12-61.1c-8-19.8-19.8-37.4-35.3-52.9-15.6-15.6-33.2-27.3-52.9-35.3-19.4-7.9-40.2-12-61.1-12-21 0-41.4 4-61.1 12-19.8 8-37.4 19.8-52.9 35.3L515 280.5c-26.9-7.3-54.7-11-83.5-11-4.6 0-11.1 0.2-19.5 0.6 3.2-3.5 6.4-7 9.8-10.4l121-121c23.1-23.1 49.5-40.7 79.2-52.8 29.9-12.1 60.5-18.2 92.1-18.1z"
                  />
                </svg>
                <input
                  v-model="postUrl"
                  type="url"
                  inputmode="url"
                  autocomplete="url"
                  :placeholder="t('benefits.shareCreation.linkPlaceholder')"
                  :aria-label="t('benefits.shareCreation.linkAria')"
                />
                <button
                  v-if="postUrl"
                  class="share-link-clear"
                  type="button"
                  :aria-label="t('benefits.shareCreation.clearLinkAria')"
                  @click="clearPostUrl"
                >
                  ×
                </button>
              </div>

              <label class="share-confirm">
                <input v-model="confirmed" type="checkbox" />
                <span class="share-confirm-box" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="m3.25 8.1 2.85 2.75 6.65-6.3" />
                  </svg>
                </span>
                <span>{{ t('benefits.shareCreation.brandConfirm') }}</span>
              </label>

              <button
                class="share-submit-button"
                :class="{ 'is-ready': canSubmit }"
                type="button"
                :disabled="!canSubmit || submitting"
                @click="submitCreation"
              >
                {{ submitting ? t('benefits.shareCreation.submitting') : t('benefits.shareCreation.submit') }}
              </button>
            </section>

            <section v-if="submissions.length" class="share-history-section">
              <div class="share-history-heading">
                <h3 class="share-section-title">{{ t('benefits.shareCreation.historyTitle') }}</h3>
                <button
                  class="share-history-refresh"
                  type="button"
                  :disabled="statusLoading"
                  @click="fetchSubmissionStatus"
                >
                  {{ statusLoading ? t('benefits.shareCreation.updating') : t('benefits.shareCreation.updateStatus') }}
                </button>
              </div>

              <article
                v-for="submission in submissions"
                :key="submission.id || `${submission.platform}-${submission.created_at}`"
                class="share-history-card"
              >
                <div class="share-history-copy">
                  <h4>{{ getPlatformLabel(submission.platform) }}</h4>
                  <p>{{ formatSubmissionUrl(submission.post_url) }}</p>
                </div>
                <span
                  class="share-history-status"
                  :class="`is-${String(submission.status || 'pending').toLowerCase()}`"
                >
                  {{ getStatusLabel(submission.status) }}
                </span>
              </article>
            </section>

            <footer class="share-balance">
              <span>{{ t('benefits.shareCreation.balance') }}</span>
              <strong>{{ displayGems }}</strong>
            </footer>
          </main>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useMainStore } from '@/store/main'
import http from '@/utils/http'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  gems: {
    type: [Number, String],
    default: 0
  }
})

const emit = defineEmits(['update:modelValue', 'close'])

const { t } = useI18n()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const postUrl = ref('')
const confirmed = ref(false)
const submissions = ref([])
const statusLoading = ref(false)
const submitting = ref(false)
const displayGems = ref(props.gems)
const canSubmit = computed(() => Boolean(postUrl.value.trim()) && confirmed.value)
let previousActiveElement = null
let statusRequestId = 0

const clearPostUrl = () => {
  postUrl.value = ''
}

const imageExtensions = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'])
const videoExtensions = new Set(['mp4', 'mov', 'webm', 'm4v'])

const platformLabels = {
  x: 'X',
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  discord: 'Discord'
}

const statusTranslationKeys = {
  pending: 'benefits.shareCreation.statusPending',
  reviewing: 'benefits.shareCreation.statusPending',
  processing: 'benefits.shareCreation.statusPending',
  approved: 'benefits.shareCreation.statusApproved',
  passed: 'benefits.shareCreation.statusApproved',
  accepted: 'benefits.shareCreation.statusApproved',
  rejected: 'benefits.shareCreation.statusRejected',
  declined: 'benefits.shareCreation.statusRejected',
  rewarded: 'benefits.shareCreation.statusRewarded'
}

const platforms = [
  {
    name: 'x',
    label: 'X',
    icon: 'x',
    iconStyle: { color: '#ffffff' },
    url: 'https://x.com/emarachat',
    action: 'aichat://action?type=elink&link=https%3A%2F%2Fx.com%2Femarachat&app_link=twitter%3A%2F%2Fuser%3Fscreen_name%3Demarachat',

  },
  {
    name: 'youtube',
    label: 'YouTube',
    icon: 'youtube',
    iconStyle: { color: '#ff0033' },
    url: 'https://www.youtube.com/@EmaraChatOfficial',
    action: 'aichat://action?type=elink&link=https%3A%2F%2Fwww.youtube.com%2F%40EmaraChatOfficialapp_link=youtube%3A%2F%2Fwww.youtube.com%2F%40EmaraChatOfficial'
  },
  {
    name: 'instagram',
    label: 'Instagram',
    icon: 'instagram',
    iconStyle: { color: '#ffffff' },
    url: 'https://www.instagram.com/emarachat',
    action: 'aichat://action?type=elink&link=https%3A%2F%2Fwww.instagram.com%2Femarachat%2Fapp_link=instagram%3A%2F%2Fuser%3Fusername%3Demarachat'
  },
  {
    name: 'tiktok',
    label: 'TikTok',
    icon: 'tiktok',
    iconStyle: null,
    url: 'https://www.tiktok.com/@emarachat',
    action: 'aichat://action?type=elink&link=https%3A%2F%2Fwww.tiktok.com%2F%40emarachatapp_link=tiktok%3A%2F%2Fuser%3Fusername%3Demarachat'
  },
  {
    name: 'discord',
    label: 'Discord',
    icon: 'discord',
    iconStyle: { color: '#5865f2' },
    url: 'https://discord.com/'
  }
]

const getPlatformLabel = (platform) => {
  const key = String(platform || '').toLowerCase()
  return platformLabels[key] || platform || t('benefits.shareCreation.defaultPlatform')
}

const getStatusLabel = (status) => {
  const key = String(status || 'pending').toLowerCase()
  return t(statusTranslationKeys[key] || statusTranslationKeys.pending)
}

const formatSubmissionUrl = (value) => {
  try {
    const url = new URL(String(value || '').trim())
    return url.pathname === '/'
      ? url.hostname
      : `${url.hostname}${url.pathname}`.replace(/\/$/, '')
  } catch {
    return String(value || '')
      .replace(/^https?:\/\//i, '')
      .split(/[?#]/)[0]
      .replace(/\/$/, '')
  }
}

const parseSocialUrl = (value) => {
  try {
    const url = new URL(String(value || '').trim())
    if (!['http:', 'https:'].includes(url.protocol)) return null
    return url
  } catch {
    return null
  }
}

const getMediaTypeFromUrl = (url) => {
  const queryMediaType = [
    'mediaType',
    'media_type',
    'media',
    'type'
  ]
    .map(key => String(url.searchParams.get(key) || '').toLowerCase())
    .find(value => value === 'image' || value === 'video')

  if (queryMediaType) return queryMediaType

  const extension = url.pathname.split('.').pop()?.toLowerCase()
  if (imageExtensions.has(extension)) return 'image'
  if (videoExtensions.has(extension)) return 'video'
  return 'unknown'
}

const fetchSubmissionStatus = async() => {
  const userId = String(user.value?.user_id || '')
  if (!userId) return

  const requestId = ++statusRequestId
  statusLoading.value = true

  try {
    const response = await http.post(
      '/v3/ai/social-promotion/status',
      { userId },
      { silent: true }
    )

    if (requestId !== statusRequestId) return

    submissions.value = Array.isArray(response?.submissions)
      ? response.submissions
      : []

    if (response?.gems !== undefined && response?.gems !== null) {
      displayGems.value = response.gems
    }
  } catch (error) {
    if (requestId === statusRequestId) {
      ElMessage.error(t('benefits.shareCreation.fetchError'))
    }
    console.error('获取社媒分享状态失败:', error)
  } finally {
    if (requestId === statusRequestId) {
      statusLoading.value = false
    }
  }
}

const submitCreation = async() => {
  if (submitting.value) return

  const parsedUrl = parseSocialUrl(postUrl.value)
  if (!parsedUrl) {
    ElMessage.warning(t('benefits.shareCreation.invalidUrl'))
    return
  }

  if (!confirmed.value) {
    ElMessage.warning(t('benefits.shareCreation.confirmRequired'))
    return
  }

  const userId = String(user.value?.user_id || '')
  if (!userId) return

  submitting.value = true

  try {
    const response = await http.post(
      '/v3/ai/social-promotion/submissions',
      {
        userId,
        url: postUrl.value.trim(),
        mediaType: getMediaTypeFromUrl(parsedUrl),
        brandConfirmed: confirmed.value
      },
      { silent: true }
    )

    const submission = response?.submission
    if (submission) {
      submissions.value = [
        submission,
        ...submissions.value.filter(item => item.id !== submission.id)
      ]
    }

    postUrl.value = ''
    confirmed.value = false
    ElMessage.success(t('benefits.shareCreation.submitSuccess'))
  } catch (error) {
    const serverMessage = error.response?.data?.error
    ElMessage.error(serverMessage || t('benefits.shareCreation.submitFailed'))
    console.error('提交社媒分享失败:', error)
  } finally {
    submitting.value = false
  }
}

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const copyHashtag = async() => {
  const hashtag = '#EmaraChat'
  let copied = false

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(hashtag)
      copied = true
    }
  } catch {
    copied = false
  }

  if (!copied) {
    const textarea = document.createElement('textarea')
    textarea.value = hashtag
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    copied = document.execCommand('copy')
    textarea.remove()
  }

  if (copied) {
    ElMessage.success(t('benefits.shareCreation.copySuccess'))
  } else {
    ElMessage.error(t('benefits.shareCreation.copyFailed'))
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && props.modelValue) close()
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      previousActiveElement = document.activeElement
      requestAnimationFrame(() => {
        document.querySelector('.share-dialog-sheet')?.focus({ preventScroll: true })
      })
      fetchSubmissionStatus()
    } else {
      previousActiveElement?.focus?.({ preventScroll: true })
      previousActiveElement = null
    }
  },
  { immediate: true }
)

watch(
  () => props.gems,
  (value) => {
    displayGems.value = value
  }
)

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style lang="scss" scoped>
  .share-dialog-overlay {
    position: fixed;
    inset: 0;
    z-index: 1200;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    box-sizing: border-box;
    padding: 12px 10px 0;
    overflow: hidden;
    background:
      radial-gradient(circle at 50% 105%, rgba(102, 73, 126, 0.22), transparent 46%),
      rgba(14, 12, 17, 0.88);
    backdrop-filter: blur(4px);
    -webkit-tap-highlight-color: transparent;
  }

  .share-dialog-sheet {
    --share-purple-gradient: linear-gradient(90deg, #72508f 0%, #513667 54%, #302143 100%);
    --share-purple-border: rgba(151, 111, 181, 0.3);
    --share-purple-surface: rgba(31, 26, 38, 0.94);
    --share-purple-muted: #a99eb3;
    position: relative;
    width: min(100%, 660px);
    max-height: calc(100dvh - 12px);
    overflow-x: hidden;
    overflow-y: auto;
    box-sizing: border-box;
    border: 1px solid rgba(133, 94, 161, 0.38);
    border-bottom: 0;
    border-radius: 42px 42px 0 0;
    outline: none;
    color: #f7f3fa;
    background:
      radial-gradient(circle at 88% -8%, rgba(126, 85, 157, 0.26), transparent 33%),
      linear-gradient(155deg, #1c1722 0%, #151219 48%, #100e14 100%);
    box-shadow:
      0 24px 80px rgba(0, 0, 0, 0.58),
      inset 0 1px 0 rgba(223, 199, 238, 0.08);
    scrollbar-width: none;

    &::-webkit-scrollbar {
      width: 0;
      height: 0;
    }

    button,
    input {
      font: inherit;
    }

    button,
    a {
      -webkit-tap-highlight-color: transparent;
    }
  }

  .share-dialog-close {
    position: absolute;
    top: 26px;
    right: 28px;
    z-index: 4;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: #d8cbe2;
    background: rgba(118, 77, 147, 0.14);
    cursor: pointer;
    transition: color 160ms ease, background-color 160ms ease;

    &:hover {
      color: #ffffff;
      background: rgba(133, 91, 163, 0.26);
    }

    span {
      position: relative;
      width: 25px;
      height: 25px;
      transform: rotate(45deg);

      &::before,
      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 25px;
        height: 3px;
        border-radius: 999px;
        background: currentColor;
        transform: translate(-50%, -50%);
      }

      &::after {
        transform: translate(-50%, -50%) rotate(90deg);
      }
    }

    &:focus-visible {
      outline: 2px solid #c4a0dc;
      outline-offset: 2px;
    }
  }

  .share-dialog-hero {
    padding: 38px 28px 24px;
  }

  .share-dialog-eyebrow {
    padding-right: 52px;
    color: #c2a2d8;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .share-dialog-title {
    margin: 12px 0 0;
    color: #ffffff;
    font-size: clamp(30px, 7.2vw, 34px);
    font-weight: 700;
    line-height: 1.16;
    letter-spacing: 0.01em;
  }

  .share-dialog-description {
    max-width: 560px;
    margin: 12px 0 0;
    color: var(--share-purple-muted);
    font-size: 16px;
    line-height: 1.5;
  }

  .share-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 0 14px calc(28px + env(safe-area-inset-bottom));
  }

  .share-reward-panel {
    min-height: 94px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-sizing: border-box;
    padding: 16px 22px;
    border-radius: 18px;
    border: 1px solid rgba(176, 132, 202, 0.35);
    background:
      radial-gradient(circle at 90% 10%, rgba(219, 178, 239, 0.13), transparent 38%),
      var(--share-purple-gradient);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      0 14px 34px rgba(14, 9, 20, 0.25);
  }

  .share-reward-gem {
    flex: 0 0 50px;
    width: 50px;
    height: 42px;
    object-fit: contain;
  }

  .share-reward-copy {
    min-width: 0;

    h3 {
      margin: 0;
      color: #ffffff;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.3;
      color: #C2A2D8;
    }

    p {
      margin: 8px 0 0;
      color: #e0d6e6;
      font-size: 14px;
      line-height: 1.45;
    }
  }

  .share-panel {
    box-sizing: border-box;
    border: 1px solid var(--share-purple-border);
    border-radius: 18px;
    background:
      linear-gradient(145deg, rgba(38, 30, 47, 0.95), rgba(23, 19, 29, 0.96));
    box-shadow: inset 0 1px 0 rgba(238, 218, 248, 0.035);
  }

  .share-social-panel {
    padding: 22px 18px 18px;
  }

  .share-rules-panel {
    padding: 20px 18px;
  }

  .share-panel-title {
    margin: 0;
    color: #ffffff;
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
  }

  .share-panel-description {
    margin: 8px 0 0;
    color: var(--share-purple-muted);
    font-size: 14px;
    line-height: 1.55;
  }

  .share-hashtag {
    width: 100%;
    min-height: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 18px;
    padding: 10px 16px;
    box-sizing: border-box;
    border: 1px dashed rgba(179, 135, 204, 0.55);
    border-radius: 16px;
    color: inherit;
    text-align: left;
    background: rgba(57, 39, 71, 0.48);
    cursor: pointer;
    transition: border-color 160ms ease, background-color 160ms ease;

    &:hover {
      border-color: #c19bd8;
      background: rgba(74, 51, 91, 0.58);
    }

    &:focus-visible {
      outline: 2px solid #c4a0dc;
      outline-offset: 2px;
    }
  }

  .share-hashtag-value {
    color: #eadcf2;
    font-size: 18px;
    font-weight: 600;
  }

  .share-hashtag-action {
    color: #b8a5c3;
    font-size: 12px;
    white-space: nowrap;
  }

  .share-platform-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 20px;
  }

  .share-platform-button {
    position: relative;
    min-width: 0;
    min-height: 68px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-sizing: border-box;
    padding: 12px 20px 12px 14px;
    border: 1px solid rgba(139, 102, 164, 0.27);
    border-radius: 16px;
    color: #ffffff;
    text-decoration: none;
    background: var(--share-purple-surface);
    transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease;

    &:hover {
      border-color: rgba(185, 145, 210, 0.62);
      background: rgba(50, 36, 62, 0.95);
      box-shadow: 0 8px 22px rgba(10, 7, 14, 0.28);
    }

    &:active {
      transform: scale(0.985);
    }

    &:focus-visible {
      outline: 2px solid #c4a0dc;
      outline-offset: 2px;
    }
  }

  .share-platform-icon {
    flex: 0 0 36px;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;

    svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    &--instagram {
      border-radius: 10px;
      background:
        radial-gradient(circle at 30% 105%, #fed373 0 22%, transparent 23%),
        radial-gradient(circle at 5% 95%, #f15245 0 36%, transparent 37%),
        linear-gradient(145deg, #833ab4 2%, #d62976 50%, #f77737 100%);
    }

    &--instagram svg {
      width: 26px;
      height: 26px;
    }

    &--discord svg {
      width: 34px;
      height: 34px;
    }
  }

  .share-platform-name {
    min-width: 0;
    overflow: hidden;
    color: #ffffff;
    font-size: 16px;
    font-weight: 500;
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .share-platform-open {
    position: absolute;
    top: 26px;
    right: 13px;
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    border-radius: 5px;
    color: #ffffff;
    background: linear-gradient(135deg, #785791 0%, #4d3463 100%);
    font-size: 14px;
    font-weight: 700;
    line-height: 1;
  }

  .share-rules-list {
    display: flex;
    flex-direction: column;
    gap: 13px;
    margin-top: 18px;

    p {
      position: relative;
      margin: 0;
      padding-left: 26px;
      color: #ddd4e3;
      font-size: 15px;
      line-height: 1.55;

      &::before {
        content: '';
        position: absolute;
        top: 0.64em;
        left: 5px;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: linear-gradient(135deg, #d3b4e5, #8560a0);
        box-shadow: 0 0 8px rgba(171, 127, 198, 0.38);
      }
    }
  }

  .share-rules-note {
    margin: 18px 0 0;
    color: #8f8499;
    font-size: 13px;
    line-height: 1.55;
  }

  .share-submit-section {
    padding: 0 4px;
  }

  .share-section-title {
    margin: 0;
    color: #ffffff;
    font-size: 18px;
    font-weight: 700;
    line-height: 1.35;
  }

  .share-link-field {
    min-height: 68px;
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 14px;
    padding: 0 20px;
    box-sizing: border-box;
    border: 1px solid rgba(139, 102, 164, 0.3);
    border-radius: 16px;
    background: rgba(24, 20, 29, 0.92);
    transition: border-color 160ms ease, box-shadow 160ms ease;

    &:focus-within {
      border-color: #9d73b9;
      box-shadow: 0 0 0 3px rgba(157, 115, 185, 0.13);
    }

    svg {
      flex: 0 0 34px;
      width: 34px;
      height: 34px;
      fill: #d4c2df;
      stroke: none;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    input {
      min-width: 0;
      flex: 1;
      height: 64px;
      padding: 0;
      border: 0;
      outline: 0;
      color: #f7f3fa;
      background: transparent;
      font-size: 16px;

      &::placeholder {
        color: #84798d;
        opacity: 1;
      }
    }

    .share-link-clear {
      flex: 0 0 30px;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 0;
      border-radius: 50%;
      color: #b9abc4;
      background: transparent;
      font-size: 24px;
      line-height: 1;
      cursor: pointer;

      &:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.08);
      }
    }
  }

  .share-confirm {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 11px;
    margin-top: 16px;
    color: #ded4e4;
    font-size: 14px;
    line-height: 1.55;
    cursor: pointer;

    > input {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }

    > input:focus-visible + .share-confirm-box {
      outline: 2px solid #c4a0dc;
      outline-offset: 3px;
    }

    > input:checked + .share-confirm-box {
      border-color: #b992cf;
      background: var(--share-purple-gradient);
    }

    > input:checked + .share-confirm-box svg {
      opacity: 1;
    }
  }

  .share-confirm-box {
    flex: 0 0 24px;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    margin-top: 1px;
    box-sizing: border-box;
    border: 1px solid #8f769e;
    border-radius: 6px;
    background: rgba(30, 25, 36, 0.92);
    transition: background-color 160ms ease, border-color 160ms ease;

    svg {
      width: 16px;
      height: 16px;
      fill: none;
      stroke: #ffffff;
      stroke-width: 2.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0;
      transition: opacity 140ms ease;
    }
  }

  .share-submit-button {
    width: 100%;
    min-height: 58px;
    margin-top: 20px;
    border: 0;
    border-radius: 999px;
    color: rgba(202, 187, 211, 0.7);
    background: #493b54;
    font-size: 17px;
    font-weight: 700;
    cursor: not-allowed;
    transition: color 160ms ease, background-color 160ms ease, transform 160ms ease;

    &.is-ready {
      color: #ffffff;
      background: var(--share-purple-gradient);
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(53, 32, 70, 0.34);
    }

    &:active:not(:disabled) {
      transform: scale(0.99);
    }
  }

  .share-history-section {
    padding-top: 2px;
  }

  .share-history-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .share-history-refresh {
    padding: 0;
    border: 0;
    color: #c5a4d9;
    background: transparent;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
  }

  .share-history-card {
    position: relative;
    min-height: 72px;
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 14px;
    padding: 14px 18px;
    box-sizing: border-box;
    border-radius: 16px;
    border: 1px solid rgba(124, 91, 146, 0.2);
    background: var(--share-purple-surface);
  }

  .share-history-copy {
    min-width: 0;
    flex: 1;

    h4 {
      margin: 0;
      color: #ffffff;
      font-size: 16px;
      font-weight: 700;
      line-height: 1.35;
    }

    p {
      margin: 4px 0 0;
      overflow: hidden;
      color: #b49ac4;
      font-size: 13px;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .share-history-status {
    flex: 0 0 auto;
    padding: 7px 12px;
    border-radius: 999px;
    color: #d4bce3;
    background: #3d2c4b;
    font-size: 12px;
    font-weight: 600;
  }

  .share-balance {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 76px;
    margin-top: 8px;
    padding: 20px 4px 0;
    box-sizing: border-box;
    border-top: 1px solid rgba(128, 94, 151, 0.25);
    color: #9f94a8;
    font-size: 14px;

    strong {
      color: #d5b7e7;
      font-size: 18px;
      font-weight: 700;
    }
  }

  .share-dialog-enter-active,
  .share-dialog-leave-active {
    transition: opacity 180ms ease;

    .share-dialog-sheet {
      transition: transform 240ms cubic-bezier(0.22, 0.88, 0.32, 1);
    }
  }

  .share-dialog-enter-from,
  .share-dialog-leave-to {
    opacity: 0;

    .share-dialog-sheet {
      transform: translateY(32px);
    }
  }

  @media (min-width: 640px) {
    .share-dialog-overlay {
      align-items: center;
      padding: 26px;
    }

    .share-dialog-sheet {
      max-height: min(900px, calc(100dvh - 52px));
      border-bottom: 1px solid rgba(133, 94, 161, 0.38);
      border-radius: 38px;
    }

    .share-dialog-hero {
      padding: 42px 34px 26px;
    }

    .share-dialog-content {
      padding-right: 22px;
      padding-left: 22px;
    }

    .share-reward-panel {
      padding-right: 28px;
      padding-left: 28px;
    }

    .share-platform-button {
      min-height: 72px;
    }
  }

  @media (max-width: 380px) {
    .share-dialog-overlay {
      padding-right: 0;
      padding-left: 0;
    }

    .share-dialog-sheet {
      border-right: 0;
      border-left: 0;
      border-radius: 34px 34px 0 0;
    }

    .share-dialog-hero {
      padding-right: 22px;
      padding-left: 22px;
    }

    .share-dialog-content {
      padding-right: 10px;
      padding-left: 10px;
    }

    .share-reward-panel {
      padding-right: 16px;
      padding-left: 16px;
    }

    .share-social-panel,
    .share-rules-panel {
      padding-right: 14px;
      padding-left: 14px;
    }

    .share-reward-copy h3 {
      font-size: 18px;
    }

    .share-platform-grid {
      gap: 9px;
    }

    .share-platform-button {
      gap: 8px;
      padding-right: 17px;
      padding-left: 10px;
    }

    .share-platform-icon {
      flex-basis: 31px;
      width: 31px;
      height: 31px;
    }

    .share-platform-name {
      font-size: 14px;
    }
  }
</style>
