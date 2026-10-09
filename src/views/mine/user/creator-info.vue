<template>
  <div class="creator-page">
    <div class="creator-shell">
      <!-- 顶部操作栏：返回 -->
      <header class="creator-header">
        <button
          type="button"
          class="header-icon header-icon-back pointer"
          :aria-label="t('creatorPage.back')"
          @click="goBack"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 4.8 7.8 12 15 19.2" />
          </svg>
        </button>
      </header>

      <!-- 创作者资料 -->
      <section class="creator-profile">
        <div class="creator-avatar">
          <img v-if="creator.avatar" :src="creator.avatar" alt="" />
          <span v-else class="creator-avatar-fallback" aria-hidden="true">{{ creatorInitial }}</span>
        </div>
        <h1 class="creator-name" :title="creator.name">{{ creator.name }}</h1>
      </section>

      <!-- 关注数据 + 关注按钮 -->
      <section class="creator-summary">
        <div class="summary-stats">
          <!-- 只有自己的主页才可点击，点开已关注列表；别人的主页点击不弹框、也不发请求 -->
          <div
            class="stat"
            :class="{ 'stat-clickable pointer': isSelfProfile }"
            :role="isSelfProfile ? 'button' : null"
            :tabindex="isSelfProfile ? 0 : null"
            @click="openFollowDialogFromStat('following')"
            @keydown.enter.prevent="openFollowDialogFromStat('following')"
            @keydown.space.prevent="openFollowDialogFromStat('following')"
          >
            <span class="stat-value">{{ formatCount(stats.following) }}</span>
            <span class="stat-label">{{ t('creatorPage.followed') }}</span>
          </div>
          <!-- 只有自己的主页才可点击，点开粉丝列表；别人的主页点击不弹框、也不发请求 -->
          <div
            class="stat"
            :class="{ 'stat-clickable pointer': isSelfProfile }"
            :role="isSelfProfile ? 'button' : null"
            :tabindex="isSelfProfile ? 0 : null"
            @click="openFollowDialogFromStat('followers')"
            @keydown.enter.prevent="openFollowDialogFromStat('followers')"
            @keydown.space.prevent="openFollowDialogFromStat('followers')"
          >
            <span class="stat-value">{{ formatCount(stats.fans) }}</span>
            <span class="stat-label">{{ t('creatorPage.fans') }}</span>
          </div>
        </div>
        <button
          v-if="!isOfficial && !isSelfProfile"
          type="button"
          class="follow-btn"
          :class="{ 'is-following': isFollowing }"
          :disabled="followPending"
          @click="toggleFollow"
        >
          {{ isFollowing ? t('creatorPage.followed') : t('creatorPage.follow') }}
        </button>
      </section>

      <!-- 内容分页：角色 / 相册（仅本人）/ 收藏 / 已喜歡 -->
      <nav class="creator-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @click="switchTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </nav>

      <!-- 角色卡片列表 -->
      <section class="creator-grid" v-if="showSkeleton || characters.length">
        <template v-if="showSkeleton">
          <div class="char-card is-skeleton" v-for="index in 4" :key="`skeleton-${index}`"></div>
        </template>
        <!-- 相册：纯媒体网格。点图片进灯箱预览，点视频进全屏播放 -->
        <template v-else-if="activeTab === 'album'">
          <div
            class="album-cell pointer"
            v-for="(card, index) in albumCards"
            :key="card.clientId || index"
            @click="openAlbumCard(card)"
          >
            <template v-if="card.mediaType === MEDIA_TYPE.VIDEO">
              <video
                class="album-cover"
                v-if="card.resultUrl"
                :src="card.resultUrl"
                :poster="card.posterUrl || ''"
                preload="metadata"
                muted
                playsinline
                aria-hidden="true"
              ></video>
              <img
                class="album-cover"
                v-else-if="card.posterUrl"
                :src="card.posterUrl"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span class="album-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </template>
            <img
              class="album-cover"
              v-else-if="albumCoverOf(card)"
              :src="albumCoverOf(card)"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <!-- 本人主页才给删除入口：垃圾桶图标，点它只删除，不影响点卡片预览 -->
            <button
              v-if="isSelfProfile"
              type="button"
              class="card-action"
              :class="cardActionClass"
              :disabled="cardActionPending === cardKeyOf(card)"
              :aria-label="cardActionLabel"
              :title="cardActionLabel"
              @click.stop="onCardAction(card)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path :d="cardActionIconPath" />
              </svg>
            </button>
          </div>
        </template>
        <template v-else>
          <div
            class="char-card pointer"
            v-for="(item, index) in characters"
            :key="item.uuid || item.character_id || index"
            @click="openCharacter(item)"
          >
            <img
              class="char-cover"
              v-if="coverOf(item)"
              :src="coverOf(item)"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div class="char-mask"></div>
            <!-- 本人主页才给操作入口：角色用垃圾桶删除，收藏 / 已喜歡用高亮的收藏 / 喜歡图标取消 -->
            <button
              v-if="isSelfProfile"
              type="button"
              class="card-action"
              :class="cardActionClass"
              :disabled="cardActionPending === cardKeyOf(item)"
              :aria-label="cardActionLabel"
              :title="cardActionLabel"
              @click.stop="onCardAction(item)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path :d="cardActionIconPath" />
              </svg>
            </button>
            <div class="char-info">
              <div class="char-title">{{ item.name }}</div>
              <div class="char-meta">
                <span class="meta-item">
                  <svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                    />
                  </svg>
                  {{ formatCount(likesOf(item)) }}
                </span>
                <span class="meta-item">
                  <svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M20 2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4v3.2L13.2 18H20a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                  </svg>
                  {{ formatCount(chatsOf(item)) }}
                </span>
                <svg class="meta-eye" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 5.5c-4.9 0-8.5 4.3-8.5 6.5s3.6 6.5 8.5 6.5 8.5-4.3 8.5-6.5-3.6-6.5-8.5-6.5z" />
                  <circle cx="12" cy="12" r="2.6" />
                </svg>
              </div>
            </div>
          </div>
        </template>
      </section>

      <div class="creator-empty" v-else-if="!isLoading">{{ t('creatorPage.empty') }}</div>

      <!-- 包一层容器：用来覆盖 Sentinel 组件自带的状态底色 -->
      <div class="creator-sentinel-wrap">
        <Sentinel
          :hasMore="hasMore"
          :isLoading="isLoading"
          :setIsLoading="setIsLoading"
          :loadMore="loadMore"
        >
          <template #default="{ hasMore: sentinelHasMore }">
            <div class="creator-sentinel">
              <div class="sentinel-loading" v-if="isLoading"></div>
              <div class="sentinel-end" v-else-if="!sentinelHasMore && characters.length">
                {{ t('home.noMoreData') }}
              </div>
            </div>
          </template>
        </Sentinel>
      </div>
    </div>

    <!-- 已关注 / 粉丝列表弹框：两个列表共用一套结构，只在标题和右侧按钮状态上区分 -->
    <div class="follow-dialog" v-if="followDialog.visible">
      <!-- 内容宽度与主页保持一致：max-width 640 + 左右 16 内边距 -->
      <div class="follow-dialog-panel">
        <header class="follow-dialog-header">
          <button
            type="button"
            class="header-icon header-icon-back pointer"
            :aria-label="t('creatorPage.back')"
            @click="closeFollowDialog"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 4.8 7.8 12 15 19.2" />
            </svg>
          </button>
          <h2 class="follow-dialog-title">{{ followDialogTitle }}</h2>
        </header>

        <div class="follow-dialog-body" @scroll="onFollowListScroll">
          <div
            class="follow-row"
            v-for="item in followDialog.list"
            :key="item.userId"
          >
            <div class="follow-avatar">
              <img v-if="item.avatar" :src="item.avatar" alt="" loading="lazy" decoding="async" />
              <span v-else class="follow-avatar-fallback" aria-hidden="true">{{ initialOf(item.name) }}</span>
            </div>
            <div class="follow-info">
              <div class="follow-name" :title="item.name">{{ item.name }}</div>
              <div class="follow-meta">{{ t('creatorPage.fansCount', { count: formatCount(item.followers) }) }}</div>
            </div>
            <!-- 自己不会出现在关注 / 粉丝列表里，这里仍挡一层避免误关注自己 -->
            <button
              v-if="item.userId && item.userId !== followerId"
              type="button"
              class="follow-action-btn"
              :class="{ 'is-following': item.subscribed }"
              :disabled="item.pending"
              @click="toggleItemFollow(item)"
            >
              {{ item.subscribed ? t('creatorPage.followed') : t('creatorPage.follow') }}
            </button>
          </div>

          <div class="follow-dialog-status">
            <div class="follow-dialog-loading" v-if="followDialog.loading"></div>
            <div class="follow-dialog-empty" v-else-if="followDialog.loaded && !followDialog.list.length">
              {{ t('creatorPage.empty') }}
            </div>
            <div class="follow-dialog-end" v-else-if="followDialog.loaded && !followDialog.hasMore">
              {{ t('home.noMoreData') }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 相册图片预览：灯箱支持缩放 / 左右切换 -->
    <vue-easy-lightbox
      :visible="albumLightboxVisible"
      :index="albumLightboxIndex"
      :imgs="albumLightboxImages"
      @hide="albumLightboxVisible = false"
      style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
    ></vue-easy-lightbox>

    <!-- 相册视频预览：复用生成结果的全屏播放器 -->
    <GenerationPreview
      :task="albumVideoTask"
      :open="Boolean(albumVideoTask)"
      @close="albumVideoTask = null"
    />
  </div>
</template>

<script setup>
import Sentinel from '@/components/Sentinel.vue'
import GenerationPreview from '@/views/frontend/pages/ai-creation/components/GenerationPreview.vue'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { clearInteractionIntent, markInteractionIntent, submitCharacterInteraction } from '@/shared/characterInteraction'
import { clearFollowIntent, markFollowIntent, resolveFollowState } from '@/shared/creatorFollowIntent'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import {
  deleteAIGenMedia,
  deleteOcCharacter,
  follow,
  getAiCreationHistory,
  getCharacterCollection,
  getCreatorProfile,
  getFollowersList,
  getFollowingList,
  unfollow
} from '@/utils/api'
import { safeBackNavigate } from '@/utils/navigation-back'
import { MEDIA_TYPE, normalizeHistoryCard } from '@/utils/aiCreation/aiCreationModels'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const characterStore = useCharacterInfo()
const { chatArr } = storeToRefs(characterStore)
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)

