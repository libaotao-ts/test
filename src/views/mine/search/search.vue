<template>
  <div class="search-container">
    <side-menu class="sidebar-menu"></side-menu>
    <main v-loading="loading">
      <!-- header -->
      <div class="header">
        <!-- 返回按钮 -->
        <img class="back-btn" src="@/assets/pic/back-arrow.png" alt="" @click="Searchback()" />
      </div>

      <!-- 搜索框 -->
      <div class="search-header">
          <SearchBar
            @searchEnter="querySearchData"
            :search-text="searchText"
            @clearInput="clickClear"
          ></SearchBar>
      </div>

      <!-- 其他内容 -->
      <div v-if="!isSearch" style="width: 90%;margin-left: auto;margin-right: auto;margin-top: 100px;">
        <!-- 搜索历史 -->
        <div class="search-title" v-if="searchHistory.length">
          {{ $t('search.historyTitle') }}
          <div class="delete-btn pointer" v-if="!isDelete" @click="isDelete = true">
            <img src="@/assets/pic/delete.png" alt="" />
          </div>
          <div class="options-box" v-else>
            <div
              class="options-text pointer"
              @click="clearHistory"
              style="color: #b3a6bf; margin-right: 20px"
            >
              {{ $t('common.clear') }}
            </div>
            <div class="options-text pointer" @click="isDelete = false">{{ $t('common.finish') }}</div>
          </div>

        </div>
        <!-- 搜索历史具体内容 -->
        <div class="search-text-container">
          <div
            class="search-text-item pointer"
            v-for="i in searchHistory"
            @click="clickSearchText(i)"
          >
            {{ i }}
            <img
              src="@/assets/pic/close.png"
              alt=""
              v-if="isDelete"
              @click.stop="store.removeSearchHistory(i)"
            />
          </div>
        </div>

        <!-- 热门搜索 -->
        <div class="search-title">
          {{ $t('search.hotTitle') }}
          <div
            class="refresh-btn pointer"
            :class="{ 'is-loading': hotRefreshing }"
            :aria-label="$t('aiCreation.reloadMedia')"
            :title="$t('aiCreation.reloadMedia')"
            @click="refreshHotSearch"
          >
            <svg viewBox="0 0 1080 1024" aria-hidden="true" focusable="false">
              <path d="M750.933333 113.777778C659.911111 62.577778 551.822222 39.822222 455.111111 56.888889c-22.755556 5.688889-39.822222 22.755556-28.444444 45.511111 5.688889 17.066667 22.755556 28.444444 39.822222 28.444444 85.333333-11.377778 170.666667 5.688889 250.311111 51.2 182.044444 102.4 250.311111 329.955556 164.977778 512-5.688889 17.066667-17.066667 28.444444-17.066667 28.444445l-79.644444-45.511111-17.066667 256c5.688889 5.688889 244.622222-119.466667 244.622222-119.466667l-79.644444-45.511111 17.066666-34.133333c96.711111-227.555556 11.377778-494.933333-199.111111-620.088889zM312.888889 870.4C119.466667 762.311111 56.888889 517.688889 164.977778 324.266667l85.333333 45.511111 17.066667-250.311111L22.755556 238.933333l79.644444 45.511111c-130.844444 233.244444-39.822222 523.377778 170.666667 648.533334 96.711111 56.888889 204.8 73.955556 307.2 56.888889 22.755556-5.688889 34.133333-22.755556 28.444444-45.511111-5.688889-17.066667-22.755556-28.444444-39.822222-28.444445-85.333333 17.066667-176.355556 0-256-45.511111z" fill="#999999"></path>
            </svg>
          </div>
        </div>
        <div class="search-text-container">
          <div class="search-text-item pointer" v-for="i in hotArr" @click="clickSearchText(i)">
            {{ i }}
          </div>
        </div>

        <!-- 去创作中心创建角色 -->
        <div class="create-role-entry pointer" @click="goCreateCenter">
          <svg class="create-role-icon" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="createRoleIconGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFEDBE" />
                <stop offset="100%" stop-color="#E0B166" />
              </linearGradient>
            </defs>
            <rect x="2" y="6" width="34" height="34" rx="11" fill="url(#createRoleIconGold)" />
            <path d="M19 15v16M11 23h16" stroke="#1E1912" stroke-width="4.4" stroke-linecap="round" />
            <path
              d="M38 5.6c.7 2.4 1.9 3.6 4.3 4.3-2.4.7-3.6 1.9-4.3 4.3-.7-2.4-1.9-3.6-4.3-4.3 2.4-.7 3.6-1.9 4.3-4.3Z"
              fill="#FFEDBE"
            />
          </svg>
          <span class="create-role-text">{{ $t('search.createRoleCta') }}</span>
          <svg class="create-role-arrow" viewBox="0 0 30 24" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="createRoleArrowGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFEDBE" />
                <stop offset="100%" stop-color="#DDAE5E" />
              </linearGradient>
            </defs>
            <path
              d="M3.5 3.5 12 12l-8.5 8.5"
              fill="none"
              stroke="url(#createRoleArrowGold)"
              stroke-width="3.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M15.5 3.5 24 12l-8.5 8.5"
              fill="none"
              stroke="url(#createRoleArrowGold)"
              stroke-width="3.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <!-- 推荐角色 -->
        <div class="search-title">{{ $t('search.recommendedTitle') }}</div>
      </div>

      <SearchRank
        :dataArr="dataArr"
        :hasMore="hasMore"
        :page="page"
        :isSearch="isSearch"
        :keyword="keyword"
        @getMore="getMore"
        ></SearchRank>

        <div class="back-top-btn pointer" v-if="Srolling" @click="scrollToTop">
          <el-icon size="24">
            <Top />
          </el-icon>
        </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'search'
}
</script>
<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { getHotSearchTags, getSearchData } from '@/utils/api'
import { storeToRefs } from 'pinia'
import { inject, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import SearchBar from './search-bar.vue'
import SearchRank from './search-rank.vue'
import { safeBackNavigate } from '@/utils/navigation-back'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'

const router = useRouter()
const route = useRoute()
const mainStore = useMainStore()
const store = useCharacterInfo()
const { searchHistory } = storeToRefs(store)
const { user } = storeToRefs(mainStore)
const action = inject('actionDialog')
const { t } = useI18n()
const hotArr = ref([]) // 热门搜索
const dataArr = ref([]) // 搜索数据
const searchText = ref('') // 搜索文本
const hasMore = ref(false) // 是否有更多数据
const page = ref(1) // 页码
const isSearch = ref(false) // 是否已经搜索
const initDataArr = ref([]) // 初始化数据
const keyword = ref('') // 搜索关键词
const isDelete = ref(false) // 是否删除搜索记录
const loading = ref(false) // 进入搜索加载
const hotRefreshing = ref(false) // 热门搜索刷新中

// 上次手动刷新出来的热门词缓存在本地：刷新过之后再进搜索页，看到的应该还是那份数据
const HOT_SEARCH_STORAGE_KEY = 'hotSearchWords'

// 返回 null 表示「没缓存过」，空数组表示「缓存过、但刷新出来就是空」
const readCachedHotWords = () => {
  try {
    const raw = localStorage.getItem(HOT_SEARCH_STORAGE_KEY)
    if (raw === null) return null
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string' && item) : null
  } catch (error) {
    console.warn('读取热门搜索缓存失败:', error)
    return null
  }
}

const writeCachedHotWords = (list) => {
  try {
    localStorage.setItem(HOT_SEARCH_STORAGE_KEY, JSON.stringify(list))
  } catch (error) {
    console.warn('保存热门搜索缓存失败:', error)
  }
}

// 有缓存就以缓存为准（含刷新出来是空的情况），没有就保持接口返回的默认热门词
const applyCachedHotWords = () => {
  const cached = readCachedHotWords()
  if (Array.isArray(cached)) {
    hotArr.value = cached
  }
}

// 搜索结果和滚动位置保存在 sessionStorage：
// /search 是 keep-alive 页面，但缓存区有上限（App.vue 里 :max="5"），
// 从搜索结果点进聊天再返回时，这个页面可能已经被淘汰并重新创建 ——
// 只靠组件内存无法恢复「上次搜的关键词 + 结果 + 滑到的位置」。
const SEARCH_STATE_KEY = 'searchPageState'
const SEARCH_SCROLL_KEY = 'searchPageScroll'

const resetSearchScroll = () => {
  try {
    sessionStorage.removeItem(SEARCH_SCROLL_KEY)
  } catch {
    // 隐私模式等无法写入时，仍然重置当前页面位置
  }
  window.scrollTo({ top: 0, behavior: 'auto' })
}

const saveSearchState = () => {
  try {
    if (!isSearch.value) {
      sessionStorage.removeItem(SEARCH_STATE_KEY)
      return
    }
    sessionStorage.setItem(SEARCH_STATE_KEY, JSON.stringify({
      searchText: searchText.value,
      keyword: keyword.value,
      dataArr: dataArr.value,
      hasMore: hasMore.value,
      page: page.value,
      isSearch: true,
      scrollTop: window.scrollY || document.documentElement.scrollTop || 0
    }))
  } catch {
    // 隐私模式等无法写入时，仅保留页面内状态
  }
}

// 状态一变化就落盘，不依赖离开页面的时机：
// 即使搜索页被 keep-alive 淘汰、重新创建时也能恢复「图2」的结果。
watch([isSearch, keyword, dataArr, hasMore, page], saveSearchState)

const restoredScrollTop = ref(-1)

const restoreSearchState = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SEARCH_STATE_KEY) || 'null')
    if (!saved?.isSearch || !Array.isArray(saved.dataArr) || !saved.dataArr.length) return false
    searchText.value = saved.searchText || ''
    keyword.value = saved.keyword || ''
    dataArr.value = saved.dataArr
    hasMore.value = Boolean(saved.hasMore)
    page.value = Number(saved.page) || 1
    isSearch.value = true
    const savedScrollTop = Number(saved.scrollTop)
    restoredScrollTop.value = Number.isFinite(savedScrollTop) && savedScrollTop >= 0
      ? savedScrollTop
      : Number(sessionStorage.getItem(SEARCH_SCROLL_KEY)) || 0
    return true
  } catch {
    return false
  }
}

