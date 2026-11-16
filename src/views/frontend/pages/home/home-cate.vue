<template>
  <div class="home-cate">
    <div class="tit" v-if="!isBelow">
      <span>{{ t('home.category') }}</span>
      <div class="gender-filter" role="group" :aria-label="t('home.genderFilter')">
        <button
          v-for="option in genderOptions"
          :key="option.value"
          type="button"
          :class="{ active: genderFilter === option.value }"
          :aria-pressed="genderFilter === option.value"
          @click="changeGender(option.value)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>
    <!-- 选择分类导航 -->
    <div class="nav-container" :class="[isBelow ? 'nav-isBelow' : '']">
      <!--
        分类标签支持按住拖动横向滑动（桌面端鼠标），触摸端交给浏览器原生滚动：
        模板上 pointer* 事件只处理鼠标，click.capture 用来吃掉「拖完松手」那一次点击，
        否则拖动结束后会顺带触发被拖过的那个分类跳转。
      -->
      <div
        class="nav-scroll"
        :class="[isNavDragging ? 'is-dragging' : '']"
        ref="navScroll"
        @pointerdown="startNavDrag"
        @click.capture="suppressNavDragClick"
        @dragstart.prevent
      >
        <template v-if="categoryArray.length">
          <router-link
            :to="categoryRoute(item.name)"
            class="item"
            :class="[activeCategory === item.name ? 'act' : 'pointer']"
            v-for="(item, index) in categoryArray"
            :key="index"
          >
            {{ item.localized_name || item.name }}
          </router-link>
        </template>
        <template v-else>
          <div class="nav-skeletton" v-for="item in 15" :key="item"></div>
        </template>
      </div>
      <div
        class="nav-left-btn pointer"
        v-if="!isBelow && (isRtl ? canScrollRight : canScrollLeft) && settingStore.appDev === 'app1'"
        @click="clickNavScrool(isRtl ? 0 : 1)"
        :class="[isBelow ? 'nav-left-btn-isBleow' : '']"
      >
        <el-icon color="#fff">
          <ArrowLeft />
        </el-icon>
      </div>
      <div
        class="nav-left-btn pointer right-btn"
        v-if="!isBelow && (isRtl ? canScrollLeft : canScrollRight) && settingStore.appDev === 'app1'"
        @click="clickNavScrool(isRtl ? 1 : 0)"
        :class="[isBelow ? 'nav-left-btn-isBleow right-btn-isBleow' : '']"
      >
        <el-icon color="#fff">
          <ArrowRight />
        </el-icon>
      </div>
      <button
        v-if="isBelow"
        ref="mobileFilterTrigger"
        type="button"
        class="nav-mobile-filter-btn"
        :aria-label="t('home.openFilter')"
        :aria-expanded="isMobileFilterOpen"
        aria-controls="mobile-filter-panel"
        @click="isMobileFilterOpen = true"
      >
        <el-icon>
          <ArrowLeft />
        </el-icon>
      </button>
    </div>

    <!-- 内容区域 -->
    <div class="tab"
      @touchstart="TouchStart($event)"
      @touchend="TouchEnd($event)"
    >

      <!-- 真实列表  -->
      <div
        class="list"
        :class="[isMin ? 'minlist' : '', isBelow ? 'list-isbelow' : '', { 'has-hover': hoveredIx >= 0 }]"
        v-if="currentCharaterArrary.length || hasCurrentCategoryCache"
      >
        <div
          @click="handleCharacterClick(item)"
          @mouseenter="handleCardEnter(index)"
          @mouseleave="handleCardLeave"
          class="item pointer"
          :class="{ 'is-hovered': hoveredIx === index }"
          v-for="(item, index) in currentCharaterArrary"
          :key="item.uuid"
        >
          <scrollCard
            :item="item"
            :skuList="skuList"
            :eager="index < EAGER_CARD_COUNT"
            @images-refreshed="handleCharacterImagesRefreshed"
            :is-starting="enteringCharacterId === item.uuid"
            :starting-text="t('common.loading')"
          />
        </div>
      </div>

      <!-- 骨架屏列表 -->
      <div class="list" v-else :class="[isMin ? 'minlist' : '', isBelow ? 'list-isbelow' : '']">
        <!-- 自动重试用尽后展示失败态，避免页面永远停在骨架屏 -->
        <template v-if="currentCategoryLoadError">
          <div class="load-error" role="alert">
            <p>{{ t('story.loadFailed') }}</p>
            <button type="button" class="load-error-retry pointer" @click="retryCurrentCategory">
              {{ t('story.retry') }}
            </button>
          </div>
        </template>
        <template v-else>
          <el-skeleton
            style="
              width: 100%;
              height: 290px;
              background-color: #3b3b3b;
              border-radius: 16px;
              border: 1px solid var(--, #3b3148);
            "
            v-for="item in 14"
            :key="item"
            animated
          >
            <template #template>
              <el-skeleton-item
                variant="image"
                style="
                  width: calc(100% - 14px);
                  margin-left: 7px;
                  height: 210px;
                  margin-top: 10px;
                  border-radius: 16px;
                "
              />
              <div style="padding: 14px">
                <el-skeleton-item variant="p" style="width: 50%" />
                <div style="display: flex; align-items: center; justify-items: space-between">
                  <el-skeleton-item variant="text" style="margin-right: 16px" />
                  <el-skeleton-item variant="text" style="width: 30%" />
                </div>
              </div>
            </template>
          </el-skeleton>
        </template>
      </div>

      <Sentinel
        :hasMore="isCategoryHasMore"
        :isLoading="isCategoryLoading"
        :setIsLoading="setIsLoading"
        :loadMore="loadMoreData"
      >
        <template #default="{ hasMore }">
          <div class="sentinel-content">
            <div v-if="hasMore === undefined">{{ hasMore }}</div>
            <!-- 空白占位符 -->
            <img src="@/assets/pic/loading.svg" alt="" v-else-if="hasMore" />
            <div class="loaded-msg" v-else>{{ t('home.noMoreData') }}</div>
          </div>
        </template>
      </Sentinel>
    </div>
  <Transition name="mobile-filter">
    <div
      v-if="isMobileFilterOpen && isBelow"
      class="mobile-filter-overlay"
      @click.self="isMobileFilterOpen = false"
    >
      <section
        id="mobile-filter-panel"
        ref="mobileFilterPanel"
        class="mobile-filter-panel"
        role="dialog"
        aria-modal="true"
        :aria-label="t('home.filterDialog')"
        tabindex="-1"
        @keydown="handleMobileFilterKeydown"
        @touchstart.passive="handleMobilePanelTouchStart"
        @touchmove="preventMobilePanelScrollChain"
        @wheel="preventMobilePanelWheelChain"
      >
        <h2 class="mobile-filter-title">{{ t('home.showMe') }}</h2>
        <div class="mobile-gender-filter" role="group" :aria-label="t('home.genderFilter')">
          <button
            v-for="option in genderOptions"
            :key="option.value"
            type="button"
            :class="{ active: genderFilter === option.value }"
            :aria-pressed="genderFilter === option.value"
            @click="changeGender(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
        <div class="mobile-category-list" :aria-label="t('home.category')" role="group">
          <button
            v-for="item in categoryArray"
            :key="item.name"
            type="button"
            :class="{ active: activeCategory === item.name }"
            :aria-pressed="activeCategory === item.name"
            @click="selectMobileCategory(item.name)"
          >
            {{ item.localized_name || item.name }}
          </button>
        </div>
      </section>
    </div>
  </Transition>
  </div>
  <UnlockPhoto @changeUnlockFlag="changeUnlockFlag"></UnlockPhoto>
</template>

<script setup lang="ts">
import Sentinel from '@/components/Sentinel.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { createNewChatData, enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore as useSettingStore } from '@/store/notPresist'
import { getCategoryCharacter, getHomeData, getSku, queryCharacter } from '@/utils/api'
import { prefetchImage } from '@/utils/prefetch.ts'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { useMediaQuery } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import {
  computed,
  nextTick,
  onActivated,
  onBeforeMount,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  watch
} from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import scrollCard from './scrollCard.vue'
// import $t from '@/i18n'
import { logEvent  } from '@/utils/logger'

useSetFontSize()

// 首屏首行的卡片数量：这些卡片不走懒加载、直接以高优先级加载，
// 因为它们大概率已经在视口内，走懒加载只会平白多一次占位图替换。
// 排版是自适应列数（minmax(13rem, 1fr)），这里取一个覆盖大多数宽度的值。
const EAGER_CARD_COUNT = 6

const characterStore = useCharacterInfo()
const mainStore = useMainStore()
const { chatArr } = storeToRefs(characterStore)
const { user, skuList } = storeToRefs(mainStore)
const settingStore = useSettingStore()
const { t } = useI18n()
const enteringCharacterId = ref('')

const handleCharacterClick = async(character) => {
  if (!character?.uuid || enteringCharacterId.value) return
  enteringCharacterId.value = character.uuid
  try {
    await enterCharacterChatPage(character, chatArr as any, { showLoading: false })
  } finally {
    enteringCharacterId.value = ''
  }
}

const route = useRoute()
const router = useRouter()
const homeCategory = ref('')
const activeCategory = ref('')
const categoryArray = ref([])
const currentCharaterArraryIx = ref(0)
const characterCache = ref({})
const getCharacterCacheKey = (categoryName: string, gender = genderFilter.value) => {
  return `${categoryName}::gender:${gender || 'all'}`
}
// 只有响应仍然属于「当前正在显示的分类」时才允许改列表索引。
// 首页接口可能比用户切分类返回得晚，旧代码会无条件把索引改成首页分类（或 findIndex 得到 -1），
// 结果要么串成别的分类的数据，要么一直停在骨架屏。
const syncVisibleCategoryIndex = (name) => {
  if (!name) return
  if (activeCategory.value && activeCategory.value !== name) return
  const index = categoryArray.value.findIndex((item) => item.name === name)
  if (index >= 0) currentCharaterArraryIx.value = index
}
const getCharacterIdentity = (character) => {
  return character?.uuid || character?.sku || character?._id || ''
}
const CHARACTER_IMAGE_FIELDS = ['cover', 'webp_cover', 'thumbnail_cover', 'avatar']
const handleCharacterImagesRefreshed = (payload) => {
  const characterId = String(payload?.uuid || '').trim()
  if (!characterId) return

  // 图片续签成功后同步更新已加载的列表缓存，切换分类或重新挂载时不再使用旧签名地址。
  Object.values(characterCache.value).forEach((cache: any) => {
    if (!Array.isArray(cache?.arr)) return
    cache.arr.forEach((character) => {
      if (getCharacterIdentity(character) !== characterId) return
      CHARACTER_IMAGE_FIELDS.forEach((field) => {
        const value = String(payload?.[field] || '').trim()
        if (value) character[field] = value
      })
    })
  })
}
const getCharacterCardIdentity = (character) => {
  const name = String(character?.name || '').trim().toLowerCase()
  const cover = String(
    character?.cover || character?.webp_cover || character?.thumbnail_cover || ''
  ).split('?')[0].trim()

  return name && cover ? `${name}::${cover}` : ''
}
const normalizeGender = (value) => {
  const gender = String(value ?? '').trim().toLowerCase()
  if (['1', 'female', 'woman', 'f'].includes(gender)) return 'female'
  if (['2', 'male', 'man', 'm'].includes(gender)) return 'male'
  return gender
}
const HOME_GENDER_FILTER_KEY = 'home-gender-filter'
const readGenderFilter = () => {
  try {
    return String(sessionStorage.getItem(HOME_GENDER_FILTER_KEY) || '')
  } catch {
    return ''
  }
}
const saveGenderFilter = (gender: string) => {
  try {
    sessionStorage.setItem(HOME_GENDER_FILTER_KEY, gender)
  } catch {
    // 某些隐私模式下 sessionStorage 不可用，不影响首页筛选功能。
  }
}
const filterCharactersByGender = (characters, selectedGender) => {
  const targetGender = normalizeGender(selectedGender)
  if (!targetGender) return characters

  return characters.filter((character) => {
    return normalizeGender(character?.gender) === targetGender
  })
}
// 接口的分页排序可能变化，导致相邻页返回同一个角色。合并分页数据时按角色标识去重，
// 同时兼容同一角色被服务端以不同 ID 返回的情况；没有可识别信息的数据仍保留。
const mergeUniqueCharacters = (current = [], incoming = []) => {
  const seenIds = new Set()
  const seenCards = new Set()
  const merged = []

  const appendUnique = (character) => {
    const identity = getCharacterIdentity(character)
    const cardIdentity = getCharacterCardIdentity(character)
    if (
      (identity && seenIds.has(identity)) ||
      (cardIdentity && seenCards.has(cardIdentity))
    ) return

    if (identity) seenIds.add(identity)
    if (cardIdentity) seenCards.add(cardIdentity)
    merged.push(character)
  }

  current.forEach(appendUnique)
  incoming.forEach(appendUnique)

  return merged
}
// 首页数据在途请求计数：page 1 与 page 2（loadMore）可能同时在途，
// 只有全部结束才算「首页不再加载」。用单个布尔的话，先返回的那个请求会把状态提前复位。
const homeInflightCount = ref(0)
const isHomeLoading = computed(() => homeInflightCount.value > 0)
const pendingHomeRequests = new Map()
const pendingCategoryRequests = new Map()
// 每个分类最新的请求令牌：只有最新请求可以复位该分类的 isLoading，
// 避免旧请求晚返回时把新请求的加载状态提前关掉。
const latestCategoryRequestTokens = new Map()
let categoryRequestTokenSeed = 0
// 组件是否已卸载：卸载后在途请求的异步回调不应再写组件状态
let isUnmounted = false
// keep-alive 缓存下来的首页实例在离开后 watcher 仍然存活：
// 不拦住的话，每次切分类它都会跟着发一份完全重复的请求（白耗流量，也容易触发服务端限流），
// 响应又只写到自己这份不显示的状态里。
const isPageActive = ref(true)
// 分类加载失败自愈：请求失败（网络错误 / 后端异常 / 响应结构异常）之后，
// 分类、性别、索引、缓存都不会再变化，只在状态变化时补拉的逻辑就再也触发不了，
// 页面会一直停在骨架屏。这里在每次请求结束后重新核对当前分类是否已有数据，
// 没有就按固定间隔重试；重试次数用尽后展示失败态，由用户手动重试，避免后台无限重发。
const CATEGORY_RETRY_DELAYS = [1000, 2500]
const categoryRetryCounts = new Map<string, number>()
const categoryRetryTimers = new Map<string, ReturnType<typeof setTimeout>>()
const categoryLoadErrors = ref<Record<string, boolean>>({})
const categoryRequestSettledSeq = ref(0)
// 首页数据失败重试：首屏请求失败时分类栏也会一直停在骨架屏，这里同样补两次
const HOME_RETRY_DELAYS = [1000, 2500]
let homeRetryCount = 0
let homeRetryTimer: ReturnType<typeof setTimeout> | null = null

const clearCategoryRetryTimer = (cacheKey: string) => {
  const timer = categoryRetryTimers.get(cacheKey)
  if (timer) {
    clearTimeout(timer)
    categoryRetryTimers.delete(cacheKey)
  }
}

const clearCategoryLoadError = (cacheKey: string) => {
  if (!categoryLoadErrors.value[cacheKey]) return
  const next = { ...categoryLoadErrors.value }
  delete next[cacheKey]
  categoryLoadErrors.value = next
}
const navScroll = ref(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const isRtl = document.documentElement.dir === 'rtl'
const isBelow = useMediaQuery('(max-width: 767px)')
const isMin = useMediaQuery('(max-width: 688px)')

// 悬浮卡片：用 JS 控制悬浮态，并且「离开」延迟生效。
// 原因：卡片悬浮时会 scale 放大，自身命中区域跟着变大/变小，
// 鼠标停在卡片与空白的交界线上时会「放大 → 边界变化 → 判定离开 → 复原 → 又判定进入」
// 来回震荡。延迟离开让这个抖动被吸收掉，不会反复放大又复原。
const hoveredIx = ref(-1)
let hoverLeaveTimer = null
const handleCardEnter = (index) => {
  if (hoverLeaveTimer) {
    clearTimeout(hoverLeaveTimer)
    hoverLeaveTimer = null
  }
  hoveredIx.value = index
}
const handleCardLeave = () => {
  if (hoverLeaveTimer) clearTimeout(hoverLeaveTimer)
  hoverLeaveTimer = setTimeout(() => {
    hoveredIx.value = -1
  }, 120)
}
// 切换分类后索引对应的已不是同一张卡片，重置悬浮态，避免出现「没悬浮却放大」
watch(currentCharaterArraryIx, () => {
  hoveredIx.value = -1
})

const isLoadingArray = ref<{ name: string; isLoading: boolean }[]>([])
const isCategoryHasMore = computed(() => {
  return characterCache.value[getCharacterCacheKey(activeCategory.value)]?.hasMore
})
const isCategoryLoading = computed(() => {
  return isLoadingArray.value.find((item) => item.name === activeCategory.value)?.isLoading
})

const currentCharaterArrary = computed(() => {
  if (currentCharaterArraryIx.value > -1 && categoryArray.value[currentCharaterArraryIx.value]) {
    const categoryName = categoryArray.value[currentCharaterArraryIx.value].name
    const characters = characterCache.value[getCharacterCacheKey(categoryName)]?.arr || []
    // 最后一层兜底：即使组件热更新前缓存里已经存在重复数据，也会在渲染前清理。
    return mergeUniqueCharacters(
      [],
      filterCharactersByGender(characters, genderFilter.value)
    )
  } else {
    return []
  }
})
const hasCurrentCategoryCache = computed(() => {
  const category = categoryArray.value[currentCharaterArraryIx.value]
  return Boolean(category && getCharacterCacheKey(category.name) in characterCache.value)
})
// 当前分类自动重试也用尽后仍没有数据：模板展示失败态 + 手动重试入口，不再一直转骨架屏
const currentCategoryLoadError = computed(() => {
  const category = categoryArray.value[currentCharaterArraryIx.value]
  return Boolean(category && categoryLoadErrors.value[getCharacterCacheKey(category.name)])
})
const genderOptions = computed(() => [
  { label: t('home.female'), value: '1' },
  { label: t('home.male'), value: '2' },
  { label: t('home.all'), value: '' }
])
// 首页组件从聊天页返回后可能会重新挂载，筛选条件不能只保存在组件 ref 中。
// 用 sessionStorage 保留当前标签页内的选择，刷新页面或返回首页时仍能恢复。
const genderFilter = ref(readGenderFilter())
const isMobileFilterOpen = ref(false)
let mobilePanelTouchY = 0
const handleMobilePanelTouchStart = (event: TouchEvent) => {
  mobilePanelTouchY = event.touches[0]?.clientY || 0
}
const preventMobilePanelScrollChain = (event: TouchEvent) => {
  const touch = event.touches[0]
  if (!touch) return

  const panel = event.currentTarget as HTMLElement
  const deltaY = touch.clientY - mobilePanelTouchY
  const isAtTop = panel.scrollTop <= 0
  const isAtBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1

  if ((isAtTop && deltaY > 0) || (isAtBottom && deltaY < 0)) {
    event.preventDefault()
  }
  mobilePanelTouchY = touch.clientY
}
const preventMobilePanelWheelChain = (event: WheelEvent) => {
  const panel = event.currentTarget as HTMLElement
  const isAtTop = panel.scrollTop <= 0
  const isAtBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1

  if ((isAtTop && event.deltaY < 0) || (isAtBottom && event.deltaY > 0)) {
    event.preventDefault()
  }
}
const mobileFilterTrigger = ref<HTMLElement | null>(null)
const mobileFilterPanel = ref<HTMLElement | null>(null)
let lastFocusedBeforeMobileFilter: HTMLElement | null = null

const MOBILE_FILTER_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',')

const getMobileFilterFocusable = () => {
  const panel = mobileFilterPanel.value
  if (!panel) return []
  return Array.from(panel.querySelectorAll<HTMLElement>(MOBILE_FILTER_FOCUSABLE_SELECTOR))
    .filter((element) => element.getClientRects().length > 0)
}

const handleMobileFilterKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    isMobileFilterOpen.value = false
    return
  }
  if (event.key !== 'Tab') return

  const panel = mobileFilterPanel.value
  if (!panel) return

  const focusable = getMobileFilterFocusable()
  if (!focusable.length) {
    event.preventDefault()
    panel.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement as HTMLElement | null
  const activeInside = Boolean(active && panel.contains(active))

  if (event.shiftKey) {
    if (!activeInside || active === panel || active === first) {
      event.preventDefault()
      last.focus()
    }
    return
  }

  if (!activeInside || active === panel || active === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => isMobileFilterOpen.value && isBelow.value,
  async(open) => {
    if (open) {
      lastFocusedBeforeMobileFilter =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      await nextTick()
      mobileFilterPanel.value?.focus()
      return
    }

    const target = lastFocusedBeforeMobileFilter || mobileFilterTrigger.value
    lastFocusedBeforeMobileFilter = null
    await nextTick()
    if (target && document.contains(target)) target.focus()
  }
)
let mobileFilterKeydownAttached = false
const handleMobileFilterDocumentKeydown = (event: KeyboardEvent) => {
  if (!isMobileFilterOpen.value || !isBelow.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    isMobileFilterOpen.value = false
    return
  }
  if (event.key === 'Tab' && !mobileFilterPanel.value?.contains(document.activeElement)) {
    handleMobileFilterKeydown(event)
  }
}
const syncMobileFilterDocumentListener = (open) => {
  if (open && !mobileFilterKeydownAttached) {
    document.addEventListener('keydown', handleMobileFilterDocumentKeydown)
    mobileFilterKeydownAttached = true
  } else if (!open && mobileFilterKeydownAttached) {
    document.removeEventListener('keydown', handleMobileFilterDocumentKeydown)
    mobileFilterKeydownAttached = false
  }
}
watch(
  () => isMobileFilterOpen.value && isBelow.value,
  (open) => syncMobileFilterDocumentListener(open)
)
// 窗口变宽后移动端面板会被 v-if 移除，但打开状态会留着；
// 不主动复位的话，回到移动端时筛选面板会意外重新弹出。
watch(isBelow, (below) => {
  if (!below) isMobileFilterOpen.value = false
})
let genderRequestVersion = 0
const changeGender = (gender: string) => {
  if (genderFilter.value === gender) return
  genderFilter.value = gender
  saveGenderFilter(gender)
  genderRequestVersion += 1

  const targetCategory = activeCategory.value || homeCategory.value
  const cacheKey = getCharacterCacheKey(targetCategory, gender)
  // 用户主动切性别 = 重新给一次重试预算，并取消上一性别遗留的待重试请求
  clearCategoryRetryTimer(cacheKey)
  clearCategoryLoadError(cacheKey)
  categoryRetryCounts.delete(cacheKey)
  if (targetCategory && cacheKey in characterCache.value) {
    currentCharaterArraryIx.value = categoryArray.value.findIndex(
      (item) => item.name === targetCategory
    )
    return
  }

  if (!targetCategory || targetCategory === homeCategory.value) {
    fetchHomeData(1, true, genderRequestVersion)
  } else {
    currentCharaterArraryIx.value = categoryArray.value.findIndex(
      (item) => item.name === targetCategory
    )
    fetchCategoryData(targetCategory, 1, true, genderRequestVersion)
  }
}
const selectMobileCategory = (categoryName: string) => {
  isMobileFilterOpen.value = false
  router.push(categoryRoute(categoryName))
}

onBeforeMount(async() => {
  const dynamicImage = await import('@/assets/pic/unlock-bgimg.png')
  // console.log('onBeforeMount prefetchImage: unlock-bgimg.png', dynamicImage)
  // 这张图 425KB，且只在解锁弹窗里用到；放到页面空闲时段再预取，避免和首屏 LCP 图抢带宽
  const prefetchWhenIdle = () => prefetchImage(dynamicImage.default || dynamicImage)
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(prefetchWhenIdle, { timeout: 4000 })
  } else {
    setTimeout(prefetchWhenIdle, 2000)
  }
})

