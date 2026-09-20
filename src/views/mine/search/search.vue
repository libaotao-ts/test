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
        <div class="search-title">{{ $t('search.hotTitle') }}</div>
        <div class="search-text-container">
          <div class="search-text-item pointer" v-for="i in hotArr" @click="clickSearchText(i)">
            {{ i }}
          </div>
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
import { inject, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import SearchBar from './search-bar.vue'
import SearchRank from './search-rank.vue'
import { safeBackNavigate } from '@/utils/navigation-back'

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

onMounted(async() => {
  await mainStore.$hydrate()
  await initSearchData()
})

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
          dataArr.value = item.character
          initDataArr.value = item.character
        }
      })
    }
  } catch (error) {
    console.error('getSearchData 请求失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新获取热门标签
const getHotTags = async () => {
  const res = await getHotSearchTags({
    userId: user.value?.user_id
  })
  hotArr.value = Array.isArray(res)? res : []
}

// 点击搜索Tags
const clickSearchText = (data) => {
  searchText.value = data
}

// 搜索角色数据
const querySearchData = (data) => {
  console.log('搜索数据:', data)
  hasMore.value = data.has_more
  page.value = data.page
  dataArr.value = data.characters
  keyword.value = data.keyword
  isSearch.value = true
}

// 清空搜索
const clickClear = () => {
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
const Searchback = () => {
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
        z-index: 10;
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
  }
</style>