const restoreScrollPosition = () => {
  if (restoredScrollTop.value < 0) return
  const top = restoredScrollTop.value
  restoredScrollTop.value = -1
  nextTick(() => {
    requestAnimationFrame(() => {
      // 结果里的图片是懒加载的，首帧高度可能还不够滚到目标位置，
      // 这里补两次延迟重试，等卡片撑开后再落位。
      window.scrollTo({ top, behavior: 'auto' })
      setTimeout(() => window.scrollTo({ top, behavior: 'auto' }), 150)
      setTimeout(() => window.scrollTo({ top, behavior: 'auto' }), 400)
    })
  })
}

onMounted(async() => {
  await mainStore.$hydrate()
  const restored = restoreSearchState()
  await initSearchData()
  if (restored) restoreScrollPosition()
})

onActivated(() => {
  // keep-alive 命中时组件不会重建，滚动位置由路由 scrollBehavior 恢复；
  // 这里只处理「被淘汰后重建」的那条路径。
  restoreScrollPosition()
})

onDeactivated(saveSearchState)
onBeforeUnmount(saveSearchState)
// 离开路由时滚动还没被路由复位，这里先记下位置最准确。
onBeforeRouteLeave(saveSearchState)

// 搜索页数据
const initSearchData = async() => {
  try {
    loading.value = true
    const res = await getSearchData({
      userId: user.value?.user_id
    })

    if (Array.isArray(res) && res.length > 0) {
      res.forEach((item) => {
        if (item.type === 'words') {
          hotArr.value = item.data[0].words
        }

        if (item.type === 'character') {
          initDataArr.value = item.character
          // 已恢复上次的搜索结果时，不要用默认推荐列表把它覆盖掉
          if (!isSearch.value) dataArr.value = item.character
        }
      })
    }
  } catch (error) {
    console.error('getSearchData 请求失败:', error)
  } finally {
    // 放在 finally：接口成功或失败都用缓存兜住，保证刷新过的那份热门词优先展示
    applyCachedHotWords()
    loading.value = false
  }
}

