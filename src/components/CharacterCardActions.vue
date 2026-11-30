<template>
  <!-- 卡片右上角的点赞 / 收藏：按钮复用角色主页那套 CharacterNameActions -->
  <div v-if="characterId" class="character-card-actions">
    <CharacterNameActions
      variant="overlay"
      size="sm"
      :liked="state.liked"
      :favorited="state.favorited"
      :like-count="state.likes"
      :favorite-count="state.favorites"
      :disabled-like="pending.like"
      :disabled-favorite="pending.favorite"
      :like-label="t('common.like')"
      :favorite-label="t('common.favorite')"
      @change="handleChange"
    />
  </div>
</template>

<script setup>
import CharacterNameActions from '@/components/CharacterNameActions.vue'
import { useMainStore } from '@/store/main'
import {
  applyPendingInteractionIntent,
  clearInteractionIntent,
  ensureInteractionHydrated,
  markInteractionIntent,
  subscribeInteractionChanges,
  submitCharacterInteraction
} from '@/shared/characterInteraction'
import { computed, onActivated, onMounted, onUnmounted, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  // 卡片对应的角色数据（首页 / 搜索列表里的 item）
  item: {
    type: Object,
    required: true
  }
})

const { t } = useI18n()

const characterId = computed(() => String(props.item?.uuid || props.item?.character_id || ''))

// 点赞 / 收藏各自的在途状态：互不阻塞，避免其中一个请求在飞时把另一个也锁住
const pending = reactive({ like: false, favorite: false })
// 卡片自己持有一份状态：不直接改父组件传进来的 item，避免影响列表数据和其它用到该 item 的逻辑
const state = reactive({ liked: false, favorited: false, likes: null, favorites: null })

// 列表数据的字段口径不统一（顶层驼峰 / 下划线 / 塞在 stats 里都可能），这里统一读一遍。
const readBoolean = (source, keys) => {
  if (!source) return undefined
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'boolean') return value
    if (value === 1 || value === 0) return value === 1
    if (value === 'true' || value === 'false') return value === 'true'
  }
  return undefined
}

const readCount = (source, keys) => {
  if (!source) return null
  for (const key of keys) {
    const raw = source[key]
    if (raw === null || raw === undefined || raw === '') continue
    const value = Number(raw)
    if (Number.isFinite(value) && value >= 0) return Math.floor(value)
  }
  return null
}

const readItemState = (item) => {
  const stats = item?.stats || {}
  const liked = readBoolean(item, ['is_like', 'liked', 'isLiked'])
  const favorited = readBoolean(item, ['is_favorite', 'favorited', 'isFavorited'])
  return {
    liked: liked ?? readBoolean(stats, ['is_like', 'liked']) ?? false,
    favorited: favorited ?? readBoolean(stats, ['is_favorite', 'favorited']) ?? false,
    likes: readCount(item, ['like_count', 'likeCount', 'likes']) ?? readCount(stats, ['likes', 'like_count']),
    favorites: readCount(item, ['favorite_count', 'favoriteCount', 'favorites'])
      ?? readCount(stats, ['favorites', 'favorite_count'])
  }
}

// 用列表数据 + 本地意图（服务端落库可能落后于用户那次点击）算出要展示的状态
const syncFromItem = () => {
  const base = readItemState(props.item)
  const merged = applyPendingInteractionIntent({
    characterId: characterId.value,
    liked: base.liked,
    favorited: base.favorited,
    likes: base.likes ?? 0,
    favorites: base.favorites ?? 0
  })
  state.liked = merged.liked
  state.favorited = merged.favorited
  // 列表本身没给数量时保持 null，让按钮只显示图标、不显示数字
  state.likes = base.likes === null ? null : merged.likes
  state.favorites = base.favorites === null ? null : merged.favorites
}

watch(() => [characterId.value, props.item], syncFromItem, { immediate: true })

let stopInteractionSubscription = () => {}
onMounted(() => {
  const userId = String(useMainStore().user?.user_id || '')
  void ensureInteractionHydrated(userId).then(syncFromItem)
  stopInteractionSubscription = subscribeInteractionChanges(changedUserId => {
    if (!userId || changedUserId === userId) syncFromItem()
  })
})

// 首页 / 搜索页都是 keep-alive：从角色主页回来时卡片不会重建，
// 这里在重新激活的一刻再补一次同步，把那次点赞 / 收藏带回来。
onActivated(() => {
  const userId = String(useMainStore().user?.user_id || '')
  void ensureInteractionHydrated(userId).then(syncFromItem)
})

onUnmounted(() => stopInteractionSubscription())

// 点赞 / 收藏：按钮已经在组件内做了乐观更新（emit 了 active 和新数量），
// 这里负责记意图、提交接口，失败时清意图并回滚 —— 与角色主页同一套流程。
const handleChange = async({ type, active, count }) => {
  const id = characterId.value
  if (!id || pending[type]) return

  const isLike = type === 'like'
  const previous = isLike
    ? { value: state.liked, count: state.likes }
    : { value: state.favorited, count: state.favorites }

  if (isLike) {
    state.liked = active
    state.likes = count
  } else {
    state.favorited = active
    state.favorites = count
  }
  // 先落地到本地：后端落库慢，退出再进来时靠本地意图兜住
  const token = markInteractionIntent(id, type, active)

  pending[type] = true
  const { ok } = await submitCharacterInteraction({ type, active, characterId: id })
  pending[type] = false

  if (ok) return

  // 失败：先清掉本地意图，再回滚；只回滚失败的那个维度，另一个可能已经成功或在飞
  clearInteractionIntent(id, type, token)
  if (isLike) {
    state.liked = previous.value
    state.likes = previous.count
  } else {
    state.favorited = previous.value
    state.favorites = previous.count
  }
}
</script>

<style scoped lang="scss">
/* 卡片右上角：卡片自身 position: relative，蒙层是 z-index: 9，这里要压在上面 */
.character-card-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 10;
  display: flex;
  justify-content: flex-end;
  /* 手机端快速连点这两个按钮会被当成双击触发页面缩放，这里连同按钮一起禁用双击缩放 */
  touch-action: manipulation;
}
</style>