// 从上个页面带过来的资料，先渲染出来避免白屏；接口返回后再覆盖。
const readQueryText = (value) => (typeof value === 'string' ? value : '')

// 路由参数 userId 是主页所属用户的 user_id（别人主页 = 创作者 user_id）。
// query 里的 characterId 是来源角色 id，仅供「创作者资料」接口使用。
const creatorId = computed(() => String(route.params.userId || ''))
const sourceCharacterId = computed(() => readQueryText(route.query.characterId))
// 关注接口的 followerId 要和 characterGroups 的 userId 一致：当前登录用户的 user_id
const followerId = computed(() => String(user.value?.user_id || ''))
// characterCollection 的 userId 也传当前登录用户 user_id（与 characterGroups 的约定一致）
const viewerId = followerId
// 进的是自己的主页：不需要关注按钮
const isSelfProfile = computed(() =>
  Boolean(followerId.value) && followerId.value === creatorId.value
)

const creator = ref({
  name: readQueryText(route.query.name),
  avatar: readQueryText(route.query.avatar)
})
const stats = ref({ following: 0, fans: 0 })
const isFollowing = ref(false)
const isOfficial = ref(false)
const followPending = ref(false)

const activeTab = ref('roles')
const tabs = computed(() => {
  const list = [
    { key: 'roles', label: t('creatorPage.roles') },
    { key: 'favorites', label: t('creatorPage.favorites') },
    { key: 'liked', label: t('creatorPage.liked') }
  ]
  // 相册只在自己主页出现，且排在「角色」右边
  if (isSelfProfile.value) {
    list.splice(1, 0, { key: 'album', label: t('creatorPage.album') })
  }
  return list
})

