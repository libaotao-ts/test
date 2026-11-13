<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="model-panel"
      role="dialog"
      aria-modal="true"
      :aria-label="t('chat.memoryAndModel')"
      @pointerdown.stop
      @click.stop="onMaskClick"
    >
      <section class="model-panel-shell" :class="{ 'is-legacy': legacyModels }" :style="{ ...backgroundStyle, ...anchorStyle }">
        <header v-if="!legacyModels" class="model-panel-header">
          <button class="model-panel-back pointer" type="button" :aria-label="t('common.back')" @click="requestClose">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <h2>{{ t('chat.memoryAndModel') }}</h2>
          <button
            class="model-panel-save pointer"
            type="button"
            :disabled="saving"
            @click="saveDraft"
          >{{ saving ? t('chat.saving') : t('common.save') }}</button>
        </header>

        <div v-if="legacyModels" class="legacy-model-list">
          <p v-if="loading" class="model-panel-muted">{{ t('common.loading') }}</p>
          <p v-else-if="!models.length" class="model-panel-muted">{{ t('chat.noAvailableModels') }}</p>
          <template v-else>
            <button
              v-for="item in legacySortedModels"
              :key="item.client_id || item.id"
              class="legacy-model-card pointer"
              :class="{ 'is-selected': isDraftModel(item) }"
              type="button"
              :disabled="saving"
              @click="selectLegacyModel(item)"
            >
              <span class="legacy-model-icon">
                <img class="legacy-model-background" :src="legacyModelBackground" alt="" />
                <img
                  class="legacy-model-foreground"
                  :src="(isDraftModel(item) ? item.checked : item.unchecked) || item.icon || legacyModelIcon"
                  alt=""
                />
              </span>
              <span class="legacy-model-copy">
                <strong>{{ item.title || item.name || item.client_id }}</strong>
                <span>{{ item.subtitle }}</span>
              </span>
            </button>
          </template>
        </div>

        <div v-else class="model-panel-scroll">
          <section class="model-panel-memory">
            <div class="model-panel-memory-label">{{ t('chat.currentMemoryUsage') }}</div>
            <div class="model-panel-memory-value">
              <img src="@/assets/pic/star.png" alt="" />
              <strong>{{ formatMemory(currentConversationTokens) }}</strong>
            </div>

            <div class="model-panel-limit">
              <div class="model-panel-limit-heading">
                <strong>{{ t('chat.maxMemoryLimit') }}</strong>
                <strong>{{ formatMemory(memoryLimit) }}</strong>
              </div>
              <p class="model-panel-memory-hint">{{ t('chat.dragMemoryHint') }}</p>
              <div class="model-panel-progress" :class="{ 'is-rtl': isRtl }">
                <span class="model-panel-progress-fill" :style="{ width: `${memoryProgress}%` }"></span>
                <input
                  v-model.number="memoryLimit"
                  class="model-panel-range-input"
                  type="range"
                  :min="memoryMinNumber"
                  :max="memoryMaxNumber"
                  step="1"
                  :aria-label="t('chat.maxMemoryLimit')"
                />
                <img
                  class="model-panel-progress-thumb"
                  src="@/assets/pic/star.png"
                  alt=""
                  :style="{ insetInlineStart: `${memoryProgress}%` }"
                />
              </div>
              <div class="model-panel-limit-range">
                <span>{{ formatMemory(memoryMin) }}</span>
                <span>{{ formatMemory(memoryMax) }}</span>
              </div>
            </div>
          </section>

          <div class="model-panel-apply-row">
            <span>{{ t('chat.globalModelApply') }}</span>
            <button
              class="model-panel-switch pointer"
              :class="{ 'is-on': draftGlobalEnabled }"
              type="button"
              role="switch"
              :aria-checked="draftGlobalEnabled"
              @click="toggleGlobalEnabled"
            >
              <span></span>
            </button>
          </div>

          <section class="model-panel-models">
            <h3>{{ t('chat.chooseChatModel') }}</h3>
            <p v-if="loading" class="model-panel-muted">{{ t('common.loading') }}</p>
            <p v-else-if="!models.length" class="model-panel-muted">{{ t('chat.noAvailableModels') }}</p>
            <div v-else class="model-panel-list">
              <button
                v-for="item in sortedModels"
                :key="item.client_id || item.id"
                class="model-panel-card pointer"
                :class="{ 'is-selected': isDraftModel(item) }"
                type="button"
                @click="draftModelId = item.client_id"
              >
                <div class="model-panel-card-main">
                  <span class="model-panel-card-icon">
                    <img src="@/assets/pic/star.png" alt="" />
                  </span>
                  <span class="model-panel-card-copy">
                    <strong>{{ item.title || item.name || item.client_id }}</strong>
                    <span>{{ item.subtitle }}</span>
                    <small>{{ item.memory_range_label || memoryRange(item) }}</small>
                  </span>
                  <span class="model-panel-check" aria-hidden="true">
                    <svg v-if="isDraftModel(item)" viewBox="0 0 24 24">
                      <path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </span>
                </div>
                <div class="model-panel-card-footer">
                  <span>{{ item.next_message || `預估下一則訊息：${item.next_messages_gems || 0} 顆寶石` }}</span>
                  <!-- <span v-if="item.next_messages_gems" class="model-panel-cost">
                    <img src="@/assets/pic/coinsIcn.png" alt="" />
                    {{ item.next_messages_gems }}
                  </span> -->
                </div>
              </button>
            </div>
          </section>
        </div>
      </section>
      <div
        v-if="showUnsavedConfirm"
        class="model-panel-unsaved-mask"
        role="alertdialog"
        aria-modal="true"
        @click.self="showUnsavedConfirm = false"
      >
        <div class="model-panel-unsaved-dialog">
          <h3>{{ t('chat.saveSettingsTitle') }}</h3>
          <p>{{ t('chat.unsavedSettingsMessage') }}</p>
          <div class="model-panel-unsaved-actions">
            <button type="button" class="model-panel-unsaved-discard pointer" @click="discardChanges">
              {{ t('chat.discardSettings') }}
            </button>
            <button type="button" class="model-panel-unsaved-save pointer" :disabled="saving" @click="saveDraft">
              {{ t('chat.saveSettings') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import legacyModelBackground from '@/assets/pic/model-bg.png'
import legacyModelIcon from '@/assets/pic/model.png'

const props = defineProps({
  visible: { type: Boolean, default: false },
  models: { type: Array, default: () => [] },
  selectedModel: { type: String, default: '' },
  currentConversationTokens: { type: [Number, String], default: 0 },
  memoryMin: { type: [Number, String], default: 0 },
  memoryMax: { type: [Number, String], default: 0 },
  memoryValue: { type: [Number, String], default: 0 },
  baseSelectedModel: { type: String, default: '' },
  baseMemoryValue: { type: [Number, String], default: 0 },
  background: { type: String, default: '' },
  // 全局开关当前状态：当前会话是否采用全局默认值。
  globalEnabled: { type: Boolean, default: false },
  // 已有会话点击打开时只改变开关显示，不切换面板里的模型/记忆。
  frozenConversation: { type: Boolean, default: false },
  allCharactersMemoryLimit: { type: [Number, String], default: 0 },
  allCharactersModelId: { type: String, default: '' },
  saving: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  // 老订阅用户继续使用旧版模型列表样式（模型接口仍返回同一批模型）。
  legacyModels: { type: Boolean, default: false },
  modelAnchor: { type: [Object, null], default: null }
})

const emit = defineEmits(['close', 'save'])
const { t } = useI18n()
const showUnsavedConfirm = ref(false)

// 面板是 fixed 遮罩，但移动端在遮罩上滑动仍会滚动背后的页面。
// 打开时把 body 固定住并记录 scrollY，关闭时恢复原位置。
let bodyScrollLock = null

const lockBodyScroll = () => {
  if (typeof document === 'undefined' || bodyScrollLock) return
  const body = document.body
  const scrollY = window.scrollY || window.pageYOffset || 0
  bodyScrollLock = {
    scrollY,
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width
  }
  body.style.overflow = 'hidden'
  body.style.position = 'fixed'
  body.style.top = `-${scrollY}px`
  body.style.left = '0'
  body.style.right = '0'
  body.style.width = '100%'
}

const unlockBodyScroll = () => {
  if (typeof document === 'undefined' || !bodyScrollLock) return
  const { scrollY, overflow, position, top, left, right, width } = bodyScrollLock
  const body = document.body
  body.style.overflow = overflow
  body.style.position = position
  body.style.top = top
  body.style.left = left
  body.style.right = right
  body.style.width = width
  bodyScrollLock = null
  window.scrollTo(0, scrollY)
}

watch(
  () => props.visible,
  visible => {
    if (visible) lockBodyScroll()
    else unlockBodyScroll()
  },
  { immediate: true }
)

onBeforeUnmount(unlockBodyScroll)

const toNumber = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const normalized = String(value ?? '').replace(/,/g, '').trim().toUpperCase()
  if (!normalized) return 0
  const multiplier = normalized.endsWith('M') ? 1000000 : normalized.endsWith('K') ? 1000 : 1
  const number = Number.parseFloat(normalized.replace(/[KM]$/, ''))
  return Number.isFinite(number) ? number * multiplier : 0
}

const formatMemory = (value) => {
  const number = toNumber(value)
  if (!number) return '0'
  if (number >= 1000000) return `${Math.round(number / 100000) / 10}M`
  if (number >= 1000) return `${Math.round(number / 100) / 10}K`
  return String(Math.round(number))
}

const memoryRange = (item) => {
  const min = item.memory_min ?? item.min
  const max = item.memory_max ?? item.max
  if (min === undefined && max === undefined) return ''
  return `${formatMemory(min)} - ${formatMemory(max)}（記憶範圍 ${formatMemory(min)} 至 ${formatMemory(max)}）`
}

const sortedModels = computed(() => props.models
  .map((model, index) => ({ model, index, id: Number(model.id) }))
  .sort((a, b) => {
    const aHasId = Number.isFinite(a.id)
    const bHasId = Number.isFinite(b.id)
    if (aHasId !== bHasId) return aHasId ? -1 : 1
    if (!aHasId) return a.index - b.index
    return b.id - a.id || a.index - b.index
  })
  .map(({ model }) => model))

// 旧版列表沿用旧版的排列：按 id 升序（新版面板反过来，保持它原有的顺序）。
const legacySortedModels = computed(() => props.models
  .map((model, index) => ({ model, index, id: Number(model.id) }))
  .sort((a, b) => {
    const aHasId = Number.isFinite(a.id)
    const bHasId = Number.isFinite(b.id)
    if (aHasId !== bHasId) return aHasId ? -1 : 1
    if (!aHasId) return a.index - b.index
    return a.id - b.id || a.index - b.index
  })
  .map(({ model }) => model))

const memoryMinNumber = computed(() => toNumber(props.memoryMin))
const memoryMaxNumber = computed(() => Math.max(memoryMinNumber.value, toNumber(props.memoryMax)))
const draftModelId = ref(props.selectedModel)
// client_id 在不同接口/本地存储里可能是字符串也可能是数字，统一按字符串比较；
// 空值不算选中，避免所有卡片都被高亮。
const isDraftModel = (item) => {
  const current = String(draftModelId.value ?? '')
  return Boolean(current) && String(item?.client_id ?? '') === current
}
const draftGlobalEnabled = ref(props.globalEnabled)
const memoryLimit = ref(memoryMinNumber.value)
// 文档方向由路由按语言设置（ar → rtl）。面板每次打开时同步一次，
// 用来给滑块挂 RTL 样式，避免用 :global 选择器（见下方样式注释）。
const isRtl = ref(false)
const syncDocumentDirection = () => {
  isRtl.value = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
}
const initialMemoryValue = computed(() => Math.min(
  Math.max(toNumber(props.globalEnabled ? props.allCharactersMemoryLimit : props.memoryValue), memoryMinNumber.value),
  memoryMaxNumber.value
))

watch(
  () => props.visible,
  visible => {
    if (!visible) {
      showUnsavedConfirm.value = false
      return
    }
    syncDocumentDirection()
    draftModelId.value = props.selectedModel
    draftGlobalEnabled.value = props.globalEnabled
    memoryLimit.value = initialMemoryValue.value
  }
)

// 打开面板时模型列表是异步拉取的：selectedModel 可能晚于面板打开才确定（新会话尤其明显）。
// 草稿还是空的时候补上，避免列表已显示但没有任何选中项；用户已经点过选择时不覆盖。
watch(
  () => props.selectedModel,
  id => {
    if (props.visible && !draftModelId.value && id) draftModelId.value = id
  }
)

watch(
  [memoryMinNumber, memoryMaxNumber, initialMemoryValue],
  ([min, max, initial]) => {
    const current = toNumber(memoryLimit.value)
    const next = current === min || current === max ? initial : Math.min(Math.max(current, min), max)
    if (next !== memoryLimit.value) memoryLimit.value = next
  },
  { immediate: true }
)

// 开关关闭时只显示本会话原本值；打开时切换到全局值，保存后当前会话会重新加入全局。
// 用户已经改过模型或记忆时，切换开关只改变作用域，不覆盖当前草稿。
const toggleGlobalEnabled = () => {
  const wasEnabled = draftGlobalEnabled.value
  const draftChanged = draftModelId.value !== props.selectedModel
    || toNumber(memoryLimit.value) !== initialMemoryValue.value
  draftGlobalEnabled.value = !wasEnabled

  // 已退出全局的会话只切换开关显示，模型和记忆始终保留原本值或当前草稿。
  if (props.frozenConversation) return

  // 先改过模型/记忆时，保留草稿，保存时用草稿更新目标作用域。
  if (draftChanged) return

  if (draftGlobalEnabled.value && !wasEnabled && props.allCharactersModelId) {
    draftModelId.value = props.allCharactersModelId
    memoryLimit.value = Math.min(
      Math.max(toNumber(props.allCharactersMemoryLimit), memoryMinNumber.value),
      memoryMaxNumber.value
    )
    return
  }

  if (!draftGlobalEnabled.value && wasEnabled) {
    draftModelId.value = props.baseSelectedModel || props.selectedModel
    memoryLimit.value = Math.min(
      Math.max(toNumber(props.baseMemoryValue), memoryMinNumber.value),
      memoryMaxNumber.value
    )
  }
}

const anchorStyle = ref({})
const updateAnchorPosition = () => {
  if (!props.modelAnchor?.getBoundingClientRect || typeof window === 'undefined') return
  const rect = props.modelAnchor.getBoundingClientRect()
  anchorStyle.value = {
    '--model-anchor-left': `${rect.left + rect.width / 2}px`,
    '--model-anchor-bottom': `${window.innerHeight - rect.top + 0.6 * 16}px`
  }
}

watch(
  () => [props.visible, props.modelAnchor],
  async([visible]) => {
    if (!visible || !props.legacyModels) return
    await nextTick()
    updateAnchorPosition()
  },
  { immediate: true }
)

const selectLegacyModel = (item) => {
  if (!item?.client_id || props.saving || isDraftModel(item)) return
  draftModelId.value = item.client_id
  emit('save', {
    modelId: draftModelId.value,
    // 用草稿里的开关状态：用户可能刚把「套用全局」关掉再选模型，
    // 用 props 会把这次保存又当成全局套用（并清掉所有会话的单独设置）。
    globalEnabled: draftGlobalEnabled.value,
    memoryLimit: toNumber(memoryLimit.value)
  })
}

const saveDraft = () => {
  emit('save', {
    modelId: draftModelId.value,
    globalEnabled: draftGlobalEnabled.value,
    memoryLimit: toNumber(memoryLimit.value)
  })
}

const hasUnsavedChanges = computed(() =>
  draftModelId.value !== props.selectedModel
  || draftGlobalEnabled.value !== props.globalEnabled
  || toNumber(memoryLimit.value) !== initialMemoryValue.value
)

const requestClose = () => {
  if (props.saving || !hasUnsavedChanges.value) {
    if (!props.saving) emit('close')
    return
  }
  showUnsavedConfirm.value = true
}

const discardChanges = () => {
  showUnsavedConfirm.value = false
  emit('close')
}

// 只在真正点到遮罩空白处时关闭；面板内部的点击不能冒泡到聊天页的全局监听。
const onMaskClick = (event) => {
  if (event.target === event.currentTarget) requestClose()
}

const memoryProgress = computed(() => {
  const min = memoryMinNumber.value
  const max = memoryMaxNumber.value
  if (max <= min) return 100
  const actualProgress = ((toNumber(memoryLimit.value) - min) / (max - min)) * 100
  // 最小记忆值固定映射到 3%，最大值对应 100%；中间值随滑动按比例变化。
  return Math.min(100, Math.max(3, 3 + actualProgress * 0.97))
})

const backgroundStyle = computed(() => ({
  '--model-panel-background': props.background ? `url("${props.background}")` : 'none'
}))
</script>

<style lang="scss" scoped>
.model-panel {
  position: fixed;
  inset: 0;
  z-index: 140;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  background: rgba(0, 0, 0, 0.55);
}

.model-panel:has(.model-panel-shell.is-legacy) {
  align-items: flex-start;
  justify-content: flex-start;
}

.model-panel-shell {
  position: relative;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  color: #fff;
  background:
    linear-gradient(to bottom, rgba(14, 16, 20, 0.18) 0%, rgba(14, 16, 20, 0.52) 31%, rgba(14, 16, 20, 0.92) 63%, #0e1014 82%),
    var(--model-panel-background) center top / cover no-repeat,
    #0e1014;
}

.model-panel-shell.is-legacy {
  position: absolute;
  left: var(--model-anchor-left, 50%);
  bottom: var(--model-anchor-bottom, 5rem);
  transform: translateX(-50%);
  width: min(240px, calc(100vw - 1rem));
  height: auto;
  max-height: min(100dvh, 32rem);
  border-radius: 10px;
  background: #30293b;
}

.legacy-model-list {
  display: grid;
  gap: 0.35rem;
  overflow-y: auto;
  padding: 0.55rem 0.6rem 0.7rem;
}

.legacy-model-card {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 4.2rem;
  gap: 0.4rem;
  padding: 0.15rem 0.3rem;
  border: 0;
  border-radius: 0.9rem;
  background: transparent;
  color: #fff;
  text-align: left;
  transition: background-color 0.2s ease;

  &:hover,
  &.is-selected {
    background: rgba(255, 255, 255, 0.08);
  }

  // 新接口不一定返回 checked/unchecked 两套图标，选中态再补一层描边，
  // 保证任何数据下都能看出当前选的是哪个模型。
  &.is-selected {
    background: rgba(255, 255, 255, 0.1);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
  }
}

.legacy-model-icon {
  position: relative;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;

  img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  img:last-child {
    width: 45%;
    height: 45%;
    opacity: 0.95;
  }
}

.legacy-model-copy {
  display: grid;
  min-width: 0;
  gap: 0.25rem;

  strong {
    font-size: 0.98rem;
    line-height: 1.2;
  }

  span {
    color: #e4dcf4;
    font-size: 0.98rem;
    line-height: 1.35;
  }
}
.model-panel-header {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(env(safe-area-inset-top, 0px) + 0.9rem) 1.1rem 0.8rem;

  h2 { margin: 0; font-size: 1.35rem; font-weight: 700; }
}

.model-panel-back {
  width: 2.4rem;
  height: 2.4rem;
  padding: 0.25rem;
  border: 0;
  background: transparent;
  color: #fff;
  svg { width: 100%; height: 100%; }
}

.model-panel-save {
  min-width: 5.4rem;
  height: 2.5rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 1.4rem;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font-size: 1rem;
}

.model-panel-scroll {
  position: relative;
  z-index: 1;
  height: calc(100% - 4.5rem);
  overflow-y: auto;
  // 滚到底/顶时不要把手势交给背后的页面
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  padding: 1.8rem 1.1rem calc(env(safe-area-inset-bottom, 0px) + 1.4rem);
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}

.model-panel-memory-label {
  color: rgba(255, 255, 255, 0.78);
  font-size: 1.2rem;
  font-style: italic;
}

.model-panel-memory-value {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin: 0.45rem 0 3.3rem;
  img { width: 3rem; height: 3rem; object-fit: contain; }
  strong { font-size: 3rem; line-height: 1; }
}

.model-panel-limit {
  padding: 1.1rem 1rem 1rem;
  border: 2px solid rgba(255, 255, 255, 0.18);
  border-radius: 1.45rem;
  background: rgba(20, 21, 26, 0.7);
}

.model-panel-limit-heading,
.model-panel-limit-range {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.model-panel-limit-heading {
  font-size: 1.2rem;
  strong:last-child { color: #f0acd0; }
}

.model-panel-memory-hint {
  margin: 0.55rem 0 0;
  color: rgba(255, 255, 255, 0.66);
  font-size: 0.92rem;
  line-height: 1.4;
}

.model-panel-progress {
  position: relative;
  height: 1.1rem;
  margin: 2.8rem 0 1rem;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.2);
}

.model-panel-progress-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #b975ff, #ffd6f5);
}

.model-panel-range-input {
  position: absolute;
  inset: 50% 0 auto;
  z-index: 2;
  width: 100%;
  height: 2.5rem;
  margin: 0;
  transform: translateY(-50%);
  opacity: 0;
  cursor: pointer;
  // 父级滚动容器是 pan-y；不接管横向手势的话，触屏上横拖会被当成页面滚动，
  // 表现为「滑不动 / 跳到别的位置」。
  touch-action: none;
}

.model-panel-progress-thumb {
  position: absolute;
  top: 50%;
  z-index: 1;
  width: 2.5rem;
  height: 2.5rem;
  object-fit: contain;
  // 滑块位置改用 inset-inline-start（RTL 自动从右侧算），
  // 这里是 LTR 下把星星居中的偏移；RTL 需要反向偏移半个宽度。
  transform: translate(-50%, -50%);
  pointer-events: none;
}

// 注意：不能用 :global([dir='rtl']) .xxx —— Vue 的 scoped 编译会把
// :global(...) 当成完整选择器，后半段被丢掉，规则会直接落到 <html> 上
//（曾把 translate(50%,-50%) 加到 html，导致整个页面偏移半屏）。
// 这里改成组件内 class，由 JS 读取文档方向后挂上去。
.model-panel-progress.is-rtl .model-panel-progress-thumb {
  transform: translate(50%, -50%);
}

.model-panel-limit-range { font-size: 0.95rem; }
.model-panel-apply-row { display: flex; align-items: center; justify-content: space-between; margin: 2rem 0 3.2rem; font-size: 1.15rem; }
.model-panel-switch {
  position: relative;
  width: 4.1rem;
  height: 2rem;
  padding: 0.15rem;
  border: 0;
  border-radius: 2rem;
  background: rgba(255, 255, 255, 0.28);

  // 滑块用 inset-inline-start 定位：RTL 下从右侧起、开态往左侧滑，
  // 不再依赖固定正向 translateX（阿拉伯语下会被推出轨道）。
  span {
    position: absolute;
    top: 0.15rem;
    inset-inline-start: 0.15rem;
    width: 1.7rem;
    height: 1.7rem;
    border-radius: 50%;
    background: #fff;
    transition: inset-inline-start 0.2s ease;
  }

  &.is-on {
    background: #ffef63;

    span { inset-inline-start: calc(100% - 1.85rem); }
  }
}

.model-panel-models h3 { margin: 0 0 1rem; font-size: 1.45rem; }
.model-panel-unsaved-mask {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.2rem;
  background: rgba(0, 0, 0, 0.62);
}

.model-panel-unsaved-dialog {
  width: min(100%, 28rem);
  padding: 2rem 1.5rem 1.4rem;
  border: 2px solid rgba(255, 255, 255, 0.45);
  border-radius: 1.4rem;
  background: #1d1d1d;
  text-align: center;
  box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.45);

  h3 {
    margin: 0;
    color: #fff;
    font-size: 1.5rem;
  }

  p {
    margin: 1.5rem 0;
    color: rgba(255, 255, 255, 0.8);
    font-size: 1.1rem;
    line-height: 1.65;
  }
}

.model-panel-unsaved-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding-top: 1.2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.14);

  button {
    min-height: 3.2rem;
    padding: 0.5rem 0.8rem;
    font-size: 1rem;
    font-weight: 600;
  }
}

