import { getRandomCharacters } from '@/utils/api'
import { consumePrefetchedStoryFeed, resolveStoryUserId } from './storyFeedPrefetch'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

// 滚动停止多久之后才换播放的视频。快速甩动时 scroll 事件会连着来，
// 立即跟随会导致一路启停三四个 video（又卡又费流量），停稳再切。
const SCROLL_SETTLE_MS = 120

// 鼠标拖拽的启动阈值，低于这个位移不算拖动（避免轻微抖动吞掉点击）
const DRAG_SLOP_PX = 8

// 拖拽松手后，等吸附还原的上限时长（scrollend 的兜底）
const SNAP_RESTORE_FALLBACK_MS = 700

/**
 * 故事页（竖屏视频流）的数据 + 滚动手势。
 *
 * 只负责「有哪些角色 / 当前在第几个 / 怎么翻页 / 拖拽手势」，
 * 视频元素的播放与清理交给每个卡片自己（StoryFeedItem.vue）。
 */
export const useStoryFeed = () => {
  const mainStore = useMainStore()
  const { user } = storeToRefs(mainStore)

  const feedRef = ref(null)
  const characters = ref([])
  const status = ref('loading') // loading | ready | empty | error
  const hasMore = ref(true)
  // 已有内容之后翻页失败：不弹全局错误（那会把用户卡在视频上），
  // 只在末尾插一行重试
  const tailError = ref(false)
  const isLoadingMore = ref(false)

  // windowIndex 决定哪几张卡片挂 <video>（最多当前 ±2），要跟手、即时更新；
  // playIndex 决定播哪一个，延后到滚动停稳。窗口内当前及下一张会主动预加载。
  const windowIndex = ref(0)
  const playIndex = ref(0)
  const isMuted = ref(true)
  // KeepAlive 切换时不要依赖浏览器是否恢复 scrollTop；显式保存当前卡片。
  const savedFeedIndex = ref(0)
  const savedFeedScrollTop = ref(0)

  let page = 0
  let fetching = false
  let emptyStreak = 0
  let rafId = 0
  let settleTimer = 0
  const seenIds = new Set()
  // 重新进入 Story 时用：新一批数据到达后整体替换列表，而不是在旧列表上追加。
  let replaceOnNextFetch = false

  const fetchNext = async() => {
    if (fetching || !hasMore.value) return
    fetching = true
    isLoadingMore.value = page > 0

    const nextPage = page + 1
    try {
      const storyUserId = resolveStoryUserId(user.value?.user_id)
      const prefetched = nextPage === 1
        ? consumePrefetchedStoryFeed(storyUserId)
        : null
      let res = prefetched
        ? await prefetched
        : await getRandomCharacters(
          { userId: storyUserId || undefined, page: nextPage },
          // silent：失败由页面自己给内联重试。全局弹窗没有重试入口，
          // 在满屏视频上弹出来等于把用户堵死。
          { silent: true }
        )

      if (!res && prefetched) {
        res = await getRandomCharacters(
          { userId: storyUserId || undefined, page: nextPage },
          { silent: true }
        )
      }
      if (!res) throw new Error('Story feed response is empty')

      const list = Array.isArray(res?.data) ? res.data : []
      const returnCharacter = page === 0 ? mainStore.consumeStoryReturnCharacter() : null
      const excludedCharacterId = page === 0 ? mainStore.consumeStoryReturnExcludedCharacter() : ''
      const returnCharacterId = String(returnCharacter?.uuid || returnCharacter?._id || '')
      const fresh = list.filter((item) => {
        const id = item?._id || item?.uuid
        if (!id || seenIds.has(id)) return false
        if (excludedCharacterId && String(item.uuid || item._id) === excludedCharacterId) return false
        // 返回角色固定插在首位，接口随机结果里重复的那份不要再追加。
        if (returnCharacterId && String(item.uuid || item._id) === returnCharacterId) return false
        return true
      })
      if (returnCharacterId && !seenIds.has(returnCharacterId)) {
        fresh.unshift(returnCharacter)
      }
      fresh.forEach((item) => seenIds.add(item?._id || item?.uuid))
      if (replaceOnNextFetch) {
        // 重新进入 Story 换一批：旧列表一直保留到这一刻再整体替换，
        // 卡片和「開始你的故事」按钮就不会先消失、再出现（看起来像闪一下）。
        replaceOnNextFetch = false
        characters.value = fresh
        windowIndex.value = 0
        playIndex.value = 0
        savedFeedIndex.value = 0
        savedFeedScrollTop.value = 0
        await nextTick()
        if (feedRef.value) feedRef.value.scrollTop = 0
      } else {
        characters.value.push(...fresh)
      }

      page = nextPage
      hasMore.value = Boolean(res?.has_more)

      // 接口叫 randomCharacters，跨页重复是预期行为，不是异常。
      // 连续两页整页都被去重掉就判定到底：否则 has_more 一直为 true 时，
      // 用户一直往下滑会无限发请求。
      emptyStreak = fresh.length === 0 ? emptyStreak + 1 : 0
      if (emptyStreak >= 2) hasMore.value = false

      status.value = characters.value.length ? 'ready' : 'empty'
    } catch (error) {
      console.error('获取故事数据失败:', error)
      if (characters.value.length) {
        tailError.value = true
      } else {
        status.value = 'error'
      }
    } finally {
      fetching = false
      isLoadingMore.value = false
    }
  }

  const retry = () => {
    tailError.value = false
    status.value = characters.value.length ? 'ready' : 'loading'
    fetchNext()
  }

  // 仅由用户主动刷新时调用；KeepAlive 返回 Story 时复用原列表和当前位置。
  const refresh = async() => {
    if (fetching) return
    const hadContent = characters.value.length > 0
    page = 0
    hasMore.value = true
    tailError.value = false
    emptyStreak = 0
    seenIds.clear()
    if (hadContent) {
      // 已经有内容：先让旧列表继续显示，新数据到了再整体替换并归零位置。
      // 立刻清空的话，重新进入 Story 会黑一下/闪一下（卡片和开始按钮都消失约一秒）。
      replaceOnNextFetch = true
    } else {
      replaceOnNextFetch = false
      status.value = 'loading'
      characters.value = []
      windowIndex.value = 0
      playIndex.value = 0
      savedFeedIndex.value = 0
      savedFeedScrollTop.value = 0
      if (feedRef.value) feedRef.value.scrollTop = 0
    }
    await fetchNext()
  }

  const syncIndex = () => {
    rafId = 0
    const el = feedRef.value
    if (!el || !characters.value.length) return

    const height = el.clientHeight || 1
    const maxIndex = Math.max(characters.value.length - 1, 0)
    // 卡片高度恰好等于容器高度，所以这个除法是精确的，不需要 IntersectionObserver
    const next = Math.min(Math.max(Math.round(el.scrollTop / height), 0), maxIndex)

    if (next !== windowIndex.value) windowIndex.value = next
    savedFeedIndex.value = next
    savedFeedScrollTop.value = next * height

    clearTimeout(settleTimer)
    settleTimer = window.setTimeout(() => {
      playIndex.value = next
    }, SCROLL_SETTLE_MS)

    // 提前三张开始拉下一页：卡片只挂 ±2 个 video，余量更充足
    if (!tailError.value && hasMore.value && next >= characters.value.length - 3) {
      fetchNext()
    }
  }

  const onScroll = () => {
    if (rafId) return
    rafId = requestAnimationFrame(syncIndex)
  }

  const rememberCurrentPosition = () => {
    const element = feedRef.value
    if (!element) return
    const height = element.clientHeight
    // 页面切到隐藏状态时 clientHeight 可能暂时为 0；不能用这个无效尺寸覆盖上一次有效位置。
    if (!height) return
    const index = Math.min(
      Math.max(Math.round(element.scrollTop / height), 0),
      Math.max(characters.value.length - 1, 0)
    )
    savedFeedIndex.value = index
    savedFeedScrollTop.value = index * height
    windowIndex.value = index
    playIndex.value = index
  }

  const restoreCurrentPosition = () => {
    const element = feedRef.value
    if (!element || !characters.value.length) return
    const height = element.clientHeight
    if (!height) return
    const maxIndex = Math.max(characters.value.length - 1, 0)
    const index = Math.min(Math.max(savedFeedIndex.value, 0), maxIndex)
    const top = index * height
    savedFeedIndex.value = index
    savedFeedScrollTop.value = top
    windowIndex.value = index
    playIndex.value = index
    element.scrollTop = top
  }

  const restorePositionForCharacter = (characterId) => {
    if (!characterId || !characters.value.length) return false
    const element = feedRef.value
    const height = element?.clientHeight
    if (!height) return false
    const index = characters.value.findIndex((item) =>
      String(item?.uuid || item?._id || '') === String(characterId)
    )
    if (index < 0) return false
    savedFeedIndex.value = index
    savedFeedScrollTop.value = index * height
    windowIndex.value = index
    playIndex.value = index
    if (feedRef.value) feedRef.value.scrollTop = savedFeedScrollTop.value
    return true
  }

  const selectIndex = (characterId) => {
    if (!characterId || !characters.value.length) return false
    const element = feedRef.value
    const height = element?.clientHeight
    if (!height) return false

    const index = characters.value.findIndex((item) =>
      String(item?.uuid || item?._id || '') === String(characterId)
    )
    if (index < 0) return false

    element.scrollTo({ top: index * height, behavior: 'smooth' })
    return true
  }

  // --- 桌面端鼠标按住拖动 ---
  // 滚轮/触控板是原生能力，鼠标「按住拖」没有原生等价物，这里补一个。
  // 只认 pointerType === 'mouse'，触屏一律交给原生滚动（原生的惯性、回弹、
  // 被系统弹窗打断后的恢复都比手写好）。
  let drag = null

  const onPointerDown = (event) => {
    const el = feedRef.value
    if (!el || event.pointerType !== 'mouse' || event.button !== 0) return
    // 让胶囊按钮之类的可点元素保持可点
    if (event.target?.closest?.('button, a, [data-no-drag]')) return

    drag = { id: event.pointerId, y: event.clientY, top: el.scrollTop, moved: false }
    // 必须临时关掉吸附：mandatory 生效时给 scrollTop 赋值会被引擎立刻吸回去，
    // 表现就是拖动一卡一卡。松手前再还原，然后才发起吸附滚动。
    el.style.scrollSnapType = 'none'
    try {
      el.setPointerCapture(event.pointerId)
    } catch {
      // 忽略：拿不到捕获时拖动会在指针离开容器时中断，不影响其余行为
    }
  }

  const onPointerMove = (event) => {
    const el = feedRef.value
    if (!drag || !el || event.pointerId !== drag.id) return

    const dy = event.clientY - drag.y
    if (!drag.moved && Math.abs(dy) < DRAG_SLOP_PX) return

    drag.moved = true
    el.scrollTop = drag.top - dy
  }

  // 恢复吸附必须等这次滚动落定。提前恢复的话，浏览器会按拖动中的中间位置
  // （通常正好在两屏之间）重新吸附，顺手把刚发起的平滑滚动取消掉，
  // 结果就是松手后原地不动。
  const restoreSnapAfterScroll = (el) => {
    let fallback = 0
    const restore = () => {
      el.removeEventListener('scrollend', restore)
      clearTimeout(fallback)
      el.style.scrollSnapType = ''
    }
    el.addEventListener('scrollend', restore)
    // scrollend 在个别老浏览器上还没有，兜底总得把吸附还回去
    fallback = window.setTimeout(restore, SNAP_RESTORE_FALLBACK_MS)
  }

  const onPointerUp = (event) => {
    const el = feedRef.value
    if (!drag || !el || event.pointerId !== drag.id) return

    const { moved, id } = drag
    drag = null

    try {
      el.releasePointerCapture(id)
    } catch {
      // 忽略
    }

    if (!moved) {
      el.style.scrollSnapType = ''
      return
    }

    const height = el.clientHeight || 1
    // 夹到最后一屏，否则末尾会被拖进空白区
    const maxIndex = Math.max(characters.value.length - 1, 0)
    const target = Math.min(Math.max(Math.round(el.scrollTop / height), 0), maxIndex)
    const top = target * height

    if (top === el.scrollTop) {
      el.style.scrollSnapType = ''
      return
    }

    el.scrollTo({ top, behavior: 'smooth' })
    restoreSnapAfterScroll(el)
  }

  const onRailScroll = (event) => {
    const element = event?.currentTarget
    if (!element || fetching || !hasMore.value || tailError.value) return

    const remaining = element.scrollHeight - element.scrollTop - element.clientHeight
    if (remaining <= element.clientHeight * 2) fetchNext()
  }

  const toggleMute = () => {
    isMuted.value = !isMuted.value
  }

  onMounted(fetchNext)

  onBeforeUnmount(() => {
    if (rafId) cancelAnimationFrame(rafId)
    clearTimeout(settleTimer)
    rafId = 0
    settleTimer = 0
  })

  return {
    feedRef,
    characters,
    status,
    hasMore,
    tailError,
    isLoadingMore,
    windowIndex,
    playIndex,
    isMuted,
    savedFeedIndex,
    rememberCurrentPosition,
    restoreCurrentPosition,
    restorePositionForCharacter,
    selectIndex,
    fetchNext,
    retry,
    refresh,
    onScroll,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    toggleMute,
    onRailScroll
  }
}