onMounted(async() => {
  if (user.value) {
    await fetchHomeData(1)
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        await fetchHomeData(1)
      }
    })
  }
  // await getSkus()
  handleScroll()
  window.addEventListener('resize', handleScroll)
  // 如果是通过 /:lang?/category/:category 路由进入，自动选中对应分类
  syncFromRoute()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleScroll)
  // 拖拽途中被卸载（切路由）时把 window 上的监听一起摘掉
  endNavDrag()
  if (hoverLeaveTimer) clearTimeout(hoverLeaveTimer)
  isUnmounted = true
  // 卸载后不再补发失败重试
  categoryRetryTimers.forEach((timer) => clearTimeout(timer))
  categoryRetryTimers.clear()
  if (homeRetryTimer) {
    clearTimeout(homeRetryTimer)
    homeRetryTimer = null
  }
  // 组件卸载后不再需要这些在途请求的引用，清空 Map，
  // 避免请求（网络慢/超时）未返回前 promise 闭包一直被组件持有
  pendingHomeRequests.clear()
  pendingCategoryRequests.clear()
  latestCategoryRequestTokens.clear()
  // 卸载后清理页面滚动监听，避免 keep-alive/路由切换后残留旧组件回调
  window.removeEventListener('scroll', handlePageScroll)
  syncMobileFilterDocumentListener(false)
})

