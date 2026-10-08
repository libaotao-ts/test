<template>
  <div class="creator-page">
    <div class="creator-shell">
      <!-- 顶部操作栏：返回 + 更多 -->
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
        <button
          type="button"
          class="header-icon header-icon-more pointer"
          :aria-label="t('creatorPage.more')"
          @click="onMoreClick"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="5.2" cy="12" r="1.7" />
            <circle cx="12" cy="12" r="1.7" />
            <circle cx="18.8" cy="12" r="1.7" />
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
          <div class="stat">
            <span class="stat-value">{{ formatCount(stats.following) }}</span>
            <span class="stat-label">{{ t('creatorPage.followed') }}</span>
          </div>
          <div class="stat">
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

      <!-- 内容分页：角色 / 收藏 / 已喜歡 -->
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
  </div>
</template>

<script setup>
import Sentinel from '@/components/Sentinel.vue'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { follow, getCharacterCollection, getCreatorProfile, unfollow } from '@/utils/api'
import { safeBackNavigate } from '@/utils/navigation-back'
import { ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, onMounted, reactive, ref } from 'vue'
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

// 路由参数 userId 是创作者 user_id（接口里的 targetId），
// query 里的 characterId 是来源角色 id（接口里的 userId）。
const creatorId = computed(() => String(route.params.userId || ''))
const sourceCharacterId = computed(() => readQueryText(route.query.characterId))
// 关注接口的 followerId 要和 characterGroups 的 userId 一致：当前登录用户的 user_id
const followerId = computed(() => String(user.value?.user_id || ''))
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
const tabs = computed(() => [
  { key: 'roles', label: t('creatorPage.roles') },
  { key: 'favorites', label: t('creatorPage.favorites') },
  { key: 'liked', label: t('creatorPage.liked') }
])

// characterCollection 的 type：角色 0 / 收藏 1 / 已喜歡 2
const TAB_TYPE = { roles: 0, favorites: 1, liked: 2 }
const createTabState = () => ({ list: [], hasMore: false, page: 0, loaded: false, loading: false })

// 每个 tab 各自维护列表 / 分页 / 是否已加载：来回切 tab 不会丢数据、也不会重复请求。
const tabState = reactive({
  roles: createTabState(),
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
    stats.value = {
      following: readFirstNumber(info, ['following', 'following_count', 'follow_count']),
      fans: readFirstNumber(info, ['followers', 'fans_count', 'follower_count', 'fans'])
    }
    if (typeof info.subscribed === 'boolean') isFollowing.value = info.subscribed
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
    // 角色 / 收藏 / 已喜歡 都走 characterCollection：
    // userId = 来源角色 id，targetId = 创作者 user_id，type 区分类型，page 从 1 开始。
    const params = { targetId: creatorId.value, type: TAB_TYPE[tabKey], page }
    if (sourceCharacterId.value) params.userId = sourceCharacterId.value

    const res = await getCharacterCollection(params)
    const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
    state.list = page <= 1 ? list : state.list.concat(list)
    state.hasMore = Boolean(res?.has_more)
    state.page = page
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

  followPending.value = true
  try {
    await submitFollow(nextFollowing)
  } catch (error) {
    // 失败回滚
    isFollowing.value = !nextFollowing
    stats.value = prevStats
    console.error('[creator-info] 关注操作失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    followPending.value = false
  }
}

const onMoreClick = () => {
  // TODO: 更多菜单（举报 / 分享）待产品确认后接入。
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

  .header-icon-more svg {
    fill: currentColor;
    stroke: none;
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
