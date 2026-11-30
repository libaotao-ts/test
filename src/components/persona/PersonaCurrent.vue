<template>
  <section class="persona-current-shared">
    <div v-if="currentPersona" class="persona-current-shared-card">
      <div class="persona-current-shared-main">
        <span class="persona-current-shared-avatar">
          <img
            v-if="currentPersona.avatar || currentPersona.cover"
            :src="currentPersona.avatar || currentPersona.cover"
            alt=""
            @error="handleMediaError($event, currentPersona)"
          />
          <span v-else>{{ personaInitial(currentPersona) }}</span>
        </span>

        <div class="persona-current-shared-copy">
          <div class="persona-current-shared-name-row">
            <strong>{{ personaName(currentPersona) }}</strong>
            <button
              v-if="showEdit"
              type="button"
              class="persona-current-shared-edit pointer"
              :aria-label="$t('persona.edit')"
              :disabled="disabled"
              @click.stop="emit('edit-persona', currentPersona)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
          </div>

          <div v-if="personaDescription" class="persona-current-shared-bio" :class="{ expanded: personaBioExpanded }">
            <span ref="personaBioTextRef" class="persona-current-shared-bio-text">{{ personaDescription }}</span>
            <button
              v-if="personaBioOverflow"
              type="button"
              class="persona-current-shared-expand pointer"
              :aria-label="$t(personaBioExpanded ? 'persona.showLess' : 'persona.showMore')"
              :aria-expanded="personaBioExpanded"
              @click.stop="personaBioExpanded = !personaBioExpanded"
            >
              <span>{{ personaBioExpanded ? $t('persona.showLess') : $t('persona.showMore') }}</span>
              <span class="persona-current-shared-expand-chevron" :class="{ 'is-expanded': personaBioExpanded }" aria-hidden="true">⌄</span>
            </button>
          </div>
        </div>
      </div>

      <div v-if="personaTags.length" class="persona-current-shared-tags">
        <span v-for="(tag, index) in personaTags" :key="index">{{ tag }}</span>
      </div>

      <div class="persona-current-shared-divider"></div>

      <div class="persona-current-shared-switcher">
        <div class="persona-current-shared-switch-title">{{ $t('persona.switchTitle') }}</div>
        <div
          ref="personaOptionsRef"
          class="persona-current-shared-options"
          :class="{ 'is-dragging': personaDragging }"
          @pointerdown="startPersonaDrag"
          @wheel="handlePersonaWheel"
          @touchstart.passive="handlePersonaTouchStart"
          @touchmove="handlePersonaTouchMove"
        >
          <button
            v-if="showCreate"
            type="button"
            class="persona-current-shared-item persona-current-shared-create pointer"
            :disabled="disabled"
            @click="handleCreateClick"
          >
            <span class="persona-current-shared-item-avatar" aria-hidden="true">＋</span>
            <small>{{ $t('persona.goCreate') }}</small>
          </button>

          <button
            v-for="persona in personas"
            :key="persona.uuid"
            type="button"
            class="persona-current-shared-item pointer"
            :class="{ active: persona.uuid === currentPersona.uuid }"
            :disabled="disabled"
            :title="personaName(persona)"
            @click="handlePersonaClick(persona, $event)"
          >
            <span class="persona-current-shared-item-avatar">
              <img
                v-if="persona.avatar || persona.cover"
                :src="persona.avatar || persona.cover"
                alt=""
                draggable="false"
                @error="handleMediaError($event, persona)"
              />
              <span v-else>{{ personaInitial(persona) }}</span>
            </span>
            <small>{{ personaName(persona) }}</small>
          </button>
        </div>
      </div>
    </div>

    <div v-else class="persona-current-shared-empty">
      <div class="persona-current-shared-empty-icon" aria-hidden="true">✦</div>
      <div class="persona-current-shared-empty-text">{{ $t('persona.noPersona') }}</div>
      <button
        v-if="showCreate"
        type="button"
        class="persona-current-shared-empty-create pointer"
        :disabled="disabled"
        @click="handleCreateClick"
      >
        {{ $t('persona.goCreate') }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  currentPersona: { type: Object, default: null },
  personas: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
  showEdit: { type: Boolean, default: true },
  showCreate: { type: Boolean, default: true }
})

const emit = defineEmits(['select-persona', 'create-persona', 'edit-persona', 'media-error'])

const personaName = (persona) => persona?.name || persona?.original_name || ''
const personaInitial = (persona) => String(personaName(persona) || '?').slice(0, 1)
const personaDescription = computed(() => (
  props.currentPersona?.bio
  || props.currentPersona?.description
  || props.currentPersona?.persona
  || ''
))
const personaTags = computed(() => (
  Array.isArray(props.currentPersona?.personality)
    ? props.currentPersona.personality.filter(Boolean)
    : []
))