onDeactivated(() => {
  // 首次挂载时 onActivated 可能先于 onMounted 触发，但这里只需要标记离开；
  // 离开后不再响应路由变化（隐藏实例重复发请求的问题见 isPageActive 注释）
  isPageActive.value = false
})

onActivated(() => {
  isPageActive.value = true
  // 首页被 keep-alive 恢复时，以当前标签页保存的筛选值为准，避免按钮状态
  // 和返回后实际发起请求使用的性别不一致。
  const storedGender = readGenderFilter()
  if (storedGender !== genderFilter.value) {
    changeGender(storedGender)
  }
  // keepAlive 恢复时，检查路由参数是否需要切换分类
  syncFromRoute()
})

// 获取sku列表数据
const getSkus = async() => {
  try {
    const res = await getSku({
      userId: user.value.user_id,
      ts: new Date().getTime()
    })
    if (Array.isArray(res) && res.length > 0) {
      mainStore.skuList = res
    }
    // console.log('getSku 响应:', res)
  } catch (error) {
    console.error('getSku error :', error)
  }
}

// 关闭弹窗
const changeUnlockFlag = async(flag: boolean, data: any) => {
  settingStore.unlockPhotoDialogModel.showFlag = flag

  if (data && data.paid) {
    const loading = ElLoading.service({
      lock: false,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })

    const res = await queryCharacter({
      userId: user.value?.user_id,
      characterId: [data.sku]
    })

    if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
      mainStore.updateUser()
      mainStore.queryUserHistory()
      // getSkus()
      createNewChatData(res[0], loading)
    }
  }
}

