<template>
  <transition name="generate-media-fade">
    <div
      v-if="open"
      class="generate-media-mask"
      @pointerdown="onMaskPointerDown"
      @click.self="onMaskClick"
    >
      <div class="generate-media-sheet" role="dialog" aria-modal="true">
        <div class="sheet-head">
          <div class="sheet-tabs" role="tablist">
            <button
              type="button"
              class="sheet-tab"
              :class="{ 'is-active': activeType === 'image' }"
              role="tab"
              :aria-selected="activeType === 'image'"
              @click="activeType = 'image'"
            >
              {{ t('chat.myImages') }}
            </button>
            <button
              type="button"
              class="sheet-tab"
              :class="{ 'is-active': activeType === 'video' }"
              role="tab"
              :aria-selected="activeType === 'video'"
              @click="activeType = 'video'"
            >
              {{ t('chat.myVideos') }}
            </button>
          </div>
          <button
            type="button"
            class="sheet-close"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div class="sheet-preview">
          <video
            v-if="activeType === 'video' && selectedVideoUrl"
            :key="selectedVideoUrl"
            :src="selectedVideoUrl"
            :poster="selectedUrl"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
          ></video>
          <img v-else-if="selectedUrl" :src="selectedUrl" alt="" />
          <div v-else class="sheet-preview-empty">
            {{ t('aiCreation.noPreview') }}
          </div>
        </div>

        <div
          class="sheet-more"
          :class="{ 'is-expanded': expanded }"
          role="button"
          tabindex="0"
          @click="expanded = !expanded"
          @keydown.enter.prevent="expanded = !expanded"
        >
          <span>{{ t('aiCreation.loadMore') }}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 15l6-6 6 6" />
          </svg>
        </div>

        <div
          ref="thumbsRef"
          class="sheet-thumbs"
          :class="{ 'is-expanded': expanded, 'is-dragging': isDragging }"
          @pointerdown="onDragStart"
          @selectstart.prevent
          @dragstart.prevent
        >
          <button
            type="button"
            class="thumb is-custom"
            :aria-label="`${t('chat.custom')} ${activeType === 'video' ? t('aiCreation.video') : t('aiCreation.image')}`"
            @click="selectCustom"
          >
            <span class="thumb-custom-inner">
              <span class="thumb-custom-plus">+</span>
              <span class="thumb-custom-text">{{ t('chat.custom') }}</span>
            </span>
          </button>
          <button
            v-for="(item, index) in currentList"
            :key="item.id ?? index"
            type="button"
            class="thumb"
            :class="{ 'is-selected': index === selectedIndex }"
            @click="selectThumb(index)"
          >
            <img :src="itemCover(item)" alt="" draggable="false" />
            <span v-if="item.title" class="thumb-name">{{ item.title }}</span>
          </button>
        </div>

        <div class="sheet-footer">
          <button
            type="button"
            class="generate-btn"
            :disabled="!selectedItem"
            @click="emitGenerate"
          >
            <span class="generate-btn-text">
              {{ activeType === 'video' ? t('aiCreation.generateVideo') : t('aiCreation.generateImage') }}
            </span>
            <span class="generate-btn-price">
              <img v-if="selectedGems" src="@/assets/pic/coins.png" alt="" />
              <span>{{ selectedGems || t('chat.free') }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { generateImage, generateVideo } from '@/utils/api'
import { useMainStore } from '@/store/main'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  mediaType: {
    type: String,
    default: 'image'
  },
  items: {
    type: Array,
    default: () => []
  },
  gender: {
    type: String,
    default: ''
  }
})

const mainStore = useMainStore()

const images = ref([])
const videos = ref([])

const emit = defineEmits(['close', 'generate', 'custom'])

const { t } = useI18n()

const activeType = ref(props.mediaType)
const selectedIndex = ref(0)
const expanded = ref(false)

const thumbsRef = ref(null)
const isDragging = ref(false)
let dragState = null
let dragEndedAt = 0
let pressedOnMask = false

watch(
  () => props.mediaType,
  value => {
    activeType.value = value
  }
)

// 图片接口直接返回列表，视频接口返回 { data: [...] }，视频项用 static_cover 作封面
const readList = res => (Array.isArray(res) ? res : res?.data || [])
const itemCover = item => item?.static_cover || item?.cover || ''

const GENDER_BY_VALUE = { female: 0, male: 1 }

// 模板 gender 可能是数字（0 女 / 1 男 / 2 双人），也可能是 "female"/"male" 文本；
// 统一归一化后再比较，避免 Number('female') -> NaN 被误判成不匹配。
const normalizeTemplateGender = value => {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'string') {
    const key = value.trim().toLowerCase()
    if (key in GENDER_BY_VALUE) return GENDER_BY_VALUE[key]
  }
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

