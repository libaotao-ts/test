<template>
  <aside
    v-if="characters.length"
    class="story-character-rail"
    :class="{ 'is-collapsed': collapsed }"
    aria-label="Story characters"
  >
    <div ref="railListRef" class="story-character-rail-list" @scroll.passive="onRailScroll">
      <div
        v-for="(character, index) in characters"
        :key="character._id || character.uuid || index"
        :ref="(element) => setItemRef(character, element)"
        class="story-character-rail-item pointer"
        :class="{ 'is-active': index === activeIndex }"
        role="button"
        tabindex="0"
        :aria-label="character.name || character.original_name || `Story ${index + 1}`"
        :aria-current="index === activeIndex ? 'true' : undefined"
        @click="emit('select', character.uuid || character._id)"
        @keydown.enter.prevent="emit('select', character.uuid || character._id)"
        @keydown.space.prevent="emit('select', character.uuid || character._id)"
      >
        <span
          class="story-character-rail-image-wrap"
          :class="{
            'is-deferred': !shouldLoadImage(index),
            'is-loading': isImageLoading(character, index)
          }"
        >
          <img
            v-if="shouldLoadImage(index)"
            class="story-character-rail-image"
            :class="{ 'is-loading': isImageLoading(character, index) || !getImageState(character).loaded }"
            :src="getImageState(character).src"
            :alt="character.name || character.original_name || ''"
            loading="lazy"
            decoding="async"
            @load="onImageLoad(character)"
            @error="onImageError(character)"
            @loadstart="markImageLoading(character)"
          />
          <button
            class="story-character-rail-preview pointer"
            type="button"
            :aria-label="`Preview ${character.name || character.original_name || 'story image'}`"
            @click.stop.prevent="openPreview(character)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z" fill="none" stroke="currentColor" stroke-width="1.8" />
              <circle cx="12" cy="12" r="2.6" fill="currentColor" />
            </svg>
          </button>
        </span>
      </div>
    </div>

    <div v-if="isLoadingMore" class="story-character-rail-loading" role="status" aria-label="Loading">
      <img src="@/assets/pic/loading.svg" alt="" />
    </div>

    <button
      v-if="!collapsed"
      class="story-character-rail-scroll-more pointer"
      type="button"
      aria-label="Show more characters"
      @click.stop="scrollRailDown"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <!-- <button
      class="story-character-rail-toggle pointer"
      type="button"
      :aria-label="collapsed ? 'Show story characters' : 'Hide story characters'"
      :aria-expanded="String(!collapsed)"
      @click="collapsed = !collapsed"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M16 4l-8 8 8 8"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button> -->

    <vue-easy-lightbox
      :visible="previewVisible"
      :index="previewIndex"
      :imgs="previewImages"
      teleport="body"
      @hide="closePreview"
    />
  </aside>
</template>

<script setup>
import IMG_DEFAULT from '@/assets/pic/img_default.png'
import { nextTick, onActivated, onBeforeUpdate, onMounted, reactive, ref, watch } from 'vue'

const props = defineProps({
  characters: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: 0 },
  isLoadingMore: { type: Boolean, default: false }
})

const emit = defineEmits(['select', 'scroll'])
const onRailScroll = (event) => {
  updateImageRange()
  emit('scroll', event)
}
const railListRef = ref(null)
const itemRefs = new Map()
const imageStates = reactive(new Map())
const railRange = reactive({ start: 0, end: 0 })
const collapsed = ref(false)
const previewVisible = ref(false)
const previewImages = ref([])
const previewIndex = ref(0)

const characterKey = (character) => String(character?._id || character?.uuid || '')
const getImageUrls = (character) => ({
  thumbnail: String(character?.thumbnail_cover || ''),
  cover: String(character?.cover || '')
})

const updateImageRange = () => {
  const list = railListRef.value
  if (!list) return
  const items = [...list.querySelectorAll('.story-character-rail-item')]
  if (!items.length) return
  const top = list.scrollTop - list.clientHeight * 0.5
  const bottom = list.scrollTop + list.clientHeight * 1.5
  const visible = items
    .map((item, index) => ({ index, top: item.offsetTop, bottom: item.offsetTop + item.offsetHeight }))
    .filter(item => item.bottom >= top && item.top <= bottom)
  railRange.start = visible.length ? visible[0].index : 0
  railRange.end = visible.length ? visible[visible.length - 1].index : Math.min(props.characters.length - 1, 6)
}

const shouldLoadImage = (index) => index >= railRange.start && index <= railRange.end + 3
const isImageLoading = (character, index) => shouldLoadImage(index) && Boolean(getImageState(character).loadingSource)

