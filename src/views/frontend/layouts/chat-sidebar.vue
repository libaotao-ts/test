<template>
  <div class="chat-group-container" :class="[isMobel ? 'chat-group-mobile' : '']">
    <!-- 顶部栏 -->
    <div class="chat-group-title">
      <img class="back-arrow" src="@/assets/pic/back-arrow.png" alt="" @click="goBack" />
      <div class="chat-clear pointer">
        <span>{{ $t('chat.chats') }}</span>
        <img src="@/assets/pic/chat-clear.png" alt="" @click="clickClear" />
      </div>
      <div v-if="!isMobel" class="left-btn pointer" @click="setStore.showChatGroup = false">
        <img src="@/assets/pic/left_hide.png" alt="" />
      </div>
    </div>
    <!-- 搜索框 -->
    <div class="chat-search-box">
      <div class="chat-group-input">
        <img src="@/assets/pic/search.png" alt="" />
        <input type="text" class="form-control" :placeholder="$t('common.search')" v-model="keyword" />
      </div>
    </div>
    <!-- 聊天列表（普通会话 + 各角色最近一条故事会话） -->
    <div class="chat-gruop-box">
      <div
        class="chat-group-item pointer"
        :class="isActiveItem(item) ? 'active' : ''"
        v-for="(item, ix) in mergedChats"
        :key="item.key"
        @click="clickItem(item)"
      >
        <div class="item-avatar">
          <el-image class="avatar-safe" fit="cover" :src="itemAvatar(item)" @error="handleItemAvatarError(item, $event)">
            <template #placeholder>
              <img class="avatar-safe" src="../../../assets/pic/img_default.png" :alt="$t('common.loading')" />
            </template>
            <template #error>
              <img class="avatar-safe" src="../../../assets/pic/img_error.png" :alt="$t('common.error')" />
            </template>
          </el-image>
        </div>
        <div class="item-right">
          <div class="item-right-box">
            <div class="item-name">
              <span class="item-name-text">{{ itemName(item) }}</span>
              <!-- 故事会话角标：一眼区分剧场会话与普通聊天 -->
              <span v-if="item.kind === 'story'" class="item-story-badge">{{ $t('story.badge') }}</span>
            </div>
            <div class="item-top-right">
              <!-- 未读角标：别的角色回复时只提示，不把页面强行切过去 -->
              <span
                v-if="item.kind === 'chat' && unreadCount(item)"
                class="item-unread"
              >{{ formatUnreadCount(unreadCount(item)) }}</span>
              <div
                v-if="item.kind === 'chat'"
                class="item-pin-btn pointer"
                :class="{ pinned: isPinned(item) }"
                :title="isPinned(item) ? $t('chat.unpin') : $t('chat.pin')"
                @click.stop="clickPin(item)"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 17v5"></path>
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7h1a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1z"></path>
                </svg>
              </div>
              <div class="item-date">{{ itemDate(item) }}</div>
            </div>
          </div>
          <div class="item-right-box">
            <div class="item-message">
              {{ item.kind === 'chat' ? getPreviewText(item.raw) : itemPreview(item) }}
            </div>
            <div class="item-delete-btn" @click.stop="clickItemDelete(item, ix)">
              <span class="item-delete-icon" />
            </div>
          </div>
        </div>
      </div>
      <div class="group-default" v-if="!mergedChats.length">
        <div class="default-img"><img src="@/assets/pic/groupdefault.png" alt="" /></div>
        <div class="default-text">{{ $t('chat.noChatYet') }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { queryCharacter } from '@/utils/api'
import { safeBackNavigate } from '@/utils/navigation-back'
import { logEvent } from '@/utils/logger'
import { clearStorySessions, deleteStorySession, findLatestStorySessionByCharacter, listStorySessions, resolveStoryScope, subscribeStorySessions, updateStorySessionCharacter } from '@/utils/story/storySessionRepository'
import { clearStoryChatHandoff, clearStoryChatRestoreSuppression, suppressStoryChatRestore } from '@/utils/story/storyChatHandoff'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, inject, onActivated, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
const isMobel = useMediaQuery('(max-width: 767px)')
const setStore = settingStore()
const characterStore = useCharacterInfo()
const mainStore = useMainStore()
const { chatArr, pinnedConversationIds, unreadCounts } = storeToRefs(characterStore)
const { user } = storeToRefs(mainStore)
const keyword = ref('') // 搜索关键词
const router = useRouter()
const route = useRoute()
const action = inject('actionDialog')
const { t } = useI18n()

// 角色头像/封面是服务端下发的短时效签名地址（icdn1），过期后加载必然失败。
// 列表头像报错时重新请求角色信息换一套新地址；同一角色只请求一次，
// 聊天条目和故事条目共用同一份请求结果。
const characterMediaRequests = new Map()
// 请求失败或换回来的地址仍然加载失败时，头像会反复触发 @error。
// 同一角色在冷却期内不再重复请求，避免持续失败场景下无限打接口。
const CHARACTER_MEDIA_REFRESH_COOLDOWN_MS = 30 * 1000
const characterMediaRefreshAt = new Map()

const itemCharacterUuid = (item) => (item.kind === 'chat'
  ? (item.raw.info?.uuid || '')
  : (item.raw.characterUuid || item.raw.character?.uuid || ''))

const fetchFreshCharacterMedia = (characterUuid) => {
  if (!characterUuid || !user.value?.user_id) return null
  const lastRefreshAt = characterMediaRefreshAt.get(characterUuid) || 0
  if (Date.now() - lastRefreshAt < CHARACTER_MEDIA_REFRESH_COOLDOWN_MS) return null
  if (!characterMediaRequests.has(characterUuid)) {
    const request = queryCharacter({
      userId: user.value.user_id,
      characterId: [characterUuid]
    })
      .then((res) => (Array.isArray(res) ? res[0] : null))
      .catch((error) => {
        console.error('刷新角色图片地址失败:', error)
        return null
      })
      .finally(() => {
        // 只合并同角色的并发请求；请求结束后释放 key，下一次签名过期才能重新拉取。
        if (characterMediaRequests.get(characterUuid) === request) {
          characterMediaRequests.delete(characterUuid)
        }
        // 无论成功失败都进入冷却：成功但新地址仍加载失败时，避免 error 事件反复打接口。
        characterMediaRefreshAt.set(characterUuid, Date.now())
      })
    characterMediaRequests.set(characterUuid, request)
  }
  return characterMediaRequests.get(characterUuid)
}

// 故事会话的头像取自本地保存的角色快照，换到新地址后要一起写回快照，
// 否则下次打开列表还会拿着过期地址再失败一遍。
const applyStoryCharacterMedia = (session, info) => {
  const current = session.character || {}
  const fresh = {
    ...current,
    avatar: info.avatar || current.avatar,
    cover: info.cover || current.cover,
    webp_cover: info.webp_cover || current.webp_cover,
    thumbnail_cover: info.thumbnail_cover || current.thumbnail_cover
  }
  session.character = fresh
  updateStorySessionCharacter(storyScope.value, session.sessionId, fresh).catch((error) => {
    console.error('保存角色图片地址失败:', error)
  })
}

const handleItemAvatarError = async(item) => {
  const info = await fetchFreshCharacterMedia(itemCharacterUuid(item))
  if (!info) return
  if (item.kind === 'chat') {
    characterStore.updateCharacterImages({
      avatar: info.avatar,
      cover: info.cover
    }, item.raw.init?.conversation)
    return
  }
  // 列表可能在请求期间重建过，按 sessionId 找当前这一条再写入
  const session = storySessions.value.find((entry) => entry.sessionId === item.sessionId)
  if (session) applyStoryCharacterMedia(session, info)
}

const goBack = () => {
  // 手机端浮层模式下，返回箭头只收起列表，不离开聊天页
  if (isMobel.value && setStore.mobileChatGroupOpen) {
    setStore.mobileChatGroupOpen = false
    return
  }
  // 从剧场进入聊天模式时，聊天页 history 的上一页就是 story-scene。
  // 此时不能走 safeBackNavigate：它的 returnTo 优先级会让返回先落到普通聊天，
  // 形成需要点两次才能回到故事聊天的现象。这里直接 back 回剧场。
  const historyState = window.history.state || {}
  const previousPath = typeof historyState.back === 'string' ? historyState.back : ''
  const previousRoute = previousPath ? router.resolve(previousPath) : null
  const previousIsStoryChat = previousRoute?.name === 'story-scene'
    || (
      previousRoute?.name === 'chat'
      && Boolean(previousRoute.query?.storySessionId)
    )
  if (previousIsStoryChat) {
    router.back()
    return
  }
  // 回到进入聊天页之前的页面（搜索页 / 探索页 / 角色页等）；
  // 没有站内历史时兜底到首页。
  safeBackNavigate({ router, route, defaultBasePath: 'home' })
}

const conversationIdOf = (item) => item?.conversation ?? item?.init?.conversation

const isPinned = (item) => {
  return pinnedConversationIds.value.includes(conversationIdOf(item))
}

// 未读回复数（0 表示没有未读）。点开对应会话时由 store 清掉。
const unreadCount = (item) => Number(unreadCounts.value?.[conversationIdOf(item)] || 0)
const formatUnreadCount = (count) => (count > 99 ? '99+' : String(count))

const getPreviewBlocks = (message) => {
  const source = message || {}
  const blocks = Array.isArray(source.greeting_blocks) && source.greeting_blocks.length
    ? source.greeting_blocks
    : null
  if (blocks) return blocks
  return typeof source.content === 'string' ? [{ type: 'text', text: source.content }] : []
}

const getPreviewText = (item) => {
  const message = item.init?.messageNew || item.init?.message || item.init || {}
  return getPreviewBlocks(message)
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
}

const clickPin = (item) => {
  characterStore.togglePinChat(conversationIdOf(item))
}

const chatGroupArr = computed(() => {
  // 先根据搜索关键词过滤
  const filtered = keyword.value.trim()
    ? chatArr.value.filter((role) => {
      if (role.info.name) {
        return role.info.name.toLowerCase().includes(keyword.value.toLowerCase())
      } else {
        return role.info.theme.toLowerCase().includes(keyword.value.toLowerCase())
      }
    })
    : chatArr.value

  // 置顶对话优先渲染，再渲染未置顶的对话
  const pinned = filtered.filter((item) => isPinned(item))
  const unpinned = filtered.filter((item) => !isPinned(item))
  return [...pinned, ...unpinned]
})

// --- 故事会话：从剧场历史仓库读取，每个角色只展示最近一条 ---
const storySessions = ref([])
const storyScope = computed(() => resolveStoryScope(user.value?.user_id))

const setStorySessions = (sessions) => {
  storySessions.value = Array.isArray(sessions) ? [...sessions] : []
}

const loadStorySessions = async() => {
  try {
    setStorySessions(await listStorySessions(storyScope.value))
  } catch (error) {
    console.error('加载故事会话失败:', error)
    storySessions.value = []
  }
}

const matchesKeyword = (text) => String(text || '').toLowerCase().includes(keyword.value.trim().toLowerCase())

const chatItems = computed(() => chatGroupArr.value
  // 聊天模式临时挂进来的剧场会话不算普通聊天：列表里只保留原来的 story 条目
  .filter((item) => !item.isStorySession)
  .map((item) => ({
    kind: 'chat',
    key: `chat:${item.init?.conversation}`,
    conversation: item.init?.conversation,
    updatedAt: Number(item.init?.messageNew?.ts || item.init?.message?.ts || 0),
    raw: item
  })))

const storyItems = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = kw
    ? storySessions.value.filter((session) => matchesKeyword(session.character?.name)
      || matchesKeyword(session.character?.original_name)
      || matchesKeyword(session.lastPreview))
    : storySessions.value
  return list.map((session) => ({
    kind: 'story',
    key: `story:${session.sessionId}`,
    sessionId: session.sessionId,
    updatedAt: Number(session.updatedAt || 0),
    raw: session
  }))
})