// 首屏数据失败后补拉：失败时不会有任何状态变化，不补拉的话分类栏会一直停在骨架屏。
// 只在「还没有任何分类数据、也没有更新的性别版本在途」时重试，避免和正常请求重复。
const scheduleHomeRetry = (targetPage: number, requestVersion: number) => {
  if (isUnmounted || !isPageActive.value) return
  if (targetPage !== 1) return
  if (categoryArray.value.length) return
  if (requestVersion !== genderRequestVersion) return
  if (homeRetryCount >= HOME_RETRY_DELAYS.length) return

  const delay = HOME_RETRY_DELAYS[homeRetryCount]
  homeRetryCount += 1
  if (homeRetryTimer) clearTimeout(homeRetryTimer)
  homeRetryTimer = setTimeout(() => {
    homeRetryTimer = null
    if (isUnmounted || !isPageActive.value) return
    if (requestVersion !== genderRequestVersion) return
    if (categoryArray.value.length) return
    void fetchHomeData(1)
  }, delay)
}

// 获取首页popular数据
const fetchHomeData = async(targetPage: number, forceRefresh = false, requestVersion = genderRequestVersion) => {
  const requestGender = genderFilter.value
  const requestKey = `${user.value?.user_id || 'guest'}:${targetPage}:${requestGender}${forceRefresh ? `:refresh:${requestVersion}` : ''}`
  const pendingRequest = pendingHomeRequests.get(requestKey)
  if (pendingRequest && !forceRefresh) {
    return pendingRequest
  }

  // 已有首页请求在途时不再重复发起首屏加载（同一用户同一页由上面的 Map 兜底）。
  // 放在这里而不是请求体里：被跳过的调用不该注册 key，也不该改动在途计数。
  if (targetPage === 1 && isHomeLoading.value && !forceRefresh) {
    return
  }

  const request = (async() => {
    homeInflightCount.value += 1
    try {
      syncVisibleCategoryIndex(homeCategory.value)

      const params = {
        page: targetPage,
        userId: user.value?.user_id,
        ...(requestGender ? { gender: requestGender } : {})
      }
      const res = await getHomeData(params)

      // 组件已卸载则不再处理响应，避免对已销毁实例继续做状态写入
      if (isUnmounted || requestVersion !== genderRequestVersion) return

      // 首屏数据到手，清掉失败重试状态
      homeRetryCount = 0
      if (homeRetryTimer) {
        clearTimeout(homeRetryTimer)
        homeRetryTimer = null
      }

      // console.log('getHomeData 响应:', res)

      const firstCategoryName = res.category[0].name
      // 首次加载首页时，分类数据还未知，因此需要默认选中第一个。后续不应该再在该方法中改变activeCategory。
      if (!activeCategory.value) {
        const tmpName = firstCategoryName == res.name ? res.name : firstCategoryName
        homeCategory.value = res.name
        activeCategory.value = tmpName
      }

      // 加载所有分类
      if (!categoryArray.value.length && Array.isArray(res.category) && res.category.length) {
        categoryArray.value = firstCategoryName == res.name ? res.category : [{ name: res.name }, ...res.category]
        // categoryArray.value = [{name: res.name}, ...res.category]
        categoryArray.value.forEach((item) => {
          if (!isLoadingArray.value.some((loadingItem) => loadingItem.name === item.name)) {
            isLoadingArray.value.push({
              name: item.name,
              isLoading: false
            })
          }
        })

        const container = navScroll.value
        container.addEventListener('scroll', handleScroll)
        handleScroll()
      }

      // 加载当前展示的分类
      if (Array.isArray(res.characters) && (res.characters.length || (forceRefresh && targetPage === 1))) {
        const cacheKey = getCharacterCacheKey(res.name, requestGender)
        const genderMatchedCharacters = filterCharactersByGender(
          res.characters,
          requestGender
        )
        const characters = mergeUniqueCharacters([], genderMatchedCharacters)
        // 如果当前分类有缓存，则将数据添加到缓存中（追加缓存）
        if (forceRefresh && targetPage === 1) {
          characterCache.value[cacheKey] = {
            arr: characters,
            hasMore: res.has_more,
            page: res.page
          }
          syncVisibleCategoryIndex(res.name)
        } else if (cacheKey in characterCache.value) {
          const currentCharaterCache = characterCache.value[cacheKey]
          if (targetPage <= currentCharaterCache.page) {
            return
          }
          currentCharaterCache.arr = mergeUniqueCharacters(
            currentCharaterCache.arr,
            characters
          )
          currentCharaterCache.hasMore = res.has_more
          currentCharaterCache.page = res.page
        } else {
          // 如果当前分类没有缓存，则创建缓存（新建缓存）
          characterCache.value[cacheKey] = {
            arr: characters,
            hasMore: res.has_more,
            page: res.page
          }
          syncVisibleCategoryIndex(res.name)
        }
      }
      if (activeCategory.value != res.name && isPageActive.value) {
        await clickNav(activeCategory.value)
      }
    } catch (error) {
      console.error('get 请求失败:', error)
      scheduleHomeRetry(targetPage, requestVersion)
    } finally {
      pendingHomeRequests.delete(requestKey)
      // 组件已卸载时不再改动响应式状态，避免对已销毁实例的更新
      if (!isUnmounted) {
        homeInflightCount.value = Math.max(0, homeInflightCount.value - 1)
      }
    }
  })()

  pendingHomeRequests.set(requestKey, request)
  return request
}