const getImageState = (character) => {
  const key = characterKey(character)
  const urls = getImageUrls(character)
  let state = imageStates.get(key)
  if (!state) {
    state = {
      thumbnail: urls.thumbnail,
      cover: urls.cover,
      src: urls.thumbnail || urls.cover || IMG_DEFAULT,
      loaded: false,
      failedCover: false,
      loadingSource: ''
    }
    imageStates.set(key, state)
  } else if (state.thumbnail !== urls.thumbnail || state.cover !== urls.cover) {
    state.thumbnail = urls.thumbnail
    state.cover = urls.cover
    state.src = urls.thumbnail || urls.cover || IMG_DEFAULT
    state.loaded = false
    state.loadingSource = ''
  }
  return state
}

const markImageLoading = (character) => {
  const state = getImageState(character)
  state.loadingSource = state.src
}

const onImageLoad = (character) => {
  const state = getImageState(character)
  state.loadingSource = ''
  state.loaded = true
  // 先展示缩略图，缩略图成功后才开始请求封面大图。
  if (state.src === state.thumbnail && state.cover && state.cover !== state.thumbnail) {
    state.src = state.cover
  }
}

const onImageError = (character) => {
  const state = getImageState(character)
  state.loadingSource = ''
  state.loaded = true
  if (state.src === state.thumbnail && state.cover && state.cover !== state.thumbnail) {
    state.src = state.cover
    return
  }
  if (state.src === state.cover && state.thumbnail && state.thumbnail !== state.cover) {
    state.src = state.thumbnail
    return
  }
  if (state.src !== IMG_DEFAULT) state.src = IMG_DEFAULT
}

const openPreview = (character) => {
  const image = String(character?.cover || character?.thumbnail_cover || '')
  if (!image) return
  previewImages.value = [image]
  previewIndex.value = 0
  previewVisible.value = true
}

const closePreview = () => {
  previewVisible.value = false
}

const scrollRailDown = () => {
  const list = railListRef.value
  if (!list) return
  list.scrollBy({ top: Math.max(list.clientHeight * 0.7, 120), behavior: 'smooth' })
}

const setItemRef = (character, element) => {
  const key = characterKey(character)
  if (element) itemRefs.set(key, element)
  else itemRefs.delete(key)
}

const scrollActiveItemIntoView = async(attempt = 0) => {
  await nextTick()
  const list = railListRef.value
  const character = props.characters[props.activeIndex]
  const element = character && itemRefs.get(characterKey(character))
  if (!list || !element) {
    if (attempt < 10) requestAnimationFrame(() => void scrollActiveItemIntoView(attempt + 1))
    return
  }

  // 不使用 scrollIntoView：KeepAlive 恢复时它可能受外层布局恢复顺序影响，
  // 直接按当前卡片位置计算 rail 自己的 scrollTop，确保当前 Story 位于竖直中央。
  const targetTop = element.offsetTop - (list.clientHeight - element.offsetHeight) / 2
  list.scrollTop = Math.max(0, targetTop)

  if (!list.clientHeight && attempt < 10) {
    requestAnimationFrame(() => void scrollActiveItemIntoView(attempt + 1))
  }
}

watch(() => props.activeIndex, () => {
  scrollActiveItemIntoView()
  requestAnimationFrame(updateImageRange)
})
watch(() => props.characters, () => {
  const activeKeys = new Set(props.characters.map(characterKey))
  for (const key of imageStates.keys()) {
    if (!activeKeys.has(key)) imageStates.delete(key)
  }
  requestAnimationFrame(updateImageRange)
}, { flush: 'post' })

onMounted(() => {
  updateImageRange()
  void scrollActiveItemIntoView()
})

onActivated(() => {
  updateImageRange()
  void scrollActiveItemIntoView()
})

onBeforeUpdate(() => {
  itemRefs.clear()
})
</script>

<style lang="scss" scoped>
.story-character-rail {
  display: none;
}