// 置顶的普通会话永远在最上面，其余（普通会话 + 故事会话）按时间倒序混排，
// 和截图里「故事会话跟普通聊天按时间穿插」的表现一致。
const mergedChats = computed(() => {
  const pinned = chatItems.value.filter((item) => isPinned(item.raw))
  const rest = [...chatItems.value.filter((item) => !isPinned(item.raw)), ...storyItems.value]
    .sort((a, b) => b.updatedAt - a.updatedAt)
  return [...pinned, ...rest]
})

const itemAvatar = (item) => (item.kind === 'chat'
  ? (item.raw.info.avatar || item.raw.info.cover)
  : (item.raw.character?.avatar || item.raw.character?.cover || item.raw.character?.webp_cover || ''))

const itemName = (item) => (item.kind === 'chat'
  ? (item.raw.info.name || item.raw.info.theme)
  : (item.raw.character?.name || item.raw.character?.original_name || ''))

const itemPreview = (item) => (item.kind === 'chat'
  ? (item.raw.init.messageNew ? item.raw.init.messageNew.content : item.raw.init.message.content)
  : (item.raw.lastPreview || ''))

const itemDate = (item) => (item.kind === 'chat'
  ? dateFormate(item.raw.init.messageNew ? item.raw.init.messageNew.ts : item.raw.init.message.ts)
  : dateFormate(item.raw.updatedAt))