// characterCollection 的 type：角色 0 / 收藏 1 / 已喜歡 2（自己主页、别人的主页一致）。
// 相册不走这个接口，单独用 userGeneratedImagesHistory。
const COLLECTION_TAB_TYPE = { roles: 0, favorites: 1, liked: 2 }
const createTabState = () => ({ list: [], hasMore: false, page: 0, loaded: false, loading: false })

// 每个 tab 各自维护列表 / 分页 / 是否已加载：来回切 tab 不会丢数据、也不会重复请求。
const tabState = reactive({
  roles: createTabState(),
  album: createTabState(),
  favorites: createTabState(),
  liked: createTabState()
})
const currentTab = computed(() => tabState[activeTab.value] || tabState.roles)
const characters = computed(() => currentTab.value.list)
const hasMore = computed(() => currentTab.value.hasMore)
const isLoading = computed(() => currentTab.value.loading)

const creatorInitial = computed(() => (creator.value.name || '?').trim().charAt(0).toUpperCase())
const showSkeleton = computed(() => isLoading.value && !characters.value.length)

const formatCount = (value) => {
  const count = Number(value)
  if (!Number.isFinite(count) || count <= 0) return '0'
  if (count < 1000) return String(Math.floor(count))
  if (count < 1000000) return `${Math.round((count / 1000) * 10) / 10}k`
  return `${Math.round((count / 1000000) * 10) / 10}m`
}

const readFirstNumber = (source, keys) => {
  for (const key of keys) {
    const value = Number(source?.[key])
    if (Number.isFinite(value) && value >= 0) return value
  }
  return 0
}

const coverOf = (item) =>
  item?.webp_cover || item?.thumbnail_cover || item?.cover || item?.avatar || ''

// 相册取图：历史接口可能直接给图片地址字符串，
// 也可能给 { image / cover / src / url } 这类图片对象，兜底再按角色封面取。
const albumImageOf = (item) => {
  if (typeof item === 'string') return item
  return (
    item?.image ||
    item?.img ||
    item?.cover ||
    item?.large ||
    item?.small ||
    item?.url ||
    item?.src ||
    item?.photo ||
    coverOf(item)
  )
}

// 相册卡片：把历史接口的记录归一成 { mediaType, resultUrl, posterUrl, ... }，
// 图片 / 视频走同一条链路，点击时再按类型分别进灯箱预览或全屏播放。
const albumCards = computed(() =>
  tabState.album.list
    .map((item) => {
      const card = normalizeHistoryCard(item)
      if (card && (card.resultUrl || card.posterUrl)) return card
      // 兜底：识别不出媒体类型时按图片处理，尽量把地址渲染出来
      const url = albumImageOf(item)
      return {
        clientId: `album-${url || Math.random()}`,
        mediaType: MEDIA_TYPE.IMAGE,
        resultUrl: url || '',
        posterUrl: ''
      }
    })
    .filter((card) => Boolean(card.resultUrl || card.posterUrl))
)

// 图片格子取图：优先真实地址，视频兜底封面
const albumCoverOf = (card) => card?.resultUrl || card?.posterUrl || ''