const matchesGender = item => {
  const target = GENDER_BY_VALUE[String(props.gender || '').trim().toLowerCase()]
  // 其他性别（non-binary、空、未知）不过滤，全部展示
  if (target === undefined) return true
  const gender = normalizeTemplateGender(item?.gender)
  // 没有性别标记的是情绪 / 动作类通用模板（以及用户自己生成的模板），适用于所有角色，
  // 不能隐藏：视频模板 48 条里有 20 条是这种，隐藏后列表和接口返回的差一大截。
  if (gender === undefined) return true
  return gender === target
}

const currentList = computed(() => {
  const list = activeType.value === 'video' ? videos.value : images.value
  // 视频模板与聊天页的视频列表保持同一口径：不分性别，接口返回的全部展示。
  if (activeType.value === 'video') return list
  return list.filter(matchesGender)
})
const selectedItem = computed(() => currentList.value[selectedIndex.value] || null)
const selectedUrl = computed(() => itemCover(selectedItem.value))
const selectedVideoUrl = computed(() =>
  activeType.value === 'video' ? selectedItem.value?.cover || '' : ''
)
const selectedGems = computed(() => Number(selectedItem.value?.gems) || 0)

// 自定义风格：跳到 AI Creation 对应工作区，钻石校验、建任务、轮询都由那边承接
const selectCustom = () => {
  // 拖动结束浏览器仍会补一次 click，用时间窗忽略，避免滑动变成选中
  if (Date.now() - dragEndedAt < 200) return
  emit('custom', activeType.value)
}

const selectThumb = index => {
  if (Date.now() - dragEndedAt < 200) return
  selectedIndex.value = index
}

// 只把选中的模板抛给父组件，钻石校验、建任务、轮询都在角色页完成
const emitGenerate = () => {
  if (!selectedItem.value) return
  emit('generate', {
    item: selectedItem.value,
    mediaType: activeType.value,
    poster: itemCover(selectedItem.value)
  })
}

// 两个列表内容不同，切换 tab 时回到第一项
watch(activeType, () => {
  selectedIndex.value = 0
})

// 角色信息晚于模板返回时列表会被重新过滤，选中项回到第一项
watch(
  () => props.gender,
  () => {
    selectedIndex.value = 0
  }
)

const getImages = async() => {
  const res = await generateImage({
    userId: mainStore.user?.user_id
  })
  images.value = readList(res)
}

const getVideos = async() => {
  const res = await generateVideo({
    userId: mainStore.user?.user_id,
    page: 1,
    type: 'video'
  })
  videos.value = readList(res)
}

// 只在真正打开弹窗时才拉模板，进角色页不再白打两次请求；失败后下次打开会重试
let templatesLoaded = false

const loadTemplates = async() => {
  if (templatesLoaded) return
  templatesLoaded = true
  try {
    await Promise.all([getImages(), getVideos()])
  } catch {
    templatesLoaded = false
  }
}

// 打开时：回到点击进来的那个 tab 和第一张图，并懒加载模板
watch(
  () => props.open,
  isOpen => {
    if (!isOpen) return
    activeType.value = props.mediaType
    selectedIndex.value = 0
    expanded.value = false
    void loadTemplates()
  },
  { immediate: true }
)

//拖拽逻辑：move/up 挂到 window，避免用 setPointerCapture 把 click 改派到容器上
const onDragMove = (e) => {
  const el = thumbsRef.value
  if (!dragState || !el) return
  const dx = e.clientX - dragState.x
  const dy = e.clientY - dragState.y
  if (!dragState.moved && Math.hypot(dx, dy) > 5) dragState.moved = true
  if (el.scrollWidth > el.clientWidth) el.scrollLeft = dragState.left - dx
  if (el.scrollHeight > el.clientHeight) el.scrollTop = dragState.top - dy
}

const stopDrag = () => {
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', stopDrag)
  window.removeEventListener('pointercancel', stopDrag)
  if (dragState?.moved) dragEndedAt = Date.now()
  dragState = null
  isDragging.value = false
}

const onDragStart = (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  const el = thumbsRef.value
  if (!el) return
  dragState = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false }
  isDragging.value = true
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', stopDrag)
  window.addEventListener('pointercancel', stopDrag)
}

const onMaskPointerDown = (e) => {
  pressedOnMask = e.target === e.currentTarget
}

const onMaskClick = () => {
  if (!pressedOnMask) return
  pressedOnMask = false
  emit('close')
}

onUnmounted(stopDrag)
</script>

<style scoped lang="scss">
.generate-media-mask {
  position: fixed;
  inset: 0;
  z-index: 2100;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(15, 6, 23, 0.72);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);

  @media (min-width: 768px) {
    align-items: center;
    padding: 24px;
  }
}

.generate-media-sheet {
  position: relative;
  width: 100%;
  height: 92vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px 24px 0 0;
  background: #20182e;
  box-shadow: 0 -18px 48px rgba(0, 0, 0, 0.45);
  // Safari：祖先上有 backdrop-filter，面板内部滚动时它会跟着重新采样底层内容，
  // 拖动滚动会出现残影/串层。把面板单独提层 + 建立独立叠层上下文后，重绘只发生在面板内部。
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
  isolation: isolate;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(
      180deg,
      rgba(18, 10, 28, 0.55) 0%,
      rgba(18, 10, 28, 0) 26%,
      rgba(18, 10, 28, 0) 46%,
      rgba(18, 10, 28, 0.9) 100%
    );
  }

  @media (min-width: 768px) {
    width: 520px;
    height: 88vh;
    max-height: 88vh;
    max-width: 100%;
    border-radius: 24px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  }
}