const isActiveItem = (item) => item.kind === 'chat' && item.conversation === characterStore.curConversationId

// 点故事会话＝进入列表里这一条具体的 Story。
// 列表现在按 sessionId 展示所有故事，不能再按角色解析成「最近一次」：
// 否则点旧 Story 会被静默带到现在的新 Story，看起来就像旧聊天记录没了。
const openStorySession = async(item) => {
  let sessionId = String(item.sessionId || '')
  if (!sessionId) {
    try {
      const latest = await findLatestStorySessionByCharacter(storyScope.value, item.raw.characterUuid, item.raw.character?._id)
      sessionId = latest?.sessionId || ''
    } catch (error) {
      console.error('解析最近故事会话失败:', error)
    }
  }
  if (!sessionId) return
  // 从聊天列表进入剧场时重新开始一条界面 2 返回链，最后回到当前聊天入口。
  mainStore.resetStorySceneSessions()
  logEvent('chat_open_story_session', { session_id: sessionId })
  router.push({
    name: 'story-scene',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query: {
      sessionId,
      returnTo: route.fullPath
    }
  })
}

const clickItem = (item) => {
  if (item.kind === 'story') {
    setStore.mobileChatGroupOpen = false
    openStorySession(item)
    return
  }
  clickChat(item.raw)
}