// 相册预览状态：图片走灯箱（支持左右切换），视频走全屏播放器
const albumLightboxVisible = ref(false)
const albumLightboxImages = ref([])
const albumLightboxIndex = ref(0)
const albumVideoTask = ref(null)

const openAlbumCard = (card) => {
  if (!card?.resultUrl) return
  if (card.mediaType === MEDIA_TYPE.VIDEO) {
    albumVideoTask.value = card
    return
  }
  // 只把有地址的图片拼进灯箱，并保证点开的那张对得上索引
  const images = albumCards.value.filter(
    (item) => item.mediaType === MEDIA_TYPE.IMAGE && item.resultUrl
  )
  const index = images.findIndex((item) => item.clientId === card.clientId)
  albumLightboxImages.value = images.map((item) => item.resultUrl)
  albumLightboxIndex.value = index < 0 ? 0 : index
  albumLightboxVisible.value = true
}

// ---- 本人主页卡片右上角的操作：角色删除 / 相册删除 / 取消收藏 / 取消喜欢 ----
// 删除与取消都复用已有的接口与交互封装，不新增后端行为。
const action = inject('actionDialog')
// 正在处理的卡片 key：处理中禁用按钮，避免重复提交
const cardActionPending = ref('')

const cardKeyOf = (item) =>
  String(item?.uuid || item?.character_id || item?.taskId || item?.task_id || item?.clientId || '')

// 图标与角色主页的点赞 / 收藏按钮保持一致（同一套 heart / star 形状）：
// 收藏 tab 显示高亮的收藏（star），已喜歡 tab 显示高亮的喜歡（heart），
// 角色 / 相册 tab 显示垃圾桶。点一下就取消对应状态并从列表里移走。
const CARD_ACTION_ICON = {
  favorite: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  like: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  remove: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M10 11v6M14 11v6'
}

// 当前 tab 对应的操作类型：角色 / 相册删除，收藏取消收藏，已喜歡取消喜歡
const cardActionKind = computed(() => {
  if (activeTab.value === 'favorites') return 'favorite'
  if (activeTab.value === 'liked') return 'like'
  return 'remove'
})

const cardActionClass = computed(() => `is-${cardActionKind.value}`)
const cardActionIconPath = computed(() => CARD_ACTION_ICON[cardActionKind.value] || CARD_ACTION_ICON.remove)

// 图标按钮的无障碍 / 悬浮文案：删除 / 取消收藏 / 取消喜歡
const cardActionLabel = computed(() => {
  if (cardActionKind.value === 'favorite') return t('creatorPage.unfavorite')
  if (cardActionKind.value === 'like') return t('creatorPage.unlike')
  return t('common.delete')
})

// 二次确认复用全局 action 弹窗（与删除角色 / 删除媒体同一套），点关闭或蒙层视为取消
const confirmDestructive = async(message) => {
  if (!action) return true
  const confirmed = await action({
    title: t('common.delete'),
    message,
    type: 'warn',
    confirmText: t('common.delete')
  })
  return Boolean(confirmed)
}

// 角色：删除自己创建的角色（deleteOcCharacter）
const removeRoleCard = async(item) => {
  const characterId = String(item?.uuid || item?.character_id || '')
  if (!characterId) return
  if (!await confirmDestructive(t('create.deleteCharacterConfirm'))) return

  cardActionPending.value = characterId
  try {
    const res = await deleteOcCharacter({ userId: viewerId.value, characterId })
    // 后端可能返回 200 但 success:false，这种要按失败处理，不能先清本地数据
    if (!res?.success) throw new Error(res?.message || `delete character failed: ${characterId}`)

    tabState.roles.list = tabState.roles.list.filter(
      (entry) => String(entry?.uuid || entry?.character_id || '') !== characterId
    )
    ElMessage.success(t('chat.deleteSuccess'))
  } catch (error) {
    console.error('[creator-info] 删除角色失败:', error)
    ElMessage.error(t('chat.deleteFailed'))
  } finally {
    cardActionPending.value = ''
  }
}

// 相册：删除 AI 生成的图片 / 视频（deleteAIGenMedia），接口按 task_id 删除
const removeAlbumCard = async(card) => {
  const taskId = String(card?.taskId || '').trim()
  if (!taskId) return
  if (!await confirmDestructive(t('chat.deleteMediaConfirm'))) return

  cardActionPending.value = taskId
  try {
    const res = await deleteAIGenMedia({ task_id: taskId, user_id: viewerId.value })
    if (res && res.success === false) throw new Error(res.message || `delete media failed: ${taskId}`)

    tabState.album.list = tabState.album.list.filter((item) => {
      const normalized = normalizeHistoryCard(item)
      return String(normalized?.taskId || '') !== taskId
    })
    ElMessage.success(t('chat.deleteSuccess'))
  } catch (error) {
    console.error('[creator-info] 删除相册内容失败:', error)
    ElMessage.error(t('chat.deleteFailed'))
  } finally {
    cardActionPending.value = ''
  }
}

