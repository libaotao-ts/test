<template>
  <div class="search-container">
    <side-menu class="sidebar-menu"></side-menu>
    <main v-loading="loading">
      <div class="back-btn pointer" @click="router.go(-1)">
        <img src="@/assets/pic/back-arrow.png" alt="" />
      </div>
      <div class="search-header">
        <SearchBar
          @searchEnter="querySearchData"
          :search-text="searchText"
          @clearInput="clickClear"
        ></SearchBar>
      </div>
      <template v-if="!isSearch">
        <div class="search-title" v-if="searchHistory.length">
          Search History
          <div class="delete-btn pointer" v-if="!isDelete" @click="isDelete = true">
            <img src="@/assets/pic/delete.png" alt="" />
          </div>
          <div class="options-box" v-else>
            <div
              class="options-text pointer"
              @click="clearHistory"
              style="color: #b3a6bf; margin-right: 20px"
            >
              Clear
            </div>
            <div class="options-text pointer" @click="isDelete = false">Finish</div>
          </div>
        </div>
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
        <div class="search-title">Hot Search</div>
        <div class="search-text-container">
          <div class="search-text-item pointer" v-for="i in hotArr" @click="clickSearchText(i)">
            {{ i }}
          </div>
        </div>
        <div class="search-title">Recommended Ranking</div>
      </template>
      <SearchRank
        :dataArr="dataArr"
        :hasMore="hasMore"
        :page="page"
        :keyword="keyword"
        @getMore="getMore"
      ></SearchRank>
    </main>
  </div>
</template>

<script setup>
  import { useCharacterInfo } from '@/store/info/index.ts'
  import { useMainStore } from '@/store/main'
  import { getSearchData } from '@/utils/api'
  import { storeToRefs } from 'pinia'
  import { inject, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import SearchBar from './search-bar.vue'
  import SearchRank from './search-rank.vue'

  const router = useRouter()
  const mainStore = useMainStore()
  const store = useCharacterInfo()
  const { searchHistory } = storeToRefs(store)
  const { user } = storeToRefs(mainStore)
  const action = inject('actionDialog')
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

  onMounted(async () => {
    await mainStore.$hydrate()
    await initSearchData()
  })

  // 搜索页数据
  const initSearchData = async () => {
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
  const getMore = async (data) => {
    dataArr.value = dataArr.value.concat(data)
  }

  // 清空搜索记录
  const clearHistory = async () => {
    const result = await action({
      title: 'Confirm to search history',
      message: 'After clearing,it cannot be restored',
      type: 'confuse',
      confirmText: 'Yes'
    })

    if (result) {
      store.clearSearchHistory()
    }
  }
</script>

<style lang="scss" scoped>
  :deep(.el-loading-mask) {
    // 磨砂玻璃样式
    backdrop-filter: blur(6px);
    background-color: rgba(0, 0, 0, 0.7);
  }

  .search-container {
    display: flex;
    height: 100vh;
    background-color: #20182e;
    overflow-y: auto;

    main {
      width: 100%;
      height: 100%;
      padding: 15px;
      position: relative;

      .back-btn {
        width: 20px;
        height: 20px;
        margin-bottom: 80px;
        // position: fixed;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .search-header {
        width: 40%;
        min-width: 400px;
        position: absolute;
        top: 50px;
        left: 50%;
        transform: translate(-50%);
        z-index: 999;
      }

      .search-title {
        color: #fff;
        font-size: 18px;
        margin: 20px 0;
        display: flex;
        align-items: center;
        padding-right: 5%;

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

  @media (min-width: 768px) {
    .sidebar-menu {
      left: 0 !important;
    }
  }

  @media (max-width: 767px) {
    .sidebar-menu {
      position: fixed;
      top: 0;
      left: -200px;
      z-index: 1000;
    }
  }
</style>