.model-panel-unsaved-discard {
  border: 2px solid #f3c56f;
  background: transparent;
  color: #f3c56f;
}

.model-panel-unsaved-save {
  border: 2px solid #f3c56f;
  background: #f3c56f;
  color: #17130d;
}

.model-panel-unsaved-save:disabled {
  opacity: 0.55;
  cursor: default;
}

.model-panel-muted { color: rgba(255, 255, 255, 0.62); }
.model-panel-list { display: grid; gap: 1rem; }
.model-panel-card { overflow: hidden; padding: 0; border: 2px solid rgba(255, 255, 255, 0.16); border-radius: 1.2rem; background: rgba(25, 26, 30, 0.88); color: #fff; text-align: left; transition: border-color 0.2s ease, background-color 0.2s ease; &.is-selected { border-color: #ffef63; } }
.model-panel-card-main { display: flex; align-items: flex-start; gap: 0.7rem; padding: 1.1rem 1rem 1rem; }
.model-panel-card-icon { flex: 0 0 auto; width: 2.25rem; height: 2.25rem; img { width: 100%; height: 100%; object-fit: contain; } }
.model-panel-card-copy { display: grid; flex: 1; gap: 0.35rem; min-width: 0; strong { font-size: 1.3rem; font-style: italic; } span { color: rgba(255, 255, 255, 0.92); font-size: 0.98rem; line-height: 1.45; } small { color: rgba(255, 255, 255, 0.62); font-size: 0.9rem; } }
.model-panel-check { display: grid; flex: 0 0 auto; place-items: center; width: 2.2rem; height: 2.2rem; border: 2px solid rgba(255, 255, 255, 0.4); border-radius: 0.45rem; color: #ffef63; svg { width: 1.5rem; height: 1.5rem; } }
.model-panel-card.is-selected .model-panel-check { border-color: #ffef63; background: rgba(255, 239, 99, 0.1); }
.model-panel-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; min-height: 3rem; padding: 0.65rem 1rem; background: rgba(89, 113, 115, 0.28); color: rgba(255, 255, 255, 0.84); font-size: 0.94rem; }
.model-panel-cost { display: inline-flex; align-items: center; gap: 0.2rem; color: #ffef63; font-weight: 700; img { width: 1.15rem; height: 1.15rem; object-fit: contain; } }

@media (min-width: 768px) {
  .model-panel { padding: 1.5rem;
  }

  .model-panel-shell.is-legacy {
    width: 240px;
  }

  .legacy-model-icon {
    width: 3.1rem;
    height: 3.1rem;
  }

  .legacy-model-copy {
    strong { font-size: 0.9rem; }
    span { font-size: 0.72rem; }
  }

  .model-panel-shell { height: min(96dvh, 60rem);
                    width:min(45vw,40rem);
    border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 1.25rem; }
}
</style>
