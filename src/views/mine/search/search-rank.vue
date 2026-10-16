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
      <!-- 右上角点赞 / 收藏：复用角色主页那套按钮 -->
      <CharacterCardActions :item="item" />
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
import CharacterCardActions from '@/components/CharacterCardActions.vue'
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
// 最近一次由本组件发起、等待被 dataArr 变化消费的「追加」标记：{ keyword, size }。
// 必须是一次性的：登记 → 父组件 getMore 同步 concat → 紧随其后的那次 dataArr 变化消费掉它。
// 如果用「关键词」这种常驻状态来判断，同关键词的重复搜索会被误判成加载更多追加。
let pendingAppend = null
// 上一次 dataArr 的条数：用来确认这次变化正好是「在旧列表尾部追加了 size 条」
let lastListLength = 0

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

// 初始列表长度：父组件持有 dataArr，加载更多就是在它的尾部 concat
lastListLength = Array.isArray(props.dataArr) ? props.dataArr.length : 0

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
  (list) => {
    const pending = pendingAppend
    // 一次性标记：不管这次是不是本次追加，都先作废，避免同关键词的新搜索被误判成追加
    pendingAppend = null

    const length = Array.isArray(list) ? list.length : 0
    const isLoadMoreAppend = Boolean(pending) &&
      pending.keyword === props.keyword &&
      length === lastListLength + pending.size
    lastListLength = length

    // 加载更多造成的数据追加，保留当前翻页状态
    if (isLoadMoreAppend) return
    // 新的搜索（含空结果、同关键词重复搜索），页码从第一页重新开始，避免残留上一轮的翻页状态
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
  // 记下发起请求时的列表引用：请求期间列表被整体替换（用户发起了新搜索 / 清空搜索），
  // 这条响应就属于旧列表，不能再往新列表里追加
  const listAtRequest = props.dataArr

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
    // 同关键词的重复搜索不会被上面的关键词判断拦住（requestKeyword === props.keyword），
    // 所以这里再比一次列表引用：列表已被替换说明这是上一轮的响应，直接丢弃。
    // 否则会把上一页的旧数据追加进新搜索结果，还会让 watch 把这次新搜索误判成「加载更多追加」。
    if (props.dataArr !== listAtRequest) {
      isLoading.value = false
      return
    }
    if (Array.isArray(res.characters) && res.characters.length > 0) {
      // 先登记本次追加（一次性），再 emit：父组件在 getMore 里同步 concat，
      // 紧随其后的那次 dataArr 变化才会被认成追加，消费后立即作废。
      pendingAppend = { keyword: requestKeyword, size: res.characters.length }
      emit('getMore', res.characters)
      // has_more 为 true 时页码加一，下次滚动继续请求；为 false 时说明已经到底，停止请求
      more.value = Boolean(res.has_more)
      if (more.value) {
        morePage.value = pageNum
      }
    } else {
      // 空结果：没有可追加的数据，必须显式停止翻页。
      // 否则 has_more 仍为 true 时，哨位停在视口里会一直触发 loadMore，
      // 反复请求下一页造成死循环。
      more.value = false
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