// 获取分类数据
const fetchCategoryData = async(targetCategory: string, targetPage: number, forceRefresh = false, requestVersion = genderRequestVersion) => {
  const requestGender = genderFilter.value
  const requestKey = `${user.value?.user_id || 'guest'}:${targetCategory}:${targetPage}:${requestGender}${forceRefresh ? `:refresh:${requestVersion}` : ''}`
  const pendingRequest = pendingCategoryRequests.get(requestKey)
  if (pendingRequest) {
    return pendingRequest
  }

  // 正常情况首屏分类列表返回时已经写好了每一项的 isLoading 标记；
  // 这里兜底：缺项时补一个，否则下面的 `if (!targetCategoryFlag) return` 会静默跳过，
  // 表现为「切了分类没发请求、骨架屏一直停着」。
  let targetCategoryFlag = isLoadingArray.value.find((item) => item.name === targetCategory)
  if (!targetCategoryFlag) {
    isLoadingArray.value.push({ name: targetCategory, isLoading: false })
    targetCategoryFlag = isLoadingArray.value.find((item) => item.name === targetCategory)
  }
  let hasSendRequest = false
  let requestToken = 0

  const request = (async() => {
    try {
      // Sentinel 会在调用 loadMore 前先把分类标记为 loading，不能再用这个
      // 标记拒绝请求；同一请求的并发去重由 pendingCategoryRequests 负责。
      if (!targetCategoryFlag) {
        return
      }
      targetCategoryFlag.isLoading = true
      setIsLoading(true)
      hasSendRequest = true
      requestToken = ++categoryRequestTokenSeed
      latestCategoryRequestTokens.set(targetCategory, requestToken)

      currentCharaterArraryIx.value = categoryArray.value.findIndex(
        (item) => item.name === targetCategory
      )

      const res = await getCategoryCharacter({
        page: targetPage,
        userId: user.value?.user_id,
        type: targetCategory,
        gender: requestGender,
        __mainRecommendTitle: '推荐'
      })
      if (isUnmounted || (forceRefresh && requestVersion !== genderRequestVersion)) return

      if (Array.isArray(res.characters)) {
        const cacheKey = getCharacterCacheKey(targetCategory, requestGender)
        const currentCharaterCache = characterCache.value[cacheKey]
        const genderMatchedCharacters = filterCharactersByGender(
          res.characters,
          requestGender
        )
        const characters = mergeUniqueCharacters([], genderMatchedCharacters)
        if (targetPage === 1 || !currentCharaterCache) {
          characterCache.value[cacheKey] = {
            arr: characters,
            hasMore: res.has_more,
            page: res.page
          }
        } else if (targetPage > currentCharaterCache.page) {
          currentCharaterCache.arr = mergeUniqueCharacters(
            currentCharaterCache.arr,
            characters
          )
          currentCharaterCache.hasMore = res.has_more
          currentCharaterCache.page = res.page
        }

        // 切换到未缓存的分类时，clickNav 会先将索引置为 -1 来显示加载状态。
        // 请求返回后必须恢复当前分类索引，否则即使缓存已经写入，模板仍会一直渲染骨架屏。
        if (activeCategory.value === targetCategory) {
          currentCharaterArraryIx.value = categoryArray.value.findIndex(
            (item) => item.name === targetCategory
          )
        }
        clearCategoryLoadError(cacheKey)
        categoryRetryCounts.delete(cacheKey)
      } else {
        // 响应结构不对（例如后端错误体）按失败处理：交给下面的自愈重试，不能静默跳过
        console.warn('分类角色数据异常:', targetCategory, res)
      }
    } catch (error) {
      console.error('get 请求失败:', error)
    } finally {
      pendingCategoryRequests.delete(requestKey)
      if (
        !isUnmounted &&
        hasSendRequest &&
        latestCategoryRequestTokens.get(targetCategory) === requestToken
      ) {
        latestCategoryRequestTokens.delete(targetCategory)
        targetCategoryFlag.isLoading = false
      }
      // 每次请求结束都通知一次自愈核对：失败时没有其它状态变化，
      // 只有这个计数器能让「当前分类仍无数据」被重新检查并补发请求。
      categoryRequestSettledSeq.value += 1
    }
  })()

  pendingCategoryRequests.set(requestKey, request)
  return request
}