// 收藏 / 已喜歡：取消对应状态后把卡片移出列表（失败再放回原位）
const removeCollectionCard = async(item, tabKey) => {
  const characterId = String(item?.uuid || item?.character_id || '')
  if (!characterId) return
  const state = tabState[tabKey]
  if (!state) return

  const type = tabKey === 'favorites' ? 'favorite' : 'like'
  const index = state.list.indexOf(item)
  // 先乐观移除，失败再插回原来的位置
  state.list = state.list.filter((entry) => entry !== item)
  cardActionPending.value = characterId
  markInteractionIntent(characterId, type, false)

  const { ok } = await submitCharacterInteraction({ type, active: false, characterId })
  cardActionPending.value = ''

  if (ok) return

  // 失败：清掉本地意图并还原列表
  clearInteractionIntent(characterId, type)
  const restored = [...state.list]
  restored.splice(index < 0 ? restored.length : index, 0, item)
  state.list = restored
}

const onCardAction = (item) => {
  if (!isSelfProfile.value || cardActionPending.value) return
  if (activeTab.value === 'roles') {
    void removeRoleCard(item)
    return
  }
  if (activeTab.value === 'album') {
    void removeAlbumCard(item)
    return
  }
  void removeCollectionCard(item, activeTab.value)
}

const likesOf = (item) => item?.stats?.likes ?? item?.like_count ?? 0
const chatsOf = (item) => item?.chat_count ?? item?.stats?.chats ?? item?.stats?.chat_count ?? 0

// 创作者资料：GET /v3/ai/profile?userId={来源角色 id}&targetId={创作者 user_id}
// 返回 { user_id, name, avatar, subscribed, subscription_type, following, followers, is_official }
const fetchCreatorProfile = async() => {
  if (!creatorId.value) return
  try {
    const params = { targetId: creatorId.value }
    if (sourceCharacterId.value) params.userId = sourceCharacterId.value

    const res = await getCreatorProfile(params)
    const info = res?.data && typeof res.data === 'object' ? res.data : res
    if (!info || typeof info !== 'object') return
    // 后端忽略 targetId 时会返回别人的资料，这里挡一层
    if (String(info.user_id || '') !== creatorId.value) return

    creator.value = {
      name: info.name || creator.value.name,
      avatar: info.avatar || creator.value.avatar
    }
    // 后端落库有延迟：用本地意图把刚关注 / 刚取消的状态补上，
    // 避免「关注后返回再进来又变回未关注」，服务端追上后本地缓存自动清理。
    const resolvedFollow = resolveFollowState({
      creatorId: creatorId.value,
      subscribed: info.subscribed === true,
      followers: readFirstNumber(info, ['followers', 'fans_count', 'follower_count', 'fans'])
    })
    stats.value = {
      following: readFirstNumber(info, ['following', 'following_count', 'follow_count']),
      fans: resolvedFollow.followers
    }
    isFollowing.value = resolvedFollow.subscribed
    isOfficial.value = Boolean(info.is_official)
  } catch (error) {
    console.error('[creator-info] 获取创作者资料失败:', error)
  }
}

const fetchCharacters = async(tabKey, page) => {
  const state = tabState[tabKey]
  if (!creatorId.value || !state) return
  state.loading = true
  try {
    if (tabKey === 'album') {
      // 相册走「生成图片历史」接口：GET /v3/ai/userGeneratedImagesHistory?userId=&page=
      // 返回里的 hasMore 决定还能不能往下翻页，为 false 就不再请求下一页。
      const res = await getAiCreationHistory({
        userId: viewerId.value || creatorId.value,
        page
      })
      const list = Array.isArray(res)
        ? res
        : (res?.images || res?.list || res?.data || [])
      state.list = page <= 1 ? list : state.list.concat(list)
      state.hasMore = Array.isArray(res)
        ? list.length > 0
        : Boolean(res?.hasMore ?? res?.has_more)
      state.page = page
    } else {
      // 角色 / 收藏 / 已喜歡 走 characterCollection，userId 必传：
      // userId = 当前登录用户 user_id（来自 /v3/ai/userinfo 的 user_id 字段）。
      // - 自己主页：userId + type + page
      // - 别人主页：userId + targetId + type + page
      const params = { userId: viewerId.value }
      if (!isSelfProfile.value) params.targetId = creatorId.value
      params.type = COLLECTION_TAB_TYPE[tabKey]
      params.page = page

      const res = await getCharacterCollection(params)
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      state.list = page <= 1 ? list : state.list.concat(list)
      state.hasMore = Boolean(res?.has_more)
      state.page = page
    }
  } catch (error) {
    console.error('[creator-info] 获取创作者内容失败:', error)
    state.hasMore = false
  } finally {
    state.loaded = true
    state.loading = false
  }
}

const loadMore = async() => {
  if (isLoading.value || !hasMore.value) return
  await fetchCharacters(activeTab.value, currentTab.value.page + 1)
}

const setIsLoading = (value) => {
  currentTab.value.loading = Boolean(value)
}

const loadTab = async(tabKey) => {
  const state = tabState[tabKey]
  if (!state || state.loaded) return
  await fetchCharacters(tabKey, 1)
}

const switchTab = (tabKey) => {
  if (activeTab.value === tabKey) return
  activeTab.value = tabKey
  void loadTab(tabKey)
}