const isActiveChat = (id) => {
  return id === characterStore.curConversationId
}

const dateFormate = (date) => {
  const d = new Date(date)
  const m = d.getMonth() + 1
  const day = d.getDate()
  const hours = d.getHours()
  const minutes = d.getMinutes()

  return `${m < 10 ? '0' + m : m}/${day < 10 ? '0' + day : day} ${
    hours < 10 ? '0' + hours : hours
  }:${minutes < 10 ? '0' + minutes : minutes}`
}

const clearStoryChatRoute = async() => {
  // 切去普通聊天期间先压制 Story 恢复，等路由 query 清完再放开。
  suppressStoryChatRestore()
  clearStoryChatHandoff()
  if (!route.query.storySessionId) return
  const query = { ...route.query }
  delete query.storySessionId
  // returnTo 只用于「聊天 ↔ 剧场」内部的返回链；用户已经明确切到普通聊天，
  // 继续保留会让聊天页返回按钮优先 replace 回聊天页，表现为返回不生效。
  delete query.returnTo
  // 必须等路由真正去掉 storySessionId 再切会话：否则紧接着的 searchChangeChat
  // 会让恢复 watcher 看到旧 query，又把当前会话抢回 Story。
  await router.replace({
    name: 'chat',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query
  }).catch(() => undefined)
}

const refreshChatCharacterOwnerLabel = async(characterId) => {
  const requestCharacterId = String(characterId || '')
  const userId = String(user.value?.user_id || '')
  const requestSeq = ++chatCharacterOwnerRequestSeq
  if (!requestCharacterId || !userId) return

  try {
    const res = await queryCharacter({
      userId,
      characterId: [requestCharacterId]
    })
    if (requestSeq !== chatCharacterOwnerRequestSeq) return
    const info = Array.isArray(res) ? res[0] : null
    if (String(info?.uuid || '') !== requestCharacterId) return
    if (info.user_info && typeof info.user_info === 'object') {
      characterStore.updateCharacterUserInfo(info, requestCharacterId)
    }
  } catch (error) {
    if (requestSeq === chatCharacterOwnerRequestSeq) {
      console.error('获取聊天角色资料失败:', error)
    }
  }
}