// 加载更多数据的函数
const loadMoreData = async() => {
  const targetCategoryArray = characterCache.value[getCharacterCacheKey(activeCategory.value)]
  if (!targetCategoryArray || !targetCategoryArray.hasMore) {
    return
  }

  if (activeCategory.value === homeCategory.value) {
    return fetchHomeData(targetCategoryArray.page + 1)
  }
  return fetchCategoryData(activeCategory.value, targetCategoryArray.page + 1)
}

// 兜底自愈：当前分类既没有缓存、也没有在途请求时补拉；
// 数据其实已经缓存、只是索引被别的响应改走时，把索引同步回来。
// 分类/性别的切换链路里只要有一处被静默跳过（比如缺 isLoading 标记、或点导航被拖拽拦截），
// 页面就会一直停在骨架屏；这里在每次状态变化和请求结束后都核对一次。
// 重点：请求「失败」时没有任何状态变化，所以除了上面的状态，还要监听
// categoryRequestSettledSeq（每次请求结束 +1），否则失败后永远不会再补发请求。
const reconcileCurrentCategory = () => {
  if (!isPageActive.value) return
  const category = activeCategory.value
  // 首页分类（homeCategory）的数据由 fetchHomeData 负责，不走分类接口
  if (!category || category === homeCategory.value) return
  const targetIndex = categoryArray.value.findIndex((item) => item.name === category)
  if (targetIndex < 0) return

  const cacheKey = getCharacterCacheKey(category)
  if (cacheKey in characterCache.value) {
    if (currentCharaterArraryIx.value !== targetIndex) {
      currentCharaterArraryIx.value = targetIndex
    }
    clearCategoryLoadError(cacheKey)
    categoryRetryCounts.delete(cacheKey)
    return
  }
  // 已经进入失败态：等用户点「重试」，不在后台无限重发
  if (categoryLoadErrors.value[cacheKey]) return
  // 同一分类/性别/页码的请求可能在途（强制刷新的 key 还带 :refresh:版本号），
  // 两种形态都要认，否则这里会重复发一次同样的首屏请求。
  const pendingPrefix = `${user.value?.user_id || 'guest'}:${category}:1:${genderFilter.value}`
  const hasPendingRequest = [...pendingCategoryRequests.keys()]
    .some((key) => key === pendingPrefix || key.startsWith(`${pendingPrefix}:refresh:`))
  if (hasPendingRequest) return

  // 已经排了一次重试：等它执行，不要在等待期间把次数耗光
  if (categoryRetryTimers.has(cacheKey)) return

  // 失败重试：每次失败按固定间隔补拉，次数用尽后展示失败态
  const attempt = categoryRetryCounts.get(cacheKey) || 0
  if (attempt >= CATEGORY_RETRY_DELAYS.length) {
    categoryLoadErrors.value = { ...categoryLoadErrors.value, [cacheKey]: true }
    return
  }
  categoryRetryCounts.set(cacheKey, attempt + 1)
  clearCategoryRetryTimer(cacheKey)
  const timer = setTimeout(() => {
    categoryRetryTimers.delete(cacheKey)
    if (isUnmounted || !isPageActive.value || activeCategory.value !== category) return
    if (getCharacterCacheKey(category) in characterCache.value) return
    currentCharaterArraryIx.value = categoryArray.value.findIndex((item) => item.name === category)
    void fetchCategoryData(category, 1)
  }, CATEGORY_RETRY_DELAYS[attempt])
  categoryRetryTimers.set(cacheKey, timer)
}

watch(
  () => [
    activeCategory.value,
    genderFilter.value,
    currentCharaterArraryIx.value,
    characterCache.value[getCharacterCacheKey(activeCategory.value)],
    categoryRequestSettledSeq.value,
    isPageActive.value
  ],
  reconcileCurrentCategory
)

// 自动重试也用尽后的手动重试入口
const retryCurrentCategory = () => {
  const category = activeCategory.value
  if (!category) return
  const cacheKey = getCharacterCacheKey(category)
  clearCategoryRetryTimer(cacheKey)
  clearCategoryLoadError(cacheKey)
  categoryRetryCounts.delete(cacheKey)
  currentCharaterArraryIx.value = categoryArray.value.findIndex((item) => item.name === category)

  if (category === homeCategory.value) {
    void fetchHomeData(1, true)
    return
  }
  void fetchCategoryData(category, 1)
}


//切换分类
const clickNav = async(targetCategory: string) => {
  activeCategory.value = targetCategory
  const cacheKey = getCharacterCacheKey(targetCategory)
  // 用户主动切分类 = 重新给一次重试预算，并清掉上一次的失败态
  clearCategoryRetryTimer(cacheKey)
  clearCategoryLoadError(cacheKey)
  categoryRetryCounts.delete(cacheKey)
  const targetCategoryArray = characterCache.value[cacheKey]
  // 有缓存使用缓存，否则加载分类数据
  if (targetCategoryArray) {
    currentCharaterArraryIx.value = categoryArray.value.findIndex(
      (item) => item.name === targetCategory
    )
  } else {
    currentCharaterArraryIx.value = -1
    await fetchCategoryData(targetCategory, 1)
  }

  logEvent(`click_category_${targetCategory}`, {})
}

// 生成分类的路由对象，用于 router-link。
// 保留当前语言前缀，避免切换分类时丢失语言上下文。
// 对分类名做 URL 编码，与预渲染脚本（encodeURIComponent）保持一致，
// 确保运行时链接与静态生成的 canonical/目录路径完全匹配。
const categoryRoute = (categoryName: string) => {
  const lang = (route.params.lang as string) || ''
  const encoded = encodeURIComponent(categoryName)
  const path = lang ? `/${lang}/category/${encoded}` : `/category/${encoded}`
  return path
}

// 解析当前路由中的分类名（做 URL 解码，与 categoryRoute 编码对应）
const getRouteCategory = (): string | undefined => {
  const raw = route.params.category as string | undefined
  if (!raw) return undefined
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

// 根据路由参数自动选中分类（用于 /:lang?/category/:category 入口）。
// 若分类列表尚未加载完成，则不在此处轮询，交由下方的 watch(categoryArray)
// 在数据就绪时响应式地完成选中，避免 setTimeout 轮询带来的延迟与竞态。
const syncFromRoute = async() => {
  // keep-alive 里缓存但不在前台的实例不再响应路由变化，避免跟着发重复请求
  if (!isPageActive.value) return
  const routeCategory = getRouteCategory()
  if (!routeCategory) return
  if (!categoryArray.value.length) return

  const idx = categoryArray.value.findIndex((item: any) => item.name === routeCategory)
  if (idx < 0) return

  await clickNav(routeCategory)
  TouchnavScroll(idx)
}

// 监听路由参数变化（在分类页面间切换时）
watch(() => route.params.category, () => {
  syncFromRoute()
})

// 分类列表加载完成后，若当前处于分类路由，则响应式地完成选中。
// 取代原先的 setTimeout 轮询方案，数据一到即选中，无额外延迟。
watch(
  () => categoryArray.value.length,
  (len) => {
    if (len) {
      syncFromRoute()
    }
  }
)

// 获取归一化的滚动位置（RTL 下 Chrome 的 scrollLeft 为负数，统一转为正数处理）
const getNormalizedScrollLeft = (container) => {
  return isRtl ? Math.abs(container.scrollLeft) : container.scrollLeft
}

//滚动条处理
const handleScroll = () => {
  if (navScroll.value) {
    const container = navScroll.value
    const { scrollWidth, clientWidth } = container
    const scrollLeft = getNormalizedScrollLeft(container)
    const hasHorizontalScroll = scrollWidth > clientWidth // 存在滚动条

    canScrollLeft.value = scrollLeft > 0 // 左侧可滚动
    canScrollRight.value = hasHorizontalScroll && scrollLeft < scrollWidth - clientWidth - 1
  }
}

// 分类标签拖拽滑动：桌面端按住左键拖动 = 横向滚动。
// 触摸端不接管（pointerType 不是 mouse 直接返回）：移动端本来就支持手指拖动，
// 这里再改 scrollLeft 会和原生惯性滚动打架。
const NAV_DRAG_THRESHOLD = 5 // 位移超过这个距离才算拖动，避免轻微抖动被当成拖动而吃掉点击
const navDrag = {
  pointerId: -1,
  startX: 0,
  lastX: 0,
  moved: false
}
const isNavDragging = ref(false)

const startNavDrag = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return
  if (!navScroll.value) return

  navDrag.pointerId = e.pointerId
  navDrag.startX = e.clientX
  navDrag.lastX = e.clientX
  navDrag.moved = false
  isNavDragging.value = true
  // 监听挂 window 而不是用 setPointerCapture：捕获会把后续鼠标事件重定向到容器，
  // 普通点击（按下即松开）也会被算在容器身上，分类标签就点不动了。
  // 挂 window 同样能跟踪到容器外的移动，松手在页面外时再用 blur 兜底。
  window.addEventListener('pointermove', moveNavDrag)
  window.addEventListener('pointerup', endNavDrag)
  window.addEventListener('pointercancel', endNavDrag)
  window.addEventListener('blur', endNavDrag)
}

