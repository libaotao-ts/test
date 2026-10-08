<template>
  <div
    class="search-rank"
    :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '',isSearch ? 'search-active' : '']"
    v-if="dataArr.length"
  >
    <div
      @click="enterCharacterChatPage(item, chatArr)"
      class="item pointer"
      v-for="item in dataArr"
      :key="item.uuid"
    >
      <img class="pic" v-lazyload="item.cover" alt="" />
      <div class="mask"></div>
      <div class="lock-box" v-if="isPaid(item)">
        <img src="@/assets/pic/lock-icon.png" alt="" />
      </div>
      <div class="item-info">
        <div class="title-row">
          <div class="title" :title="item.name">{{ item.name }}</div>
        </div>
        <div class="tags">
          <template v-for="(i, index) in item.personality">
            <div v-if="index < 2" :key="index">
              <span>{{ i }}</span>
            </div>
          </template>
        </div>
        <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
      </div>
    </div>
    <div class="loading-img" v-if="more"><img src="@/assets/pic/loading.svg" alt="" /></div>
    <div class="no-more-tip" v-else-if="isSearch">{{ $t('search.noMore') }}</div>
    <div ref="targetRef" class="bottom-loading"></div>
  </div>
  <div class="default-container" v-else>
    <div class="default-img"><img src="@/assets/pic/creat-default.png" alt="" /></div>
    <div class="default-text">{{ $t('search.noResult') }}</div>
  </div>
  <UnlockPhoto @changeUnlockFlag="changeUnlockFlag"></UnlockPhoto>
</template>

