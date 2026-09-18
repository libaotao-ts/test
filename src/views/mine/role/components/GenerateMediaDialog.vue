<template>
  <transition name="generate-media-fade">
    <div
      v-if="open"
      class="generate-media-mask"
      @click.self="emit('close')"
    >
      <div class="generate-media-sheet" role="dialog" aria-modal="true">
        <!-- 顶部：图片 / 视频 切换 -->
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

        <!-- 上：选中项的大图预览 -->
        <div class="sheet-preview">
          <!-- 视频直接播视频；:key 保证切换缩略图时重建元素，自动从头播放 -->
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

        <!-- 查看更多 / 收起 -->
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

        <!-- 下：缩略图列表，首项是自定义 -->
        <div class="sheet-thumbs" :class="{ 'is-expanded': expanded }">
          <!-- 自定义：弹框只做模板快选，自定义风格 / 提示词交给 AI Creation 工作区 -->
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
            @click="selectedIndex = index"
          >
            <img :src="itemCover(item)" alt="" />
            <span v-if="item.title" class="thumb-name">{{ item.title }}</span>
          </button>
        </div>

        <!-- 底部：生成按钮 + 宝石价格 -->
        <div class="sheet-footer">
          <button
            type="button"
            class="generate-btn"
            :disabled="generating || !selectedItem"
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
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { generateImage, generateVideo } from '@/utils/api'
import { useMainStore } from '@/store/main'

const props = defineProps({
  // 弹窗开关，由父组件控制
  open: {
    type: Boolean,
    default: false
  },
  // 打开时默认选中的类型：image / video
  mediaType: {
    type: String,
    default: 'image'
  },
  // 缩略图数据：[{ id, url, name }]，name 为空时不显示文字
  items: {
    type: Array,
    default: () => []
  },
  // 生成中：按钮置灰，避免重复提交
  generating: {
    type: Boolean,
    default: false
  },
  // 角色性别：用于过滤模板的性别版本（female / male / 其他）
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

// 以下都是纯展示状态：切换 tab、选中缩略图、展开更多
const activeType = ref(props.mediaType)
const selectedIndex = ref(0)
const expanded = ref(false)

watch(
  () => props.mediaType,
  value => {
    activeType.value = value
  }
)

// 图片接口直接返回列表，视频接口返回 { data: [...] }，视频项用 static_cover 作封面
const readList = res => (Array.isArray(res) ? res : res?.data || [])
const itemCover = item => item?.static_cover || item?.cover || ''

// 模板 gender：0 女 / 1 男 / 2 双人 / 无标记
const GENDER_BY_VALUE = { female: 0, male: 1 }

const matchesGender = item => {
  const target = GENDER_BY_VALUE[String(props.gender || '').toLowerCase()]
  // 其他性别（non-binary、空、未知）不过滤，全部展示
  if (target === undefined) return true
  const gender = item?.gender
  if (gender === undefined || gender === null || gender === '') return false
  return Number(gender) === target
}

const currentList = computed(() =>
  (activeType.value === 'video' ? videos.value : images.value).filter(matchesGender)
)
const selectedItem = computed(() => currentList.value[selectedIndex.value] || null)
const selectedUrl = computed(() => itemCover(selectedItem.value))
// 视频模板的 cover 才是视频地址，static_cover 只是封面
const selectedVideoUrl = computed(() =>
  activeType.value === 'video' ? selectedItem.value?.cover || '' : ''
)
const selectedGems = computed(() => Number(selectedItem.value?.gems) || 0)

// 自定义风格：跳到 AI Creation 对应工作区，钻石校验、建任务、轮询都由那边承接
const selectCustom = () => emit('custom', activeType.value)

// 只把选中的模板抛给父组件，钻石校验、建任务、轮询都在角色页完成
const emitGenerate = () => {
  if (props.generating || !selectedItem.value) return
  // poster 已处理过视频封面（视频模板的 cover 是视频地址，封面在 static_cover）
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
</script>

<style scoped lang="scss">
// 从 + New 进入的生成弹窗：上方大图预览，下方缩略图 + 生成按钮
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
  // 移动端铺满底部：固定高度，中间的预览区才能吃掉剩余空间
  height: 92vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px 24px 0 0;
  background: #20182e;
  box-shadow: 0 -18px 48px rgba(0, 0, 0, 0.45);

  // 大图铺满弹框后，压一层渐变保证上面和下面的文字可读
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

// ---------- 顶部 tab ----------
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

// ---------- 大图预览 ----------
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

// ---------- 查看更多 ----------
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

// ---------- 缩略图列表 ----------
.sheet-thumbs {
  position: relative;
  z-index: 2;
  flex: none;
  display: flex;
  gap: 12px;
  padding: 4px 16px 12px;
  overflow-x: auto;
  overflow-y: hidden;
  // Firefox
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.24) transparent;

  // Chrome / Safari / Edge：横向由 height 控制，展开后的纵向由 width 控制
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

  // 展开后换行铺开，超过两行以内滚动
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

// 首项：自定义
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

// ---------- 底部生成按钮 ----------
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

// ---------- 淡入淡出 ----------
.generate-media-fade-enter-active,
.generate-media-fade-leave-active {
  transition: opacity 0.2s ease;
}

.generate-media-fade-enter-from,
.generate-media-fade-leave-to {
  opacity: 0;
}
</style>