let chatCharacterOwnerRequestSeq = 0

const clickChat = async(item) => {
  // 从 Story 聊天切回普通聊天时清掉 Story 的恢复标记和路由参数。
  // 否则浏览器刷新仍会按旧 storySessionId 恢复临时 Story 会话，
  // 覆盖当前普通聊天选择，表现为普通聊天消息消失。
  await clearStoryChatRoute()
  if (isMobel.value) {
    // 浮层模式：先切换会话，再收起浮层，让用户直接看到聊天内容。
    // 如果不在浮层里（独立 /chat-sidebar 页面），则跳到聊天页。
    if (!setStore.mobileChatGroupOpen) {
      router.push('/chat')
    }
    void refreshChatCharacterOwnerLabel(item.info?.uuid)
    characterStore.searchChangeChat(item.init.conversation)
    setStore.mobileChatGroupOpen = false
    return
  }

  if (isActiveChat(item.init.conversation)) return
  void refreshChatCharacterOwnerLabel(item.info?.uuid)
  characterStore.searchChangeChat(item.init.conversation)
}

const confirmDelete = (conversationId) => {
  if (!conversationId) return
  characterStore.removeChat(conversationId)
  if (isMobel.value) {
    setStore.showChatGroup = false
  }
}

const deleteStoryItem = async(sessionId) => {
  if (!sessionId) return
  await deleteStorySession(storyScope.value, sessionId)
  await loadStorySessions()
}

// 删除某条 Story 后要跳到的「下一条 Story」：删除前先记下它当前所在位置，
// 删完列表已重算（被删项不在了），从同一位置向后找最近的一条，找不到再向前找。
const findStorySessionIdNear = (index) => {
  const list = mergedChats.value
  if (index < 0) return ''
  for (let i = index; i < list.length; i += 1) {
    if (list[i].kind === 'story') return list[i].sessionId
  }
  for (let i = Math.min(index, list.length) - 1; i >= 0; i -= 1) {
    if (list[i].kind === 'story') return list[i].sessionId
  }
  return ''
}

// 删除 Story 是异步的，期间列表和路由都可能变化；
// 用锁挡住并发删除，避免两条删除流程互相覆盖或跳到已被删掉的会话。
const deletingStorySessionIds = new Set()

// 直接打开某条 Story 的聊天界面（不是剧场），由聊天页按 query 从故事仓库恢复。
const openStoryChatMode = async(sessionId) => {
  if (!sessionId) return
  clearStoryChatRestoreSuppression()
  setStore.mobileChatGroupOpen = false
  await router.push({
    name: 'chat',
    params: route.params.lang ? { lang: route.params.lang } : {},
    query: { ...route.query, storySessionId: sessionId }
  }).catch(() => undefined)
}

const clickItemDelete = async(item) => {
  if (item.kind === 'story') {
    const sessionId = String(item.sessionId || '')
    if (!sessionId || deletingStorySessionIds.size) return
    deletingStorySessionIds.add(sessionId)
    try {
      const confirmed = await action({
        title: t('common.warning'),
        message: t('story.historyDeleteConfirm'),
        type: 'warn',
        visible: true,
        confirmText: t('common.delete')
      })
      if (!confirmed) return

      // 删的是当前正在看的 Story 时，不能停留在已被删除的聊天界面。
      const wasActiveStory = String(characterStore.chat?.storySessionId || '') === sessionId
        || String(route.query.storySessionId || '') === sessionId
      // 删除前先记下位置：await 期间列表会重算，不能用当时的会话对象再去匹配。
      const storyIndex = mergedChats.value.findIndex(
        entry => entry.kind === 'story' && entry.sessionId === sessionId
      )

      await deleteStoryItem(sessionId)

      if (!wasActiveStory) return
      // 删除完成后从当前列表重新取「同一位置的下一条」，避免并发时跳到已不存在的会话。
      const nextStorySessionId = findStorySessionIdNear(storyIndex)
      if (nextStorySessionId) {
        await openStoryChatMode(nextStorySessionId)
        return
      }
      // 没有下一条 Story：退出已被删除的 Story 聊天，回到普通聊天。
      await clearStoryChatRoute()
      clearStoryChatRestoreSuppression()
      characterStore.deactivateStoryChat()
      return
    } finally {
      deletingStorySessionIds.delete(sessionId)
    }
  }
  const confirmed = await action({
    title: t('common.warning'),
    message: t('chat.deleteOneConfirm'),
    type: 'warn',
    visible: true,
    confirmText: t('common.delete')
  })
  if (confirmed) confirmDelete(item.conversation)
}