const personaBioExpanded = ref(false)
const personaBioTextRef = ref(null)
const personaBioOverflow = ref(false)
const measurePersonaBio = () => {
  if (personaBioExpanded.value) return
  const element = personaBioTextRef.value
  personaBioOverflow.value = Boolean(element && element.scrollHeight > element.clientHeight + 1)
}
const resetAndMeasurePersonaBio = () => {
  personaBioExpanded.value = false
  void nextTick(measurePersonaBio)
}

watch(
  [() => props.currentPersona?.uuid, personaDescription],
  resetAndMeasurePersonaBio,
  { flush: 'post' }
)

const personaOptionsRef = ref(null)
const personaDragging = ref(false)
const personaDragStartX = ref(0)
const personaDragStartScrollLeft = ref(0)
const personaDragMoved = ref(false)
const personaSuppressClick = ref(false)
let stopPersonaDrag = null

const startPersonaDrag = (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const list = event.currentTarget
  const pointerId = event.pointerId
  stopPersonaDrag?.()
  personaDragging.value = true
  personaDragMoved.value = false
  personaSuppressClick.value = false
  personaDragStartX.value = event.clientX
  personaDragStartScrollLeft.value = list.scrollLeft

  const onMove = (moveEvent) => {
    if (moveEvent.pointerId !== pointerId) return
    const distance = moveEvent.clientX - personaDragStartX.value
    if (!personaDragMoved.value) {
      if (Math.abs(distance) <= 4) return
      personaDragMoved.value = true
    }
    list.scrollLeft = personaDragStartScrollLeft.value - distance
  }
  const onEnd = (endEvent) => {
    if (endEvent.pointerId !== pointerId) return
    stopPersonaDrag?.()
    personaDragging.value = false
    if (personaDragMoved.value) {
      personaSuppressClick.value = true
      window.setTimeout(() => {
        personaSuppressClick.value = false
      }, 0)
    }
  }

  stopPersonaDrag = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onEnd)
    window.removeEventListener('pointercancel', onEnd)
    stopPersonaDrag = null
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onEnd)
  window.addEventListener('pointercancel', onEnd)
}

const handlePersonaWheel = (event) => {
  const list = event.currentTarget || personaOptionsRef.value
  if (!list || list.scrollWidth <= list.clientWidth) return
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (!delta) return
  event.preventDefault()
  // 外层聊天侧栏由 perfect-scrollbar 包着，它在祖先节点上挂了 wheel 监听，
  // 且不检查 event.defaultPrevented —— 只 preventDefault 它照样会把整栏滚起来。
  // 所以这里必须同时阻止冒泡，滚轮只用来横移人设列表。
  event.stopPropagation()
  list.scrollLeft += delta
}

// 触摸设备上，人设横向列表里的手势不能再冒泡去滚动整条侧栏：
// 有些浏览器（尤其 iOS Safari）对 touch-action: pan-x 的处理不彻底，
// 横向拖动时带一点纵向偏移就会把外层面板一起滚起来。
// 这里只在「行本身可以横向滚动」时接管：横向手势交给浏览器滚动列表，
// 纵向手势直接 preventDefault，避免整条侧边栏跟着滚。
let personaTouchOrigin = null
const handlePersonaTouchStart = (event) => {
  const touch = event.touches?.[0]
  personaTouchOrigin = touch ? { x: touch.clientX, y: touch.clientY } : null
}
const handlePersonaTouchMove = (event) => {
  const list = event.currentTarget
  const touch = event.touches?.[0]
  if (!list || !touch || !personaTouchOrigin) return
  // 没有可横向滚动的内容：把手势还给外层面板，保证页面还能正常滚动
  if (list.scrollWidth <= list.clientWidth) return
  const dx = Math.abs(touch.clientX - personaTouchOrigin.x)
  const dy = Math.abs(touch.clientY - personaTouchOrigin.y)
  // 同上：外层 perfect-scrollbar 的触摸监听不看 defaultPrevented，必须阻止冒泡
  event.stopPropagation()
  if (dy > dx) event.preventDefault()
}

const handlePersonaClick = (persona, event) => {
  if (personaSuppressClick.value) {
    event.preventDefault()
    return
  }
  emit('select-persona', persona)
}

const handleCreateClick = (event) => {
  if (personaSuppressClick.value) {
    event.preventDefault()
    return
  }
  emit('create-persona')
}

const handleMediaError = (event, persona) => {
  emit('media-error', { event, persona })
}

onMounted(() => {
  window.addEventListener('resize', measurePersonaBio)
  void nextTick(measurePersonaBio)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measurePersonaBio)
  stopPersonaDrag?.()
})
</script>

<style lang="scss" scoped>
.persona-current-shared {
  width: 100%;
  min-width: 0;
  color: #f5edf9;
}

.persona-current-shared-card {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 1rem;
  border: 1px solid rgba(215, 190, 232, 0.22);
  border-radius: 1.25rem;
  background: #21152a;
}

.persona-current-shared-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}

.persona-current-shared-avatar {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 4.4rem;
  height: 4.4rem;
  overflow: hidden;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.72);
  font-size: 1.5rem;
  font-weight: 700;

  img { width: 100%; height: 100%; object-fit: cover; }
}