// 点击搜索Tags
const clickSearchText = (data) => {
  searchText.value = data
}

const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()


// 进入创作中心创建角色（带上来源，返回时回到搜索页）
const goCreateCenter = () => {
  router.push({ path: `/${lang}/create-center`, query: { returnTo: route.fullPath } })
}

// 刷新热门搜索词：走热门词专用接口 GET /v3/ai/hotsearch，
// 它的返回体直接就是字符串数组（["日常", "前輩", ...]），没有 getSearchData 那层
// type === 'words' / data[0].words 的包装，所以不能再按老结构取。
// 只更新热门词，不动已经搜出来的结果列表（dataArr / isSearch / page / keyword 都不碰）
const refreshHotSearch = async() => {
  if (hotRefreshing.value) return
  hotRefreshing.value = true
  try {
    const res = await getHotSearchTags({
      userId: user.value?.user_id
    })
    if (Array.isArray(res)) {
      // 只收字符串，接口结构再变时不会把非预期内容铺到标签上
      hotArr.value = res.filter((item) => typeof item === 'string' && item)
      // 存下来：下次再进搜索页直接用它，不会被接口返回的默认热门词顶掉
      writeCachedHotWords(hotArr.value)
    }
  } catch (error) {
    console.error('刷新热门搜索失败:', error)
  } finally {
    hotRefreshing.value = false
  }
}