// 相册只存在于本人主页：creator 路由同名会复用组件实例，
// 万一带着「相册」这个 tab 进到别人主页，退回「角色」避免渲染错内容。
watch(isSelfProfile, (self) => {
  if (!self && activeTab.value === 'album') {
    activeTab.value = 'roles'
    void loadTab('roles')
  }
})

// 点击角色：进入与该角色的聊天界面（和首页卡片走同一套逻辑）。
// 用 push 进聊天，聊天页的返回按钮会 router.back()，正好回到创作者主页。
const openCharacter = (item) => {
  const characterId = item?.uuid || item?.character_id || ''
  if (!characterId) return
  // 列表数据没有封面时按「不完整角色」处理，建会话前先补一次完整资料
  enterCharacterChatPage(
    { ...item, uuid: characterId, isMini: !coverOf(item) },
    chatArr.value
  )
}

// 关注 / 取消关注：follow 传 { followerId: 当前登录用户 user_id, followeeId: 创作者 user_id }
// followerId 与 characterGroups 接口的 userId 保持同一个值。
// 先乐观更新，接口失败再回滚。
const submitFollow = async(nextFollowing) => {
  const request = nextFollowing ? follow : unfollow
  const res = await request({
    followerId: followerId.value,
    followeeId: creatorId.value
  })
  // 失败语义：后端用 { success: false, message } 表示业务失败；
  // 非 2xx 会由 http.js 的响应拦截器直接 reject（抛错）。
  // 若后端改用别的字段（如 code）表达失败，这里要同步改判断，否则会被当成成功。
  if (res && res.success === false) {
    throw new Error(res.message || 'follow request failed')
  }
}

const toggleFollow = async() => {
  if (followPending.value) return
  // 未登录 / 缺少创作者 id 时拿不到完整参数，不做任何状态变更
  if (!followerId.value || !creatorId.value) {
    console.warn('[creator-info] 缺少 followerId / followeeId，跳过关注请求')
    return
  }

  const nextFollowing = !isFollowing.value
  const prevStats = { ...stats.value }

  // 乐观更新
  isFollowing.value = nextFollowing
  stats.value = {
    ...stats.value,
    fans: Math.max(0, stats.value.fans + (nextFollowing ? 1 : -1))
  }
  // 记下这次意图：后端落库落后时，下次进主页仍按本地意图显示
  markFollowIntent(creatorId.value, nextFollowing)

  followPending.value = true
  try {
    await submitFollow(nextFollowing)
  } catch (error) {
    // 失败回滚
    isFollowing.value = !nextFollowing
    stats.value = prevStats
    clearFollowIntent(creatorId.value)
    console.error('[creator-info] 关注操作失败:', error)
    // http.js 的响应拦截器只在「服务端有响应、非 silent、且没有 action 负载」时
    // 弹全局错误弹窗；只有它不弹的情况才需要本地补一次提示，避免同一次失败提示两次。
    const httpDialogShown = Boolean(error?.response) &&
      !error?.config?.__silent &&
      !error?.response?.data?.action
    if (!httpDialogShown) {
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  } finally {
    followPending.value = false
  }
}

// ---- 已关注 / 粉丝列表弹框 ----
// 两个列表走不同接口：已关注 /v3/ai/following、粉丝 /v3/ai/followers，
// 传参都是 { userId: 主页所属用户 user_id, page }，返回 { data, page, has_more }。
// 右侧按钮状态由每条数据的 subscribed 决定：已关注列表默认「已关注」，粉丝列表默认「关注」。
const followDialog = reactive({
  visible: false,
  type: 'following',
  list: [],
  page: 0,
  hasMore: false,
  loading: false,
  loaded: false
})

const followDialogTitle = computed(() =>
  followDialog.type === 'followers' ? t('creatorPage.fans') : t('creatorPage.followed')
)

const initialOf = (name) => (name || '?').trim().charAt(0).toUpperCase()

// 列表项里 followers 可能挂在顶层，也可能挂在 stats 里，这里统一取一次。
const followersOfUser = (item) => {
  const direct = readFirstNumber(item, ['followers', 'fans_count', 'follower_count', 'fans'])
  if (direct) return direct
  return readFirstNumber(item?.stats, ['followers', 'fans_count', 'follower_count', 'fans'])
}

const normalizeFollowUser = (item) => ({
  userId: String(item?.userId ?? item?.user_id ?? item?.id ?? ''),
  name: item?.name || item?.nickname || '',
  avatar: item?.avatar || item?.avatar_url || '',
  followers: followersOfUser(item),
  // 后端没给 subscribed 时按列表类型兜底：已关注列表默认已关注，粉丝列表默认未关注
  subscribed: typeof item?.subscribed === 'boolean'
    ? item.subscribed
    : followDialog.type === 'following',
  pending: false
})

const fetchFollowList = async(type, page) => {
  const targetUserId = creatorId.value || followerId.value
  if (!targetUserId) return
  followDialog.loading = true
  try {
    const request = type === 'followers' ? getFollowersList : getFollowingList
    const res = await request({ userId: targetUserId, page })
    const rawList = Array.isArray(res?.data)
      ? res.data
      : (Array.isArray(res) ? res : [])
    const list = rawList.map(normalizeFollowUser)
    followDialog.list = page <= 1 ? list : followDialog.list.concat(list)
    followDialog.hasMore = Boolean(res?.has_more ?? res?.hasMore)
    followDialog.page = page
  } catch (error) {
    console.error('[creator-info] 获取关注 / 粉丝列表失败:', error)
    followDialog.hasMore = false
  } finally {
    followDialog.loaded = true
    followDialog.loading = false
  }
}

// 只有自己的主页才允许点开关注 / 粉丝列表：别人的主页点击直接返回，
// 既不弹框也不请求接口。
const openFollowDialog = (type) => {
  if (!isSelfProfile.value) return
  if (followDialog.visible && followDialog.type === type) return
  followDialog.visible = true
  followDialog.type = type
  followDialog.list = []
  followDialog.page = 0
  followDialog.hasMore = false
  followDialog.loaded = false
  void fetchFollowList(type, 1)
}

// 统计数字的点击入口：非本人主页直接返回，不进入上面的流程
const openFollowDialogFromStat = (type) => {
  if (!isSelfProfile.value) return
  openFollowDialog(type)
}

const closeFollowDialog = () => {
  followDialog.visible = false
}

// 触底加载下一页：接近底部就补一页，loading / hasMore 在外面挡重复请求。
const onFollowListScroll = (event) => {
  const el = event?.target
  if (!el || followDialog.loading || !followDialog.hasMore) return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
    void fetchFollowList(followDialog.type, followDialog.page + 1)
  }
}