const clickClear = async() => {
  // Story 删除期间列表和路由都在变化，此时清空会和删除流程互相覆盖。
  if (deletingStorySessionIds.size) return
  const confirm = await action({
    title: t('common.delete'),
    message: t('chat.deleteAllConfirm'),
    type: 'confuse'
  })
  if (confirm) {
    // 先阻止 chat-content 的 Story 恢复 watcher：清空 chatArr 后它可能仍从旧的
    // storySessionId / handoff 重新挂回当前 Story，会表现为「聊天列表空了，右侧聊天还在」。
    await clearStoryChatRoute()
    characterStore.clearChat()
    // 剧场会话存在本地故事库、不在 chatArr 里，必须单独清空；
    // 否则一键清除后聊天列表仍会显示 STORY 记录。
    try {
      await clearStorySessions(storyScope.value)
      storySessions.value = []
      mainStore.resetStorySceneSessions()
    } catch (error) {
      console.error('清空故事会话失败:', error)
    }
  }
}

let stopStoryHistorySubscription = () => undefined
onMounted(() => {
  loadStorySessions()
  stopStoryHistorySubscription = subscribeStorySessions(storyScope.value, setStorySessions)
})
// 切账号后历史 scope 会变，重新读一次，避免展示上一个账号的剧场会话
watch(() => user.value?.user_id, (value, previous) => {
  if (value === previous) return
  stopStoryHistorySubscription()
  stopStoryHistorySubscription = subscribeStorySessions(storyScope.value, setStorySessions)
  loadStorySessions()
})
// /chat 是 keepAlive 的：从剧场回来时组件不会重建，必须在这里重新读，
// 否则列表里还是旧会话，点进去就和剧场里点的是两回事。
onActivated(loadStorySessions)
// 侧栏每次展开也刷新一次（桌面端开关 / 移动端浮层）
watch(() => setStore.showChatGroup, (open) => { if (open) loadStorySessions() })
watch(() => setStore.mobileChatGroupOpen, (open) => { if (open) loadStorySessions() })

onBeforeUnmount(() => stopStoryHistorySubscription())
</script>