// 搜索角色数据
const querySearchData = (data) => {
  console.log('搜索数据:', data)
  resetSearchScroll()
  hasMore.value = data.has_more
  page.value = data.page
  dataArr.value = data.characters
  keyword.value = data.keyword
  isSearch.value = true
}

// 清空搜索
const clickClear = () => {
  resetSearchScroll()
  searchText.value = ''
  dataArr.value = initDataArr.value
  isSearch.value = false
  hasMore.value = false
  page.value = 1
}

// 加载更多数据
const getMore = async(data) => {
  dataArr.value = dataArr.value.concat(data)
}

// 清空搜索记录
const clearHistory = async() => {
  const result = await action({
    title: t('search.clearHistoryConfirmTitle'),
    message: t('search.clearHistoryConfirmMessage'),
    type: 'confuse',
    confirmText: t('common.yes')
  })

  if (result) {
    store.clearSearchHistory()
  }
}
// 返回上一页（语言感知，同语言回退）
// 搜索结果页的「上一页」是搜索首页（图1），再上一级才离开搜索路由；
// 这样返回顺序才是 图3(聊天) → 图2(结果) → 图1(搜索首页) → 上一页。
const Searchback = () => {
  if (isSearch.value) {
    clickClear()
    scrollToTop()
    return
  }
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home'
  })
}