// 弹框里的关注 / 取消关注：复用主页同一套 follow / unfollow，
// followerId 仍是当前登录用户，followeeId 换成列表里的目标用户。
const toggleItemFollow = async(item) => {
  if (!item?.userId || item.pending) return
  if (!followerId.value || item.userId === followerId.value) return

  const nextSubscribed = !item.subscribed
  item.subscribed = nextSubscribed
  item.pending = true
  // 和主页关注按钮一致：记下意图，避免后端落库落后导致状态看起来没保存
  markFollowIntent(item.userId, nextSubscribed)
  try {
    const request = nextSubscribed ? follow : unfollow
    const res = await request({
      followerId: followerId.value,
      followeeId: item.userId
    })
    if (res && res.success === false) {
      throw new Error(res.message || 'follow request failed')
    }
  } catch (error) {
    item.subscribed = !nextSubscribed
    clearFollowIntent(item.userId)
    console.error('[creator-info] 关注列表操作失败:', error)
    const httpDialogShown = Boolean(error?.response) &&
      !error?.config?.__silent &&
      !error?.response?.data?.action
    if (!httpDialogShown) {
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  } finally {
    item.pending = false
  }
}

const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home',
    stickyKey: 'creator'
  })
}

onMounted(async() => {
  await Promise.all([fetchCreatorProfile(), loadTab('roles')])
})
</script>

<style lang="scss" scoped>
.creator-page {
  width: 100%;
  min-height: 100vh;
  background:
    radial-gradient(circle at 50% -12%, rgba(130, 110, 254, 0.22), transparent 52%),
    linear-gradient(to bottom, #1b1430 0%, #10002a 68%, #10002a 100%);
  color: #fff;
  padding: 0 16px 36px;
  box-sizing: border-box;
}

.creator-shell {
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
}

.creator-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 6px 0;

  .header-icon {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    transition: background-color 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    svg {
      width: 24px;
      height: 24px;
      display: block;
    }
  }

  .header-icon-back svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.creator-profile {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 4px;

  .creator-avatar {
    width: 68px;
    height: 68px;
    flex: none;
    border-radius: 50%;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .creator-avatar-fallback {
      font-size: 26px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .creator-name {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    line-height: 1.25;
    color: #fff;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-word;
  }
}

.creator-summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-top: 20px;
  padding: 0 18px 0 4px;

  .summary-stats {
    display: flex;
    align-items: flex-start;
    gap: 44px;
  }

  .stat {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .stat-value {
    font-size: 19px;
    font-weight: 700;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }

  .stat-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.55);
  }

  .follow-btn {
    min-width: 92px;
    height: 36px;
    padding: 0 20px;
    border: none;
    border-radius: 18px;
    background: #f4cf93;
    color: #35260f;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

    &:hover:not(:disabled) {
      background: #f8dbab;
    }

    &:active:not(:disabled) {
      transform: scale(0.96);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.7;
    }

    &.is-following {
      background: rgba(255, 255, 255, 0.14);
      color: rgba(255, 255, 255, 0.78);
    }
  }
}

.creator-tabs {
  display: flex;
  align-items: center;
  gap: 34px;
  margin-top: 26px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  .tab-item {
    position: relative;
    padding: 0 2px 12px;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.55);
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: rgba(255, 255, 255, 0.8);
    }

    &.active {
      color: #fff;
      font-weight: 700;

      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -1px;
        width: 26px;
        height: 3px;
        border-radius: 2px;
        background: #fff;
        transform: translateX(-50%);
      }
    }
  }
}

.creator-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}