<script setup>
import { createNewChatData, enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { queryCharacter, searchCharacter } from '@/utils/api'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { defineEmits, defineProps, onMounted, ref, watch } from 'vue'

const store = useCharacterInfo()
const mainStore = useMainStore()
const { chatArr } = storeToRefs(store)
const { user, skuList } = storeToRefs(mainStore)
const isBelow = useMediaQuery('(max-width: 767px)')
const targetRef = ref(null)
const isLoading = ref(false)
const more = ref(false)
const morePage = ref(1)
let requestSeq = 0 // 每次发起「加载更多」请求自增，用于识别过期响应
let appendedKeyword = null // 记录最近一次「加载更多追加」请求对应的关键词

const emit = defineEmits(['getMore'])
const props = defineProps({
  dataArr: {
    type: Array,
    default: () => []
  },
  hasMore: {
    type: Boolean,
    default: false
  },
  page: {
    type: Number,
    default: 1
  },
  keyword: {
    type: String,
    default: ''
  },
  isSearch: {
    type: Boolean,
    default: false
  }
})

onMounted(() => {
  more.value = props.hasMore
  const initPage = Number(props.page)
  morePage.value = Number.isFinite(initPage) && initPage > 0 ? initPage : 1
  useIntersectionObserver(
    targetRef,
    ([{ isIntersecting }]) => {
      if (isIntersecting) {
        loadMoreData()
      }
    },
    { threshold: 0.2 }
  )
})

watch(
  () => props.dataArr,
  () => {
    // 只有「发起追加请求时的关键词」与「当前关键词」一致，才认定这次 dataArr 变化来自加载更多
    const isLoadMoreAppend = appendedKeyword !== null && appendedKeyword === props.keyword
    appendedKeyword = null
    // 加载更多造成的数据追加，保留当前翻页状态
    if (isLoadMoreAppend) return
    // 新的搜索（含空结果），页码从第一页重新开始，避免残留上一轮的翻页状态
    morePage.value = 1
    more.value = props.hasMore
  }
)

const changeUnlockFlag = async(data) => {
  if (data && data.paid) {
    const loading = ElLoading.service({
      lock: false,
      text: 'Loading',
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
      createNewChatData(res[0], loading)
    }
  }
}

// 加载更多数据的函数
const loadMoreData = async() => {
  // has_more 为 false 说明已经到底，不再请求
  if (!more.value) return
  if (isLoading.value) return
  const currentPage = Number(morePage.value)
  if (!Number.isFinite(currentPage) || currentPage < 1) {
    more.value = false
    return
  }
  isLoading.value = true
  searchCharacterFn(currentPage + 1)
}

// 搜索角色
const searchCharacterFn = async(page = 1) => {
  const pageNum = Number(page)
  if (!Number.isFinite(pageNum) || pageNum < 1) {
    isLoading.value = false
    more.value = false
    return
  }

  const seq = ++requestSeq
  const requestKeyword = props.keyword

  try {
    const res = await searchCharacter({
      userId: user.value?.user_id,
      keyword: requestKeyword,
      page: pageNum
    })
    // 响应返回时若已发起更新的请求，或关键词已切换（用户发起了新搜索），
    // 则该响应已过期，丢弃以免把旧关键词的数据拼接进新搜索结果
    if (seq !== requestSeq || requestKeyword !== props.keyword) {
      isLoading.value = false
      return
    }
    if (Array.isArray(res.characters) && res.characters.length > 0) {
      appendedKeyword = requestKeyword
      emit('getMore', res.characters)
    }
    // has_more 为 true 时页码加一，下次滚动继续请求；为 false 时说明已经到底，停止请求
    more.value = Boolean(res.has_more)
    if (more.value) {
      morePage.value = pageNum
    }
    isLoading.value = false
  } catch (error) {
    console.error('searchCharacter 请求失败:', error)
    isLoading.value = false
  }
}

// 角色付费
const isPaid = (item) => {
  if (skuList.value.length === 0) {
    return false
  } else {
    const res = skuList.value.find((skuItem) => skuItem.sku === item.uuid)
    return !res?.paid
  }
}
</script>

<style lang="scss" scoped>
  .search-rank {
    width: 100%;
    display: grid;
    margin-left: 50px;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 16rem));
    justify-content: start;
    gap: 15px;
    overflow: auto;
    position: relative;
    padding-bottom: 65px;


    .item {
      width: 100%;
      height: 280px;
      border-radius: 16px;
      border: 1px solid var(--, #3b3148);
      position: relative;
      overflow: hidden;

      .pic {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
      }

      .mask {
        width: 100%;
        height: 60%;
        border-radius: 16px;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
        position: absolute;
        z-index: 9;
        bottom: 0;
        left: 0;
      }

      .lock-box {
        position: absolute;
        width: 40px;
        height: 30px;
        background-color: #ff4bf8;
        top: 0;
        left: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 16px 0 16px 0;

        img {
          max-width: 50%;
          max-height: 50%;
        }
      }

      .item-info {
        width: 100%;
        height: 165px;
        padding: 16px 0;
        position: absolute;
        z-index: 9;
        bottom: 0;
        left: 0;

        .title {
          color: white;
          font-size: 18px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex: 1 1 auto;
          min-width: 0;
        }

        .title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 0 12px;
        }

        .tags {
          height: 24px;
          display: flex;
          flex-wrap: wrap;
          margin: 10px 0;
          overflow: hidden;
          padding: 0 12px;

          > div {
            background-color: rgba(0, 0, 0, 0.18);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            padding: 4px;
            border-radius: 4px;
            margin-right: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 24px;
            overflow: hidden;
            font-size: 14px;
            color: #c5c5c5;
          }
        }

        .desc {
          width: 100%;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.75);
          line-height: 1.5;
          -webkit-line-clamp: 3;
          // backdrop-filter: blur(8px);
          // background-color: rgba(0, 0, 0, 0.4);
          // -webkit-backdrop-filter: blur(8px);
          padding: 5px;
          padding: 0 12px;
        }
      }
    }

    .loading-img {
      position: absolute;
      bottom: 0;
      width: 40px;
      height: 60px;
      left: 50%;
      transform: translate(-50%, 0);
      display: flex;
      align-items: flex-end;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    .no-more-tip {
      position: absolute;
      bottom: 0;
      width: 100%;
      height: 60px;
      left: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #b3a6bf;
      font-size: 14px;
      pointer-events: none;
    }

    .bottom-loading {
      position: absolute;
      bottom: 0;
      width: 100%;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  @media (max-width: 767px) {
    .search-rank {
      margin-left: 0;
      grid-template-columns: repeat(auto-fill, minmax(40vw, 1fr));
      justify-content: center;
    }
  }

  .default-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 5%;

    .default-img {
      width: 200px;
      height: 100px;
      margin: 100px auto 40px auto;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    .default-text {
      text-align: center;
      color: #b3a6bf;
      font-size: 18px;

      span {
        color: #826efe;
      }
    }
  }

  .minlist {
    grid-template-columns: 1fr 1fr;
  }

  .loading-active {
    padding-bottom: 40px;
  }
  .search-active{
    margin-top: 100px;
  }
</style>