const moveNavDrag = (e: PointerEvent) => {
  if (e.pointerId !== navDrag.pointerId) return
  const container = navScroll.value as HTMLElement | null
  if (!container) return

  if (!navDrag.moved && Math.abs(e.clientX - navDrag.startX) > NAV_DRAG_THRESHOLD) {
    navDrag.moved = true
  }
  const deltaX = e.clientX - navDrag.lastX
  navDrag.lastX = e.clientX
  if (!deltaX) return
  // RTL 下 Chrome 的 scrollLeft 是负数，统一用「减去位移」表达，两个方向都对
  container.scrollLeft -= deltaX
}

const endNavDrag = () => {
  if (navDrag.pointerId === -1) return
  navDrag.pointerId = -1
  isNavDragging.value = false
  window.removeEventListener('pointermove', moveNavDrag)
  window.removeEventListener('pointerup', endNavDrag)
  window.removeEventListener('pointercancel', endNavDrag)
  window.removeEventListener('blur', endNavDrag)
}

// 拖动结束后浏览器还会补一次 click，如果放过去就会顺带跳到拖过的那个分类
const suppressNavDragClick = (e: MouseEvent) => {
  // detail === 0 是键盘（Enter）触发的 click，不是拖拽后的那次，不能拦
  if (!navDrag.moved || e.detail === 0) return
  navDrag.moved = false
  e.preventDefault()
  e.stopPropagation()
}

//分类栏滚动控制
const clickNavScrool = (type) => {
  const container = navScroll.value
  const maxScroll = container.scrollWidth - container.clientWidth
  const startScrollLeft = getNormalizedScrollLeft(container)
  let targetScrollLeft = 0
  if (type) {
    targetScrollLeft = Math.max(0, startScrollLeft - 350)
  } else {
    targetScrollLeft = Math.min(maxScroll, startScrollLeft + 350)
  }

  const duration = 300
  const startTime = performance.now()

  const animateScroll = (currentTime) => {
    const elapsedTime = currentTime - startTime
    if (elapsedTime < duration) {
      const progress = elapsedTime / duration
      const currentValue = startScrollLeft - (startScrollLeft - targetScrollLeft) * progress
      container.scrollLeft = isRtl ? -currentValue : currentValue
      window.requestAnimationFrame(animateScroll)
    } else {
      container.scrollLeft = isRtl ? -targetScrollLeft : targetScrollLeft
    }
  }

  window.requestAnimationFrame(animateScroll)
}

const setIsLoading = (isLoading: boolean) => {
  const targetCategory = isLoadingArray.value.find((item) => item.name === activeCategory.value)
  if (!targetCategory) return
  if (!isLoading && (isHomeLoading.value || latestCategoryRequestTokens.size)) return
  targetCategory.isLoading = isLoading
}

//滑动切换分类
const startX = ref(0)
const startY = ref(0)
const TouchStart = (e:TouchEvent) => {
  startX.value = e.touches[0].clientX
  startY.value = e.touches[0].clientY
}
const TouchEnd = (e:TouchEvent) => {
  const endX = e.changedTouches[0].clientX
  const endY = e.changedTouches[0].clientY
  //滑动距离
  const deltaX = endX - startX.value
  const deltaY = endY - startY.value

  //滑动距离大于70且水平距离大于垂直距离
  if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 70) {
    const currentIndex = currentCharaterArraryIx.value //当前分类索引
    if (deltaX < 0) { //右滑
      if (currentIndex < categoryArray.value.length - 1) {
        // 通过路由导航触发，让 URL 与分类同步，便于索引
        router.push(categoryRoute(categoryArray.value[currentIndex + 1].name))
        TouchnavScroll(currentIndex + 1)
      }
    } else { //左滑
      if (currentIndex > 0) {
        router.push(categoryRoute(categoryArray.value[currentIndex - 1].name))
        TouchnavScroll(currentIndex - 1)
      }
    }
  }
}
//分类栏滚动
const TouchnavScroll = (index:number) => {
  const container = navScroll.value
  if (!container) return

  const items = container.getElementsByClassName('item')
  const target = items[index] as HTMLElement
  if (target) {
    container.scrollTo({
      left: target.offsetLeft - container.clientWidth / 2 + target.clientWidth / 2,
      behavior: 'smooth'
    })
  }
}

// 页面滚动时鼠标位置可能仍停在原卡片上，浏览器不会可靠地触发 mouseleave；
// 清掉悬浮态，避免分页插入新卡片时旧卡片继续放大并参与溢出计算。
const handlePageScroll = () => {
  if (hoveredIx.value >= 0) hoveredIx.value = -1
}

window.addEventListener('scroll', handlePageScroll, { passive: true })


</script>