const Srolling = ref(false)
const handleScroll = () => {
  const { scrollTop } = document.documentElement
  Srolling.value = scrollTop > 700
  // 只记一个数字，开销很小；这样即使离开前没走到路由钩子也能恢复位置。
  if (isSearch.value) {
    try {
      sessionStorage.setItem(SEARCH_SCROLL_KEY, String(scrollTop))
    } catch {
      // ignore
    }
  }
}
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style lang="scss" scoped>
  :deep(.el-loading-mask) {
    // 磨砂玻璃样式
    backdrop-filter: blur(6px);
    background-color: rgba(0, 0, 0, 0.7);
  }

  .search-container {
    width: 100%;
    height: auto;
    background-color: #20182e;
    overflow-x: hidden;


    main {
      min-height: 100vh;
      margin-left: 200px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 200px;
      }
      padding: 15px;
      position: relative;

      .header{
        height: 30px;
        margin-bottom: 10px;
        background-color: transparent;
        .back-btn{
          width: 20px;
          height: 20px;
        }
      }

      .search-header{
        width: 60%;
        min-width: 300px;
        position: absolute;
        left: 15vw;
        top: 50px;
        // 必须高于搜索结果卡片右上角的点赞/收藏按钮（z-index: 10），
        // 否则下拉建议会被卡片按钮盖住
        z-index: 20;
      }

      .search-title {
        color: #fff;
        font-size: 18px;
        margin: 20px 0;
        display: flex;
        align-items: center;
        justify-content: left;
        .delete-btn {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;

          img {
            max-width: 100%;
            max-height: 100%;
          }
        }

        /* 热门搜索右侧的刷新按钮：和上面的 delete-btn 同一套排布（margin-left:auto 贴右） */
        .refresh-btn {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;

          svg {
            width: 20px;
            height: 20px;
            display: block;
          }

          &.is-loading {
            opacity: 0.5;
          }
        }

        .options-box {
          display: flex;
          align-items: center;
          margin-left: auto;

          .options-text {
            color: #fff;
            font-size: 16px;
          }
        }
      }

      .search-text-container {
        display: flex;
        justify-content: left;
        align-items: center;
        flex-wrap: wrap;
        padding-left: 2%;
        width: 100%;
        .search-text-item {
          display: inline-block;
          padding: 5px 15px;
          border-radius: 18px;
          background-color: #463e52;
          margin-right: 15px;
          margin-bottom: 15px;
          display: flex;
          align-items: center;

          img {
            max-width: 16px;
            max-height: 16px;
            margin-left: 5px;
          }
        }

        .search-text-item:hover {
          background-color: #5e5469;
        }
      }

      /* 热门搜索下方的「立即创建你的角色」入口：跳转创作中心 */
      .create-role-entry {
        width: 100%;
        min-height: 64px;
        margin-top: 5px;
        padding: 10px 24px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        background:
          radial-gradient(120% 200% at 6% 50%, rgba(255, 226, 160, 0.14) 0%, rgba(255, 226, 160, 0) 62%),
          linear-gradient(90deg, #3a215d 0%, #5b3486 50%, #2c194a 100%);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;

        .create-role-icon {
          width: 34px;
          height: 34px;
          flex: none;
          display: block;
        }

        .create-role-text {
          font-size: 24px;
          font-weight: 800;
          line-height: 1.2;
          white-space: nowrap;
          /* background-clip: text 不支持时的兜底金色 */
          color: #ecc682;
          background: linear-gradient(180deg, #fff1c8 0%, #e8c47e 52%, #d0a04f 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .create-role-arrow {
          width: 26px;
          height: 21px;
          flex: none;
          display: block;
        }

        &:hover {
          border-color: rgba(255, 233, 176, 0.45);
          box-shadow: 0 0 12px rgba(255, 220, 150, 0.12);
        }

        &:dir(rtl) {
          background:
            radial-gradient(120% 200% at 94% 50%, rgba(255, 226, 160, 0.14) 0%, rgba(255, 226, 160, 0) 62%),
            linear-gradient(270deg, #3a215d 0%, #5b3486 50%, #2c194a 100%);

          .create-role-arrow {
            transform: scaleX(-1);
          }
        }
      }
    }
  }

  .back-top-btn{
    position: fixed;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: rgba(52, 52, 52, 1);
    bottom: 180px;
    right: 5%;
    z-index: 99;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  @media (max-width: 767px) {
    .search-container main {
      margin-left: 0;
      &:dir(rtl) {
        margin-right: 0;
      }
    }

    .search-container main .create-role-entry {
      min-height: 50px;
      padding: 8px 14px;
      gap: 8px;
      border-radius: 14px;

      .create-role-icon {
        width: 26px;
        height: 26px;
      }

      .create-role-text {
        font-size: 15px;
        white-space: normal;
      }

      .create-role-arrow {
        width: 18px;
        height: 15px;
      }
    }
  }
</style>