<style lang="scss" scoped>
  .chat-group-container {
    flex-shrink: 0;
    width: 350px;
    height: 100vh;
    background: linear-gradient(to bottom, #332940, #0e031d);
    position: relative;
    z-index: 10;

    .chat-group-title {
      color: #fff;
      font-size: 22px;
      font-weight: 500;
      padding: 20px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      img {
        width: 100%;
        height: 100%;
      }

      .back-arrow {
        width: 20px;
        height: 20px;
      }

      .chat-clear {
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          width: 20px;
          height: 20px;
          margin-left: 25px;
        }
      }

      .left-btn {
        width: 32px;
        height: 32px;
      }
    }

    .chat-search-box {
      padding: 0 20px;
      width: 100%;

      .chat-group-input {
        width: 100%;
        height: 46px;
        background-color: #3b3148;
        display: flex;
        align-items: center;
        padding: 5px 10px;
        border-radius: 8px;

        img {
          width: 24px;
          height: 24px;
        }

        input {
          flex: 1;
          height: 100%;
          border: none;
          background: transparent;
          color: #fff;
        }
      }
    }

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

    .chat-gruop-box {
      width: 100%;
      height: 82%;
      margin-top: 20px;
      overflow-y: auto;
      padding: 0 20px 40px 20px;
      overflow-x: hidden;
      margin-bottom: 5%;

      .chat-group-item {
        width: 100%;
        height: 76px;
        background-color: #3b3148;
        border-radius: 8px;
        padding: 10px;
        display: flex;
        align-items: center;
        margin-bottom: 10px;

        .item-avatar {
          width: 56px;
          min-width: 56px;
          height: 56px;
          border-radius: 50%;
          overflow: hidden;
          margin-right: 10px;
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.04);
          transition: transform 0.25s ease;

          // 悬浮头像：轻微放大（放大的是外层圆形容器，
          // 里面的 el-image 与圆形裁切一起被带大，形状不变）
          @media (hover: hover) {
            &:hover {
              transform: scale(1.1);
              position: relative;
              z-index: 2; // 放大后压住右侧文字，不被盖住
            }
          }

          .el-image,
          .avatar-safe {
            width: 100%;
            height: 100%;
            display: block;
          }

          // el-image 内部渲染的 img 不带 scoped 属性，需要 :deep 才能命中
          :deep(.el-image__inner),
          img {
            width: 100% !important;
            height: 100% !important;
            display: block;
            object-fit: cover;
            // 头像统一贴顶裁切，避免竖版图把头顶裁掉
            object-position: center top;
            border-radius: 50%;
          }
        }

        .item-right {
          flex: 1;
          min-width: 0;
          height: 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;

          .item-right-box {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;

            .item-name {
              display: flex;
              align-items: center;
              gap: 6px;
              min-width: 0;
              max-width: 150px;
              font-weight: 500;
              color: #fff;
              font-size: 18px;

              .item-name-text {
                min-width: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: color 0.2s ease;

                // 悬浮名字文字：变黄（与侧边栏菜单文字的高亮黄一致）
                @media (hover: hover) {
                  &:hover {
                    color: #ffef63;
                  }
                }
              }

              // 故事会话角标：描边胶囊，和普通聊天区分
              .item-story-badge {
                flex: 0 0 auto;
                padding: 1px 8px;
                border: 1px solid rgba(255, 239, 99, 0.55);
                border-radius: 999px;
                background: rgba(255, 239, 99, 0.12);
                color: #ffef63;
                font-size: 11px;
                font-weight: 600;
                letter-spacing: 0.04em;
                line-height: 1.6;
              }
            }

            .item-top-right {
              display: flex;
              align-items: center;
              margin-left: 15px;

              // 未读角标：沿用站内消息红点的颜色，数字超过两位数收成 99+
              .item-unread {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-width: 18px;
                height: 18px;
                padding: 0 5px;
                margin-right: 8px;
                border-radius: 9px;
                background: #ff5935;
                color: #fff;
                font-size: 12px;
                font-weight: 600;
                line-height: 1;
                white-space: nowrap;
              }

              .item-pin-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                color: #b3a6bf;
                margin-right: 10px;

                &:hover {
                  color: #fff;
                }

                &.pinned {
                  color: #ffbd58;
                }
              }

              .item-date {
                color: #b3a6bf;
                font-size: 14px;
                white-space: nowrap;
              }
            }

            .item-message {
              flex: 1;
              min-width: 0;
              color: #b3a6bf;
              font-size: 14px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .item-delete-btn {
              width: 16px;
              height: 16px;

              // 用 PNG 的透明度当形状遮罩、颜色交给 background-color，
              // 这样悬浮时才能直接换色（<img> 的像素颜色改不了）
              .item-delete-icon {
                display: block;
                width: 100%;
                height: 100%;
                background-color: #b3a6bf; // 原图标色 rgb(179,166,191)
                -webkit-mask: url('@/assets/pic/delete-o.png') center / contain no-repeat;
                mask: url('@/assets/pic/delete-o.png') center / contain no-repeat;
                transition: background-color 0.2s ease;
              }

              // 悬浮：图标变黄（与侧边栏菜单文字的高亮黄保持一致）
              @media (hover: hover) {
                &:hover .item-delete-icon {
                  background-color: #ffef63;
                }
              }
            }
          }
        }
      }

      .active {
        background-color: #5f576b;
      }

      // .chat-group-item:hover {
      //   background-color: #5f576b;
      // }

      .group-default {
        width: 100%;
        height: 150px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        margin-top: 50%;

        .default-img {
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            max-width: 100%;
            max-height: 100%;
          }
        }

        .default-text {
          color: #9e9e9e;
          font-size: 13px;
        }
      }
    }
  }

  .chat-group-mobile {
    position: absolute;
    width: 90vw;
    // 浮层要盖住聊天页里的悬浮按钮（它们的 z-index 是 30）
    z-index: 200;
  }

  @media (max-width: 767px) {
    .chat-group-mobile {
      width: 100%;
    }
  }
</style>