<style lang="scss" scoped>
  .home-cate {
    position: relative;
    padding-top: 15px;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: auto;
    .tit {
      line-height: 36px;
      font-weight: 500;
      font-size: 28px;
      color: white;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;

      .gender-filter {
        display: flex;
        gap: 8px;

        button {
          padding: 5px 14px;
          border: 1px solid #5b5367;
          border-radius: 6px;
          background: transparent;
          color: #c7c3ce;
          font-size: 14px;
          line-height: 20px;
          cursor: pointer;

          &.active {
            border-color: var(--tab_select_color, #5f576b);
            background: var(--tab_select_color, #5f576b);
            color: #fff;
          }
        }
      }
    }

    .nav-container {
      position: absolute;
      left: 0;
      right: 0;
      height: 80px;
      color: white;
      display: flex;
      align-items: center;
      font-size: 20px;
      overflow: hidden;

      ::-webkit-scrollbar:horizontal {
        width: 0;
        height: 0;
        display: none;
      }

      ::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
      }

      div {
        display: flex;
        width: 100%;
        align-items: center;
        overflow-x: auto;

        // 分类标签拖动中：给出「正在抓着」的反馈，并屏蔽文本选中
        &.is-dragging {
          cursor: grabbing;
          user-select: none;

          // 标签自身是 cursor:pointer，拖动时统一成 grabbing
          .item {
            cursor: grabbing;
          }
        }

        .item {
          padding: 0 20px;
          border-radius: 10px;
          background-color: #3b3148;
          margin: 0 10px 0 0;
          height: 46px;
          flex-shrink: 0;
          width: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          color: white;
          white-space: nowrap;
          cursor: pointer;
          transition: color 0.2s ease;

          // 悬浮分类标签时字体变色（浅紫，与站内高亮色一致）
          &:hover {
            color: #c9b8ff;
          }
        }

        .nav-skeletton {
          flex: 0 0 120px;
          height: 46px;
          margin: 0 15px 0 0;
          background-color: #343434;
          border-radius: 10px;
          position: relative;
          overflow: hidden;
        }

        .nav-skeletton::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100px;
          height: 100%;
          background: linear-gradient(
            to right,
            transparent 0%,
            rgba(255, 255, 255, 0.2) 50%,
            transparent 100%
          );
          animation: shine 2s infinite linear;
        }

        @keyframes shine {
          0% {
            left: -100%;
            opacity: 0;
          }

          50% {
            opacity: 1;
          }

          100% {
            left: 100%;
            opacity: 0;
          }
        }

        .act {
          background: var(--tab_select_color, #5f576b);
        }
      }

      .nav-left-btn {
        position: absolute;
        left: 0; /* 修复阿拉伯语RTL下左右箭头重合 */
        width: 60px;
        height: 80px;
        background: linear-gradient(to right, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
        top: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .right-btn {
        background: linear-gradient(to left, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
        left: auto;
        right: -5px;
      }

      .nav-left-btn-isBleow {
        top: 0;
        left: -10px;
      }

      .right-btn-isBleow {
        left: auto;
      }

      .nav-mobile-filter-btn {
        position: absolute;
        z-index: 1;
        top: 16px;
        right: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 48px;
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: rgba(20, 20, 20, 0.5);
        color: #fff;
        font-size: 22px;
      }

      .nav-isBelow {
        width: 100%;
        background-color: #141427;
        padding: env(safe-area-inset-top) 0 0;
        padding: 8px;
      }
    }

    .mobile-filter-overlay {
      position: fixed;
      z-index: 3000;
      inset: 0;
      display: flex;
      justify-content: flex-end;
      background: rgba(0, 0, 0, 0.62);
    }

    .mobile-filter-panel {
      box-sizing: border-box;
      width: 60vw;
      min-width: min(320px, 84vw);
      max-width: 460px;
      height: 100%;
      padding: calc(24px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom));
      overflow-y: auto;
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
      background: #1f1f1f;
      color: #fff;

      @supports not selector(::-webkit-scrollbar) {
        scrollbar-width: thin;
        scrollbar-color: #626262 transparent;
      }

      &::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }

      &::-webkit-scrollbar-track {
        background: transparent;
      }

      &::-webkit-scrollbar-thumb {
        border: 1px solid #1f1f1f;
        border-radius: 999px;
        background: #626262;
      }

      &::-webkit-scrollbar-thumb:hover {
        background: #858585;
      }

      &::-webkit-scrollbar-corner {
        background: transparent;
      }
    }

    .mobile-filter-title {
      margin: 0 0 22px;
      font-size: 22px;
      font-weight: 600;
      line-height: 1.4;
    }

    .mobile-gender-filter {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;

      button {
        flex: 1;
        min-width: 0;
        padding: 10px 8px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: #fff;
        font-size: 16px;

        &.active {
          background: #edc477;
          color: #171717;
        }
      }
    }

    .mobile-category-list {
      display: grid;
      gap: 8px;

      button {
        min-height: 52px;
        padding: 12px 16px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: #2a2a2a;
        color: #f2f2f2;
        font-size: 17px;
        font-weight: 500;
        text-align: left;

        &.active {
          border-color: #edc477;
          color: #edc477;
        }
      }
    }

    .mobile-filter-enter-active,
    .mobile-filter-leave-active {
      transition: opacity 0.2s ease;

      .mobile-filter-panel {
        transition: transform 0.2s ease;
      }
    }

    .mobile-filter-enter-from,
    .mobile-filter-leave-to {
      opacity: 0;

      .mobile-filter-panel {
        transform: translateX(24px);
      }
    }

    .tab {
      margin-top: 80px;
      // 卡片悬浮时由列表裁剪 transform 溢出，避免生成第二个纵向滚动区域。
      overflow-x: clip;
      overflow-y: visible;
      height: calc(100vh - 5px);
      > .list {
        width: 100%;
        display: grid;
        gap: calc(0.5rem + 1vw);
        grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
        // 页面纵向滚动由 document 负责，grid 不应成为第二个纵向滚动容器。
        // 同时裁掉卡片 transform 的横向视觉溢出，避免出现内部滚动条。
        overflow: clip;
        align-items: stretch;
        // flex-wrap: wrap;
        // justify-content: space-around;
        position: relative;

        // 注意：这里的 .item 必须用直接子选择器 `>`。
        // scrollCard 的根元素也是 .item，而 Vue 3 会把父组件的 scoped 属性加到
        // 子组件根元素上，所以 `.list .item` 会同时命中「外层包裹 div」和「内层卡片」。
        // 内层卡片没有 is-hovered 类，会被误当成"其余卡片"一起压暗 ——
        // 表现就是「悬浮的那张反而比不悬浮更暗」。

        // 悬浮某张卡片时，把其余卡片压暗。
        // 用 JS 维护的 has-hover / is-hovered 而不是 :hover：
        // 见 script 里「放大改变命中区域会导致震荡」的说明
        &.has-hover > .item:not(.is-hovered) {
          opacity: 0.85;
        }

        > .item {
          width: 100%;
          height: 320px;
          border-radius: 16px;
          border: 1px solid var(--, #3b3148);
          position: relative;
          overflow: hidden;
          content-visibility: auto; //预加载
          contain-intrinsic-size: 320px;
          transition: transform 0.3s ease, opacity 0.3s ease;

          // 悬浮：整张卡片轻微放大（卡片自身放大，内层图片的放大+旋转见 scrollCard）
          @media (hover: hover) {
            &.is-hovered {
              transform: scale(1.05);
              z-index: 2;
            }
          }
        }
        > .item:nth-child(n+8){
          content-visibility: none;
          contain-intrinsic-size: none;
        }
      }

      :deep(.sentinel) {
        height: 40px;
        background: transparent;

        .sentinel-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 40px;
            height: 40px;
          }
        }
      }

      .list-isbelow {
        padding-bottom: 60px;
        padding-top: 10px;
      }

      // 分类数据加载失败：占满整行，给出重试入口
      .load-error {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        min-height: 220px;
        color: #c7c3ce;
        font-size: 16px;

        p {
          margin: 0;
        }

        .load-error-retry {
          min-width: 120px;
          height: 40px;
          padding: 0 20px;
          border: 1px solid var(--tab_select_color, #5f576b);
          border-radius: 8px;
          background: var(--tab_select_color, #5f576b);
          color: #fff;
          font-size: 15px;
          cursor: pointer;
        }
      }

      .minlist {
        grid-template-columns: 1fr 1fr;
      }

      .loading-active {
        padding-bottom: 40px;
      }
    }
  }
</style>