// 卡片右上角操作按钮（只在本人主页出现）：
// 角色 / 相册是垃圾桶删除，收藏 / 已喜歡是和角色主页同款的高亮图标
.card-action {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 3;
  width: 28px;
  height: 28px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    display: block;
    flex: none;
  }

  // 删除：线性垃圾桶图标
  &.is-remove svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  // 收藏 / 喜歡：默认就是「已高亮」状态，配色与角色主页的 active 一致
  &.is-favorite {
    background: rgba(244, 198, 128, 0.2);
    color: #f4c680;

    svg {
      fill: currentColor;
    }
  }

  &.is-like {
    background: rgba(255, 77, 109, 0.2);
    color: #ff4d6d;

    svg {
      fill: currentColor;
    }
  }

  &:not(:disabled):hover {
    transform: translateY(-1px);
  }

  &:not(:disabled):active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid #826efe;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

// 相册格子：纯媒体、正方形，不带文字信息；点图片预览，点视频播放
.album-cell {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  transform: translateZ(0);

  .album-cover {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: center;
  }

  // 视频角标：告诉用户这一格点开是播放而不是看图
  .album-play {
    position: absolute;
    right: 6px;
    bottom: 6px;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    pointer-events: none;

    svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }
  }
}

.char-card {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1.12;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  transform: translateZ(0);

  &.is-skeleton {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.05) 25%,
      rgba(255, 255, 255, 0.12) 50%,
      rgba(255, 255, 255, 0.05) 75%
    );
    background-size: 200% 100%;
    animation: char-skeleton 1.4s ease infinite;
  }

  .char-cover {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: center top;
    transition: transform 0.35s ease;
  }

  .char-mask {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 42%, rgba(0, 0, 0, 0.78) 100%);
    pointer-events: none;
  }

  .char-info {
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 9px;
  }

  .char-title {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    color: #fff;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-word;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  }

  .char-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 7px;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.92);
    font-variant-numeric: tabular-nums;

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }

    .meta-icon {
      width: 14px;
      height: 14px;
      flex: none;
      fill: currentColor;
    }

    .meta-eye {
      width: 16px;
      height: 16px;
      margin-left: auto;
      flex: none;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.7;
    }
  }

  &:hover .char-cover {
    transform: scale(1.04);
  }
}

.creator-empty {
  padding: 64px 0;
  text-align: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.45);
}

// Sentinel 组件自带红 / 蓝的状态底色（调试样式），这里覆盖掉，
// 只保留下面我们自己画的转圈和「沒有更多資料」文案。
.creator-sentinel-wrap :deep(.sentinel) {
  background-color: transparent;
}

.creator-sentinel {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;

  .sentinel-loading {
    width: 22px;
    height: 22px;
    border: 2px solid rgba(255, 255, 255, 0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: char-spin 0.8s linear infinite;
  }

  .sentinel-end {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.35);
  }
}

/* 关注数据可点击：点「已关注 / 粉丝」打开对应列表弹框 */
.stat-clickable {
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }

  &:active {
    opacity: 0.65;
  }
}

/* 已关注 / 粉丝列表弹框：整屏浮层，顶部返回 + 居中标题，下面滚动列表 */
.follow-dialog {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  background:
    radial-gradient(circle at 50% -12%, rgba(130, 110, 254, 0.22), transparent 52%),
    linear-gradient(to bottom, #1b1430 0%, #10002a 68%, #10002a 100%);
  color: #fff;
  animation: follow-dialog-in 0.18s ease;
}

/* 内容列宽度对齐主页：max-width 640 + 左右 16 内边距 */
.follow-dialog-panel {
  width: 100%;
  max-width: 672px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0 16px;
  box-sizing: border-box;
}

.follow-dialog-header {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  height: 56px;
  padding: 6px 0;

  .header-icon {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    transition: background-color 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    svg {
      width: 24px;
      height: 24px;
      display: block;
    }
  }

  .header-icon-back svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.follow-dialog-title {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
}

.follow-dialog-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.follow-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.follow-avatar {
  width: 52px;
  height: 52px;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .follow-avatar-fallback {
    font-size: 20px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
  }
}

.follow-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.follow-name {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.follow-meta {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.55);
}

.follow-action-btn {
  flex: none;
  min-width: 92px;
  height: 38px;
  padding: 0 20px;
  border: none;
  border-radius: 19px;
  background: #f4cf93;
  color: #35260f;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &:hover:not(:disabled) {
    background: #f8dbab;
  }

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }

  /* 已关注：浅色胶囊，文案变「已关注」 */
  &.is-following {
    background: #ececf0;
    color: #2b2b33;
  }
}

.follow-dialog-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 0 28px;
}

.follow-dialog-loading {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: char-spin 0.8s linear infinite;
}

.follow-dialog-empty,
.follow-dialog-end {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.35);
}

@keyframes follow-dialog-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes char-skeleton {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@keyframes char-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 480px) {
  .creator-profile .creator-avatar {
    width: 60px;
    height: 60px;
  }

  .creator-profile .creator-name {
    font-size: 20px;
  }

  .creator-summary {
    padding-right: 6px;

    .summary-stats {
      gap: 32px;
    }
  }

  .creator-tabs {
    gap: 26px;
  }
}
</style>
