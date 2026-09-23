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
        <!-- 角色名 + 点赞/收藏按钮组：按钮只做布局样式，@click.stop 避免触发整卡跳转 -->
        <div class="title-row">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <CharacterNameActions
            variant="overlay"
            size="sm"
            :liked="getInteraction(item).liked"
            :favorited="getInteraction(item).favorited"
            :like-count="getInteraction(item).likes"
            :favorite-count="getInteraction(item).favorites"
            :disabled-like="isInteractionPending(item.uuid, 'like')"
            :disabled-favorite="isInteractionPending(item.uuid, 'favorite')"
            :like-label="$t('common.like')"
            :favorite-label="$t('common.favorite')"
            @change="(payload) => handleNameActionChange(item, payload)"
          />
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
import { defineEmits, defineProps, onMounted, reactive, ref, watch } from 'vue'
import CharacterNameActions from '@/components/CharacterNameActions.vue'
import { clearInteractionIntent, markInteractionIntent, resolveInteractionState, submitCharacterInteraction } from '@/shared/characterInteraction'

const store = useCharacterInfo()
const mainStore = useMainStore()
const { chatArr } = storeToRefs(store)
const { user, skuList } = storeToRefs(mainStore)
const isBelow = useMediaQuery('(max-width: 767px)')
const targetRef = ref(null)
const isLoading = ref(false)
const more = ref(false)
const morePage = ref(1)

// 每个角色一份点赞/收藏的本地状态（列表接口暂不返回，接口补上后会自动带上初始值）
const interactionMap = reactive({})
// 在途锁按「角色 + 类型」区分：点赞和收藏互不阻塞
const pendingInteractions = reactive({})
const isInteractionPending = (uuid, type) => Boolean(uuid && pendingInteractions[`${uuid}:${type}`])

const getInteraction = (item) => {
  const key = item?.uuid
  if (!key) return { liked: false, favorited: false, likes: 0, favorites: 0 }
  // 渲染阶段只读取，不写入 map，避免渲染过程中改状态
  return interactionMap[key] || {
    liked: Boolean(item.is_like),
    favorited: Boolean(item.is_favorite),
    likes: item.stats?.likes ?? 0,
    favorites: item.stats?.favorites ?? 0
  }
}

// 列表接口暂时不返回点赞/收藏状态：列表更新时用本地意图补上最近一次点击的结果。
// 服务端追上后 resolveInteractionState 会返回服务端值，并清掉本地缓存。
watch(
  () => props.dataArr,
  (list) => {
    (Array.isArray(list) ? list : []).forEach((item) => {
      const key = item?.uuid
      if (!key || interactionMap[key]) return
      const resolved = resolveInteractionState({
        characterId: key,
        liked: item.is_like,
        favorited: item.is_favorite,
        likes: item.stats?.likes ?? 0,
        favorites: item.stats?.favorites ?? 0
      })
      // 只有本地意图确实改变了展示值时才落 map，避免无谓写入
      if (resolved.liked !== Boolean(item.is_like) || resolved.favorited !== Boolean(item.is_favorite)) {
        interactionMap[key] = { ...resolved }
      }
    })
  },
  { immediate: true }
)

// 点赞/收藏：先本地乐观更新，再提交接口；失败回滚该角色的状态
const handleNameActionChange = async(item, { type, active, count }) => {
  const key = item?.uuid
  if (!key || isInteractionPending(key, type)) return

  // 交互时才把该角色的状态落到 map，后续渲染直接复用
  if (!interactionMap[key]) {
    interactionMap[key] = {
      liked: Boolean(item.is_like),
      favorited: Boolean(item.is_favorite),
      likes: item.stats?.likes ?? 0,
      favorites: item.stats?.favorites ?? 0
    }
  }
  const state = interactionMap[key]
  const isLike = type === 'like'
  const previous = isLike
    ? { liked: state.liked, likes: state.likes }
    : { favorited: state.favorited, favorites: state.favorites }

  if (isLike) {
    state.liked = active
    state.likes = count
  } else {
    state.favorited = active
    state.favorites = count
  }

  // 先落地到本地：后端落库慢，退出再进来时靠本地意图兜住
  markInteractionIntent(key, type, active)

  const pendingKey = `${key}:${type}`
  pendingInteractions[pendingKey] = true
  const { ok } = await submitCharacterInteraction({ type, active, characterId: key })
  delete pendingInteractions[pendingKey]

  // 只回滚失败的那一项
  if (!ok) {
    clearInteractionIntent(key, type)
    Object.assign(state, previous)
  }
}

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
  morePage.value = props.page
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
  (newVal) => {
    if (newVal.length) {
      more.value = props.hasMore
    }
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
  if (more.value) {
    if (isLoading.value) return
    isLoading.value = true
    searchCharacterFn(morePage.value + 1)
  }
}

// 搜索角色
const searchCharacterFn = async(page = 1) => {
  try {
    const res = await searchCharacter({
      userId: user.value?.user_id,
      keyword: props.keyword,
      page: page
    })
    if (Array.isArray(res.characters) && res.characters.length > 0) {
      emit('getMore', res.characters)
      more.value = res.has_more
      morePage.value = res.page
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