@media (min-width: 768px) {
  .story-character-rail {
    position: relative;
    display: block;
    box-sizing: border-box;
    flex: 0 0 clamp(76px, 8vw, 130px);
    width: clamp(76px, 8vw, 130px);
    min-width: clamp(76px, 8vw, 130px);
  //     flex: 0 0 8%;
  // width: 8%;
  // min-width: 8%;
    min-height: 0;
    height: auto;
    align-self: stretch;
    padding: calc(14 / 16 * 1rem) calc(8 / 16 * 1rem);
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 1.2rem;
    background: rgba(10, 8, 18, 0.72);
  }

  .story-character-rail.is-collapsed {
    flex-basis: 0;
    width: 0;
    min-width: 0;
    padding: 0;
    border: 0;
  }

  .story-character-rail.is-collapsed .story-character-rail-list {
    visibility: hidden;
    pointer-events: none;
  }

  .story-character-rail-toggle {
    position: absolute;
    top: 50%;
    right: -0.45rem;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.2rem;
    height: 2.4rem;
    padding: 0;
    transform: translate(-2px, -50%);
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.1);
    cursor: pointer;
    transition: color 0.2s ease, opacity 0.2s ease;

    svg {
      width: 0.8rem;
      height: 0.8rem;
      transition: transform 0.2s ease;
    }

    &:hover,
    &:focus-visible {
      background: transparent;
      color: #ffef63;
      outline: none;
    }
  }

  .story-character-rail.is-collapsed .story-character-rail-toggle {
    position: fixed;
    left: 0;
    right: auto;
    border-left: 0;
    border-radius: 0 0.65rem 0.65rem 0;
  }

  .story-character-rail.is-collapsed .story-character-rail-toggle svg {
    transform: rotate(180deg);
  }

  .story-character-rail-loading {
    position: absolute;
    right: 0;
    bottom: 0.75rem;
    left: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;

    img {
      width: 1.6rem;
      height: 1.6rem;
    }
  }

  .story-character-rail-scroll-more {
    position: absolute;
    right: 50%;
    bottom: 0.25rem;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.8rem;
    height: 1.8rem;
    padding: 0;
    transform: translateX(50%);
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.48);
    cursor: pointer;
    transition: color 0.2s ease, transform 0.2s ease;

    svg {
      width: 1rem;
      height: 1rem;
    }

    &:hover,
    &:focus-visible {
      color: #ffef63;
      outline: none;
    }

    &:active {
      transform: translateX(50%) scale(0.9);
    }
  }

  .story-character-rail-list {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: calc(10 / 16 * 1rem);
    width: 100%;
    height: 100%;
    overflow-y: auto;
    scrollbar-width: none;
  }

  .story-character-rail-list::-webkit-scrollbar {
    display: none;
  }

  .story-character-rail-item {
    flex: 0 0 auto;
    width: 100%;
    padding: 0;
    border: 1px solid transparent;
    border-radius: calc(10 / 16 * 1rem);
    background: transparent;
    cursor: pointer;
    transition: border-color 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
  }

  .story-character-rail-item:not(.is-active) {
    opacity: 0.72;
  }

  .story-character-rail-item:hover,
  .story-character-rail-item.is-active {
    opacity: 1;
    border-color: #8e4dff;
  }

  .story-character-rail-item.is-active {
    box-shadow: 0 0 0 1px rgba(190, 116, 255, 0.4), 0 0 18px rgba(126, 58, 255, 0.45);
  }

  .story-character-rail-item:active {
    transform: scale(0.96);
  }

  .story-character-rail-image-wrap {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 0.72;
    overflow: hidden;
    border-radius: calc(9 / 16 * 1rem);
    background: rgba(255, 255, 255, 0.08);
  }

  .story-character-rail-preview {
    position: absolute;
    right: 0.2rem;
    bottom: 0.2rem;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.4rem;
    height: 1.4rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.9);
    cursor: pointer;
    filter: drop-shadow(0 0.1rem 0.2rem rgba(0, 0, 0, 0.75));
    transition: color 0.2s ease, transform 0.2s ease;

    svg {
      width: 0.85rem;
      height: 0.85rem;
    }

    &:hover,
    &:focus-visible {
      background: transparent;
      color: #ffef63;
      outline: none;
    }

    &:active {
      transform: scale(0.9);
    }
  }

  .story-character-rail-image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    transition: opacity 0.2s ease;
  }

  .story-character-rail-image.is-loading {
    opacity: 0;
  }

  .story-character-rail-image-wrap::before {
    position: absolute;
    inset: 0;
    content: '';
    background: linear-gradient(100deg, rgba(255, 255, 255, 0.04) 30%, rgba(255, 255, 255, 0.16) 50%, rgba(255, 255, 255, 0.04) 70%);
    background-size: 200% 100%;
    animation: story-character-rail-skeleton 1.2s ease-in-out infinite;
  }

  .story-character-rail-image-wrap.is-deferred::before {
    display: block;
  }

  .story-character-rail-image-wrap.is-loading::before {
    display: block;
  }

  .story-character-rail-image-wrap:has(.story-character-rail-image:not(.is-loading))::before {
    display: none;
  }

  @keyframes story-character-rail-skeleton {
    from { background-position: 100% 0; }
    to { background-position: -100% 0; }
  }
}
</style>