.persona-current-shared-copy {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.persona-current-shared-name-row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
  min-height: 2rem;
  padding: 0 2.25rem;

  strong {
    max-width: 100%;
    overflow: hidden;
    color: #f5edf9;
    font-size: 1.1rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.persona-current-shared-edit {
  position: absolute;
  inset-inline-end: 0;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: #b9a9c8;

  svg { width: 1.1rem; height: 1.1rem; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8; }
  &:disabled { opacity: 0.55; }
}

.persona-current-shared-bio {
  position: relative;
  margin-top: 0.55rem;
  color: #b9a9c8;
  font-size: 0.88rem;
  line-height: 1.65;
  text-align: left;
}

.persona-current-shared-bio-text {
  display: -webkit-box;
  max-height: 4.6rem;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.persona-current-shared-bio.expanded .persona-current-shared-bio-text {
  display: inline;
  max-height: none;
  overflow: visible;
  -webkit-line-clamp: unset;
  line-clamp: unset;
}

.persona-current-shared-expand {
  position: absolute;
  right: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  min-height: 1.55em;
  margin: 0;
  padding: 0 0 0 1.2rem;
  border: 0;
  background: linear-gradient(90deg, rgba(33, 21, 42, 0), #21152a 24%);
  color: #a958ff;
  font: inherit;
  white-space: nowrap;
}

.persona-current-shared-expand-chevron {
  display: inline-block;
  line-height: 1;
  transition: transform 0.18s ease;
  transform:translateY(-3px);
}
.persona-current-shared-expand-chevron.is-expanded { transform: rotate(180deg); }
.persona-current-shared-bio.expanded .persona-current-shared-expand {
  position: static;
  min-height: 0;
  margin-inline-start: 0.35rem;
  padding: 0;
  background: transparent;
  vertical-align: baseline;

}

.persona-current-shared-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  min-width: 0;
  margin-top: 0.8rem;

  span {
    max-width: 100%;
    overflow: hidden;
    padding: 0.35rem 0.7rem;
    border: 1px solid rgba(168, 100, 255, 0.35);
    border-radius: 999px;
    background: rgba(168, 100, 255, 0.18);
    color: #b9a9c8;
    font-size: 0.76rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.persona-current-shared-divider {
  height: 1px;
  margin: 1rem 0 0;
  background: rgba(215, 190, 232, 0.22);
}

.persona-current-shared-switcher { min-width: 0; margin-top: 0.8rem; }
.persona-current-shared-switch-title {
  margin-bottom: 0.55rem;
  color: #b9a9c8;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
}

.persona-current-shared-options {
  display: flex;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  gap: 0.5rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0 0 0.2rem;
  scrollbar-width: none;
  touch-action: pan-x;
  // 列表滑到头之后不能再把滚动传递给外层侧栏 / 页面
  overscroll-behavior: contain;
  cursor: grab;

  &::-webkit-scrollbar { display: none; }
}
.persona-current-shared-options.is-dragging { cursor: grabbing; }

.persona-current-shared-item {
  // 按容器宽度固定显示 3.5 个项目：三个完整项目，第四个露出一半。
  flex: 0 0 calc((100% - 1.5rem) / 3.5);
  display: grid;
  align-content: start;
  justify-items: center;
  gap: 0.35rem;
  width: calc((100% - 1.5rem) / 3.5);
  min-width: calc((100% - 1.5rem) / 3.5);
  min-height: 5.7rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: #b9a9c8;
  font: inherit;
  text-align: center;

  &:disabled { cursor: default; opacity: 0.55; }
  &.active { color: #f5edf9; }

  small {
    display: block;
    width: 100%;
    overflow: hidden;
    font-size: 0.76rem;
    font-weight: 400;
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.persona-current-shared-item-avatar {
  display: grid;
  place-items: center;
  width: 3.15rem;
  height: 3.15rem;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 50%;
  background: #21152a;
  color: #b9a9c8;
  font-size: 1.5rem;

  img { width: 100%; height: 100%; object-fit: cover; }
}
.persona-current-shared-item.active .persona-current-shared-item-avatar { border-color: #a958ff; }
.persona-current-shared-create .persona-current-shared-item-avatar { border: 2px dashed #b9a9c8; }

.persona-current-shared-empty {
  display: grid;
  justify-items: center;
  gap: 0.55rem;
  padding: 1.2rem;
  border: 1px solid rgba(215, 190, 232, 0.22);
  border-radius: 1.25rem;
  background: #21152a;
  color: #b9a9c8;
  text-align: center;
}
.persona-current-shared-empty-icon { color: #a958ff; font-size: 1.5rem; }
.persona-current-shared-empty-text { font-size: 0.88rem; }
.persona-current-shared-empty-create {
  padding: 0.45rem 0.8rem;
  border: 1px solid rgba(168, 100, 255, 0.45);
  border-radius: 999px;
  background: rgba(168, 100, 255, 0.12);
  color: #b9a9c8;
  font: inherit;
}
</style>