.sheet-head {
  position: relative;
  z-index: 2;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 56px 12px;
}

.sheet-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.sheet-tab {
  min-width: 92px;
  padding: 8px 18px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.68);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;

  &:hover {
    color: #fff;
  }

  &.is-active {
    background: #826efe;
    color: #fff;
  }
}

.sheet-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
  }
}

.sheet-preview {
  flex: 1 1 auto;
  min-height: 0;

  > img,
  > video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    z-index: 0;
  }
}

.sheet-preview-empty {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24px;
  color: rgba(255, 255, 255, 0.42);
  font-size: 14px;
  text-align: center;
}

.sheet-more {
  position: relative;
  z-index: 2;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  padding: 12px 20px 6px;
  color: #e6b980;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  user-select: none;

  svg {
    width: 16px;
    height: 16px;
    transition: transform 0.2s ease;
  }

  &.is-expanded svg {
    transform: rotate(180deg);
  }
}

.sheet-thumbs {
  position: relative;
  z-index: 2;
  flex: none;
  display: flex;
  gap: 12px;
  padding: 4px 16px 12px;
  overflow-x: auto;
  overflow-y: hidden;
  // Safari 拖动滚动时的残影/重绘撕裂：让这个滚动容器走独立的合成层，
  // 并阻止滚动链传到后面的页面；-webkit-overflow-scrolling 是 iOS/Safari 上
  // 让「直接改 scrollLeft/scrollTop」的拖动滚动走合成滚动路径的开关。
  transform: translateZ(0);
  -webkit-transform: translateZ(0);
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  cursor: grab;
  user-select: none;
  // Safari 认的是带前缀的这几个属性（user-select 在 Safari 上对"拖动选区"不生效），
 -webkit-user-drag: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;

  // 这几个属性都不继承，Safari 里里面的图片/按钮仍然能被原生拖拽、能被框选，
  // 向下拖动滚动时就变成"拖拽/框选整排"的效果，所以显式压到子元素上。
  .thumb,
  .thumb * {
    user-select: none;
    -webkit-user-select: none;
    -webkit-user-drag: none;
  }

  // 只有不支持 ::-webkit-scrollbar 的浏览器（Firefox）才用标准属性。
  // 否则 Safari 18.2+ 会因为 scrollbar-width/color 生效而跳过下面的 ::-webkit-scrollbar 样式，
  // 结果就是「Safari 的滚动条和 Chrome 不一样」。
  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.24) transparent;
  }

  &.is-dragging {
    cursor: grabbing;
  }

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.24);

    &:hover {
      background: rgba(255, 255, 255, 0.42);
    }
  }

  &::-webkit-scrollbar-corner {
    background: transparent;
  }

  &.is-expanded {
    flex-wrap: wrap;
    max-height: 224px;
    overflow-x: hidden;
    overflow-y: auto;
  }
}

.thumb {
  flex: 0 0 auto;
  width: 84px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, background-color 0.2s ease;

  > img {
    width: 100%;
    display: block;
    aspect-ratio: 3 / 4;
    object-fit: cover;
  }

  &.is-selected {
    border-color: #ffcc66;
  }

  &:hover {
    transform: translateY(-2px);
  }
}

.thumb-name {
  display: block;
  padding: 6px 4px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
  line-height: 1.2;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.thumb.is-custom {
  display: flex;
  align-items: center;
  justify-content: center;
  border-style: dashed;
  border-color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.04);

  &:hover {
    border-color: rgba(255, 255, 255, 0.4);
    background: rgba(255, 255, 255, 0.08);
  }
}

.thumb-custom-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 18px 0;
}

.thumb-custom-plus {
  font-size: 34px;
  font-weight: 300;
  line-height: 1;
  background: linear-gradient(135deg, #ff8ac4, #b17dfe);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.thumb-custom-text {
  font-size: 12px;
  font-weight: 600;
  color: #ffb0d8;
}

.sheet-footer {
  position: relative;
  z-index: 2;
  flex: none;
  padding: 8px 16px calc(16px + env(safe-area-inset-bottom, 0px));
}

.generate-btn {
  width: 100%;
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #f4c680, #d99f4e);
  color: #17130d;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.2s ease;

  &:hover {
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
    transform: none;
  }
}

.generate-btn-price {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 700;

  img {
    width: 20px;
    height: 20px;
  }
}

.generate-media-fade-enter-active,
.generate-media-fade-leave-active {
  transition: opacity 0.2s ease;
}

.generate-media-fade-enter-from,
.generate-media-fade-leave-to {
  opacity: 0;
}
</style>
