import { enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import i18n, { getPreferredLanguage, resolveSupportedLanguage, setAppLanguage, SUPPORTED_LANGUAGES } from '@/i18n'
import { getDocumentDirection } from '@/i18n/documentLanguage'
import { LAST_INTERNAL_ROUTE_KEY, LAST_STABLE_INTERNAL_ROUTE_KEY, REDIRECT_BACK_ORIGIN_KEY, getBackOriginKey, isSameRoutePath } from '@/utils/navigation-back'
import { logEvent } from '@/utils/logger'
import { ga4DiscardPendingPurchase, ga4FlushPurchase, ga4FlushPurchaseFail, ga4FlushPurchaseCancel } from '@/utils/ga4.ts'
import { persistNewUserOfferPurchase } from '@/utils/newUserOfferState.mjs'
import { refreshNewUserOfferBenefits } from '@/views/NewUserOffers/newUserOfferBenefits.ts'
import { presentGemReward } from '@/views/NewUserOffers/useNewUserOffers.ts'
import {
  clearSubscriptionAttempt,
  promoteSubscriptionAttempt
} from '@/utils/pendingSubscription'
import {
  clearPendingOfferPayment,
  publishOfferPaymentCallback,
  readPendingOfferPayment,
  resolveOfferPaymentCallback
} from '@/utils/newUserOfferPayment.mjs'
import { inject } from 'vue'
import { prefetchStoryFeed } from '@/views/frontend/pages/story/storyFeedPrefetch'
import { createRouter, createWebHistory } from 'vue-router'

const ONLY_PAY_SUCCESS_STATUS = '2'
const ONLY_PAY_FAIL_STATUS = '1'
const ONLY_PAY_CANCEL_STATUS = '3'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/:lang?/home',
    name: 'home',
    beforeEnter: async(to, from, next) => {
      const url = new URL(window.location.href)
      const status = url.searchParams.get('status')
      const checkoutStatus = (url.searchParams.get('checkout_status') || '').toLowerCase()
      const action = inject('actionDialog')
      const mainStore = useMainStore()

      // 新版支付回调：checkout_status=success / failed
      const isCheckoutCallback = !!checkoutStatus
      const isCheckoutSuccess = checkoutStatus === 'success'
      // 旧版 onlypay 回调：status=2
      const isLegacySuccess = status == ONLY_PAY_SUCCESS_STATUS

      const pendingOfferPayment = readPendingOfferPayment(sessionStorage)
      const storeUserId = String(mainStore.user?.user_id ?? '').trim()
      const storedUserId = String(localStorage.getItem('currentUserId') ?? '').trim()
      // 登录切换瞬间两处账号不一致时不能任选其一确认支付，必须按串号拒绝。
      const currentUserId = storeUserId && storedUserId && storeUserId !== storedUserId
        ? ''
        : storeUserId || storedUserId
      const offerPaymentCallback = resolveOfferPaymentCallback({
        searchParams: url.searchParams,
        pending: pendingOfferPayment,
        currentUserId,
        windowName: window.name
      })

      if (offerPaymentCallback.kind === 'new-user-offer') {
        const callbackStatus = isCheckoutCallback ? checkoutStatus : status
        clearPendingOfferPayment(sessionStorage)

        try {
          // 支付回调通常发生在子窗口；用同源 storage 事件通知仍停留在原页面的 presenter。
          publishOfferPaymentCallback(localStorage, {
            attemptId: pendingOfferPayment.attemptId,
            offerId: pendingOfferPayment.offerId,
            productId: pendingOfferPayment.productId,
            outcome: offerPaymentCallback.outcome,
            valid: offerPaymentCallback.valid
          })
        } catch {
          // localStorage 不可用时仍继续处理当前回调页，后端资格会在下次触发时重新读取。
        }

        const newUrl = new URL(window.location.href)
        newUrl.search = ''
        window.history.replaceState({}, '', newUrl.toString())

        if (!offerPaymentCallback.valid) {
          ga4DiscardPendingPurchase()
          console.warn('[NewUserOffers] 支付回调校验失败:', offerPaymentCallback.reason)
        } else if (offerPaymentCallback.outcome === 'success') {
          const { userId, productId, offerId, source, paymentMethod } = pendingOfferPayment
          persistNewUserOfferPurchase(localStorage, { userId, productId, offerId })
          // 阶段 3C：同窗口支付模式下当前页即用户页面，直接展示 Gem Pass 到账反馈；
          // 弹窗模式由 storage 事件在原页面展示，避免回调子窗口与原页面双弹。
          if (offerId === 'sum2' && pendingOfferPayment.target === 'same-window') {
            presentGemReward(pendingOfferPayment)
          }
          logEvent('purchase_success', {
            source: isCheckoutCallback ? 'payment_callback' : 'onlypay_callback',
            status: callbackStatus,
            product: productId,
            offer_id: offerId,
            entry: source,
            payment_method: paymentMethod,
            payment_id: url.searchParams.get('payment_id') || '',
            receipt_id: url.searchParams.get('receipt_id') || ''
          })
          ga4FlushPurchase()

          const refreshPurchaseState = () => Promise.allSettled([
            mainStore.user ? mainStore.updateUser() : mainStore.initUser(),
            refreshNewUserOfferBenefits(userId, { force: true })
          ])
          void refreshPurchaseState()

          setTimeout(async() => {
            try {
              if (action) {
                action({
                  title: i18n.global.t('common.success'),
                  message: i18n.global.t('payment.success'),
                  type: 'success',
                  confirmText: i18n.global.t('common.ok'),
                  visible: true
                })
              }
              await refreshPurchaseState()
            } catch (error) {
              console.log('Action dialog not available:', error)
            }
          }, 3000)
        } else if (offerPaymentCallback.outcome === 'failure') {
          logEvent('purchase_fail', {
            source: isCheckoutCallback ? 'payment_callback' : 'onlypay_callback',
            status: callbackStatus,
            product: pendingOfferPayment.productId,
            offer_id: pendingOfferPayment.offerId
          })
          ga4FlushPurchaseFail()
        } else if (offerPaymentCallback.outcome === 'cancel') {
          logEvent('purchase_cancel', {
            source: isCheckoutCallback ? 'payment_callback' : 'onlypay_callback',
            status: callbackStatus,
            product: pendingOfferPayment.productId,
            offer_id: pendingOfferPayment.offerId
          })
          ga4FlushPurchaseCancel()
        }

        if (
          !offerPaymentCallback.valid
          || offerPaymentCallback.outcome === 'failure'
          || offerPaymentCallback.outcome === 'cancel'
        ) {
          const isCancel = offerPaymentCallback.valid
            && offerPaymentCallback.outcome === 'cancel'
          setTimeout(() => {
            if (!action) return
            action({
              title: i18n.global.t(isCancel ? 'common.cancel' : 'common.fail'),
              message: i18n.global.t(isCancel ? 'payment.cancel' : 'payment.fail'),
              type: isCancel ? 'warn' : 'fail',
              confirmText: i18n.global.t('common.ok'),
              visible: true
            })
          }, 3000)
        }

        next()
        return
      }

      if (isCheckoutSuccess || isLegacySuccess) {
        // 订阅支付成功：先把本地待确认套餐顶上去，userinfo.product 落库后自动对齐
        promoteSubscriptionAttempt(currentUserId)
        logEvent('purchase_success', {
          source: isCheckoutCallback ? 'payment_callback' : 'onlypay_callback',
          status: isCheckoutCallback ? checkoutStatus : status,
          payment_id: url.searchParams.get('payment_id') || '',
          receipt_id: url.searchParams.get('receipt_id') || ''
        })
        ga4FlushPurchase()

        // 清除URL中的所有query参数
        const newUrl = new URL(window.location.href)
        newUrl.search = ''
        window.history.replaceState({}, '', newUrl.toString())

        // 先立即刷新一次用户数据（支付成功页可能比后台通知更快），再延时补一次
        mainStore.updateUser().catch(() => {})

        // 使用setTimeout确保在组件挂载后显示对话框
        setTimeout(async() => {
          try {
            if (action) {
              action({
                title: i18n.global.t('common.success'),
                message: i18n.global.t('payment.success'),
                type: 'success',
                confirmText: i18n.global.t('common.ok'),
                visible: true
              })
            }
            // 延时获取用户的最新砖石数据（也许是因为第三方支付通知后端成功，后端更新数据需要时间）
            await mainStore.updateUser()
          } catch (error) {
            console.log('Action dialog not available:', error)
          }
        }, 3000)
      } else if (status == ONLY_PAY_FAIL_STATUS) {
        clearSubscriptionAttempt(currentUserId)
        logEvent('purchase_fail', {
          source: 'onlypay_callback',
          status
        })
        ga4FlushPurchaseFail()

        const newUrl = new URL(window.location.href)
        newUrl.search = ''
        window.history.replaceState({}, '', newUrl.toString())

        setTimeout(async() => {
          try {
            if (action) {
              action({
                title: i18n.global.t('common.fail'),
                message: i18n.global.t('payment.fail'),
                type: 'fail',
                confirmText: i18n.global.t('common.ok'),
                visible: true
              })
            }
          } catch (error) {
            console.log('Action dialog not available:', error)
          }
        }, 3000)
      } else if (status == ONLY_PAY_CANCEL_STATUS) {
        clearSubscriptionAttempt(currentUserId)
        logEvent('purchase_cancel', {
          source: 'onlypay_callback',
          status
        })
        ga4FlushPurchaseCancel()

        const newUrl = new URL(window.location.href)
        newUrl.search = ''
        window.history.replaceState({}, '', newUrl.toString())

        setTimeout(async() => {
          try {
            if (action) {
              action({
                title: i18n.global.t('common.cancel'),
                message: i18n.global.t('payment.cancel'),
                type: 'warn',
                confirmText: i18n.global.t('common.ok'),
                visible: true
              })
            }
          } catch (error) {
            console.log('Action dialog not available:', error)
          }
        }, 3000)
      }
      next() // 继续正常导航
    },
    component: () => import('@/views/frontend/pages/home/home.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    // 故事流需要缓存：进入剧场再返回时，保留原来的随机角色列表、当前卡片和滚动位置。
    // 返回后重新请求会随机换一批角色，用户会感觉没有回到原来进入剧场的 story。
    path: '/:lang?/story',
    name: 'story',
    component: () => import('@/views/frontend/pages/story/story.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    // 界面 2 由 App.vue 中独立的 KeepAlive(max=3) 管理，这里不能再加入全局 cachedViews。
    path: '/:lang?/story/scene',
    name: 'story-scene',
    component: () => import('@/views/frontend/pages/story/StoryScene.vue'),
    meta: {
      keepAlive: false
    }
  },
  {
    path: '/:lang?/market',
    name: 'market',
    component: () => import('@/views/frontend/pages/home/home.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    // 每个分类单独一个可索引的 URL，便于搜索引擎收录。
    // 例如 /en/category/Anime、/ja/category/Anime
    path: '/:lang?/category/:category',
    name: 'category',
    component: () => import('@/views/frontend/pages/home/home.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    path: '/:lang?/store1',
    name: 'store1',
    component: () => import('@/views/mine/store_new.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    path: '/:lang?/store',
    name: 'store',
    component: () => import('@/views/mine/store_old.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    // 角色详情页。使用 character 语义更准确，也更利于 SEO。
    // 例如 /en/character/{uuid}
    path: '/:lang?/character/:characterId',
    name: 'character',
    component: () => import('@/views/mine/role/role-info.vue'),
    meta: {
      keepAlive: false,
      preserveBackOrigin: true,
      backOriginKey: 'character'
    }
  },
  {
    // 兼容旧路径 /role/:roleId，301 永久重定向到 /character/:characterId，
    // 保留语言前缀，避免已被索引/外链的旧链接 404。
    path: '/:lang?/role/:roleId',
    redirect: (to) => {
      const lang = to.params.lang ? `/${to.params.lang}` : ''
      return `${lang}/character/${to.params.roleId}`
    }
  },
  {
    // 创作者主页。例如 /en/creator/{userId}
    // 从角色主页的「创作者」入口进入，展示该创作者的资料与角色列表。
    path: '/:lang?/creator/:userId',
    name: 'creator',
    component: () => import('@/views/mine/user/creator-info.vue'),
    meta: {
      keepAlive: false,
      preserveBackOrigin: true,
      backOriginKey: 'creator'
    }
  },
  {
    path: '/:lang?/feedback/:userId',
    name: 'feedback',
    component: () => import('@/views/mine/feedback/feedback.vue'),
    meta: {
      keepAlive: false
    }
  },
  {
    path: '/:lang?/chat',
    name: 'chat',
    component: () => import('@/views/frontend/pages/chat/chat.vue'),
    meta: {
      keepAlive: true
    },
    // ?characterSku=7749ddec-01f3-4b29-8447-e5d2b9730163&characterId=7749ddec-01f3-4b29-8447-e5d2b9730163
    beforeEnter: async(to, from, next) => {
      if (to.query.character) {
        const characterStore = useCharacterInfo()
        const tempCharacter = createCharacterFormQuerySearch(to.query.character, to.query.character)
        await enterCharacterChatPage(tempCharacter, characterStore.chatArr)
      }
      next()
    }
  },
  {
    path: '/:lang?/chat-sidebar',
    name: 'chat-sidebar',
    component: () => import('@/views/frontend/layouts/chat-sidebar.vue'),
    meta: {
      keepAlive: false
    },
    beforeEnter: async(to, from, next) => {
      if (to.query.character) {
        const characterStore = useCharacterInfo()
        const tempCharacter = createCharacterFormQuerySearch(to.query.character, to.query.character)
        await enterCharacterChatPage(tempCharacter, characterStore.chatArr)
      }
      next()
    }
  },
  {
    path: '/:lang?/create',
    name: 'create',
    component: () => import('@/views/frontend/pages/create/create.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    path: '/:lang?/create-center',
    name: 'create-center',
    component: () => import('@/views/frontend/pages/create/create-center.vue'),
    meta: {
      keepAlive: false,
      transientBackOrigin: true
    }
  },
  {
    path: '/:lang?/create-clone',
    name: 'create-clone',
    component: () => import('@/views/frontend/pages/create/create-clone.vue'),
    meta: {
      keepAlive: false,
      transientBackOrigin: true
    }
  },
  {
    path: '/:lang?/search',
    name: 'search',
    component: () => import('@/views/mine/search/search.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    path: '/:lang?/aboutus/:type',
    name: 'aboutus-type',
    component: () => import('@/views/mine/aboutus/aboutus.vue'),
    meta: {
      keepAlive: true
    }
  },
  {
    path: '/:lang?/ai-creation',
    component: () => import('@/views/frontend/pages/ai-creation/AiCreationLayout.vue'),
    redirect: to => ({
      name: 'ai-creation-image',
      params: { lang: to.params.lang }
    }),
    children: [
      {
        path: 'image',
        name: 'ai-creation-image',
        component: () => import('@/views/frontend/pages/ai-creation/AiImageWorkspace.vue')
      },
      {
        path: 'video',
        name: 'ai-creation-video',
        component: () => import('@/views/frontend/pages/ai-creation/AiVideoWorkspace.vue')
      },
      {
        path: 'history',
        name: 'ai-creation-history',
        component: () => import('@/views/frontend/pages/ai-creation/AiCreationHistory.vue')
      }
    ]
  },
  {
    path: '/:lang(en|ar|de|fr|hi|ja|zh-Hant|es|pt-BR|it|ru)',
    redirect: to => {
      const normalized = resolveSupportedLanguage(to.params.lang) || getPreferredLanguage()
      return `/${normalized}/home`
    }
  }
]

export const router = createRouter({
  // history: createWebHistory('/aichat'),
  history: createWebHistory(),
  linkActiveClass: 'active',
  routes,
  scrollBehavior(to, from, savedPosition) {
    // 聊天页是全视口布局，不恢复文档滚动位置，否则 Safari 收起地址栏后可能裁掉顶部。
    if (to.name === 'chat') {
      return { top: 0, left: 0, behavior: 'auto' }
    }

    if (savedPosition) {
      return savedPosition // 从缓存恢复滚动位置
    }

    // 编程式导航时使用手动保存的位置
    const manualPos = scrollPositions[to.fullPath]
    return manualPos ? { ...manualPos, behavior: 'auto' } : { top: 0 }
  }
})

// 全局存储滚动位置
const scrollPositions = {}

// 兼容旧 hash 链接中的 query，例如：#/home?userId=xxx
const getHashQueryParam = (hash, key) => {
  if (typeof hash !== 'string' || !hash.includes('?')) return ''
  const query = hash.slice(hash.indexOf('?') + 1)
  const params = new URLSearchParams(query)
  const value = params.get(key)
  return typeof value === 'string' ? value : ''
}

// 从 hash 路由片段中移除指定 query 参数。
// 例如：#/home?userId=xxx&foo=1 -> #/home?foo=1
const removeHashQueryParam = (hash, key) => {
  if (typeof hash !== 'string' || !hash.includes('?')) return hash || ''
  const [base, query = ''] = hash.split('?')
  const params = new URLSearchParams(query)
  params.delete(key)
  const rest = params.toString()
  return rest ? `${base}?${rest}` : base
}

// router.js
router.beforeEach(async(to, from, next) => {
  // Vue Router 的 redirect 内部使用 replace，导致浏览器历史中跳过 redirect 来源页面。
  // 在 redirect 发生前将目标路径存入 sessionStorage，供 safeBackNavigate 作为返回目标。
  const lastMatched = to.matched[to.matched.length - 1]
  const matchedRedirect = lastMatched?.redirect
  if (matchedRedirect) {
    const redirectTarget = typeof matchedRedirect === 'function'
      ? matchedRedirect(to)
      : matchedRedirect
    const targetPath = typeof redirectTarget === 'string'
      ? redirectTarget
      : redirectTarget?.name
        ? router.resolve(redirectTarget).path
        : ''
    if (targetPath && targetPath !== to.path) {
      sessionStorage.setItem(REDIRECT_BACK_ORIGIN_KEY, to.fullPath)
    }
  }

  const mainStore = useMainStore()
  const rawRouteLang = typeof to.params.lang === 'string' ? to.params.lang : ''
  if (to.name === 'story') {
    // 直接刷新 Story 时没有菜单 hover 事件，先预热路由 chunk；
    // 首屏数据在语言设置完成后再启动，避免拿到上一语言的文案。
    void import('@/views/frontend/pages/story/story.vue')
  }
  const normalizedRouteLang = rawRouteLang ? resolveSupportedLanguage(rawRouteLang) : ''
  const preferredLanguage = getPreferredLanguage()

  // 未匹配任何路由的路径必须最先处理，否则会陷入无限重定向：
  // to.params.lang 只在路由匹配成功时才有值，所以对一个不存在的路径，
  // 即使它字面上以 /en 开头，rawRouteLang 也是空字符串。
  // 若先走下面的补语言前缀逻辑，就会给它再拼一次前缀：
  //   /en/app/ → /en/en/app/ → /en/en/en/app/ → … 无限循环，页面永远空白。
  if (!to.matched.length) {
    next(`/${preferredLanguage}/home`) // 未匹配则跳转至Home
    return
  }

  // from 是初始路由（matched 为空）＝ 这是进站后的第一次导航：
  // 此时补语言前缀用 replace，避免历史里留下一条「没有语言前缀、进来又会被重定向」的记录。
  //
  // app 内部的跳转必须用 push。侧边栏、Get Pro 等入口推的都是不带语言前缀的路径
  // （如 '/store1'、'/chat'），它们都要走下面的分支补前缀 —— 若这里仍用 replace，
  // 被替换掉的是「当前那一页」的历史记录，表现为：点进商店后按浏览器后退直接跳出站点。
  const isFirstNavigation = from.matched.length === 0

  if (!rawRouteLang && to.path !== '/') {
    next({
      path: `/${preferredLanguage}${to.path}`,
      query: to.query,
      hash: to.hash,
      replace: isFirstNavigation
    })
    return
  }

  if (rawRouteLang && !normalizedRouteLang) {
    const pathWithoutLang = to.path.replace(`/${rawRouteLang}`, '') || '/home'
    next({
      path: `/${preferredLanguage}${pathWithoutLang}`,
      query: to.query,
      hash: to.hash,
      replace: isFirstNavigation
    })
    return
  }

  if (rawRouteLang && rawRouteLang !== normalizedRouteLang) {
    const canonicalPath = to.path.replace(`/${rawRouteLang}`, `/${normalizedRouteLang}`)
    next({
      path: canonicalPath,
      query: to.query,
      hash: to.hash,
      replace: isFirstNavigation
    })
    return
  }

  if (rawRouteLang && SUPPORTED_LANGUAGES.includes(normalizedRouteLang)) {
    setAppLanguage(normalizedRouteLang)
    localStorage.setItem('lang', normalizedRouteLang)
  }

  if (to.name === 'story') {
    const userId = localStorage.getItem('currentUserId') || ''
    void prefetchStoryFeed(userId)
  }

  const queryUserId = typeof to.query.userId === 'string' ? to.query.userId : ''
  const hashUserId = getHashQueryParam(to.hash, 'userId')
  const effectiveUserId = queryUserId || hashUserId

  if (effectiveUserId) {
    await mainStore.loginUser(effectiveUserId)
    if (mainStore.user?.user_id) {
      if (to.name === 'story') void mainStore.queryUserHistory()
      else await mainStore.queryUserHistory()
    }

    // userId 仅用于一次性登录，消费后立即从 URL 清除，避免后续 logout 后被再次自动登录。
    const nextQuery = { ...to.query }
    delete nextQuery.userId
    const cleanedHash = removeHashQueryParam(to.hash, 'userId')

    if (Object.keys(nextQuery).length !== Object.keys(to.query).length || cleanedHash !== to.hash) {
      next({
        path: to.path,
        query: nextQuery,
        hash: cleanedHash,
        replace: true
      })
      return
    }
  } else if (!mainStore.user) {
    await mainStore.initUser()
    if (mainStore.user?.user_id) {
      if (to.name === 'story') void mainStore.queryUserHistory()
      else await mainStore.queryUserHistory()
    }
  }

  next()
})

// 监听路由变化记录位置
router.afterEach((to, from) => {
  if (
    typeof window !== 'undefined'
    && from?.matched?.length
    && from.fullPath
    && from.fullPath !== to.fullPath
  ) {
    // from 页面是通过 returnTo 跳转过来的，现在回到了 returnTo 指向的页面：
    // 说明这是一次「返回」操作，不应该把 from 页面记录成 last route，
    // 否则返回目标页再次点返回又会跳回 from 页面，形成死循环。
    const returnTo = typeof from.query?.returnTo === 'string' ? from.query.returnTo : ''
    if (returnTo) {
      const returnToPath = returnTo.split('?')[0].split('#')[0]
      if (to.path === returnToPath) return
    }

    sessionStorage.setItem(LAST_INTERNAL_ROUTE_KEY, from.fullPath)

    if (!from.meta?.transientBackOrigin) {
      sessionStorage.setItem(LAST_STABLE_INTERNAL_ROUTE_KEY, from.fullPath)
    }

    if (to.meta?.preserveBackOrigin && !from.meta?.transientBackOrigin) {
      const backOriginKey = String(to.meta.backOriginKey || to.name || '')
      // 这次要去的页面正好是当前记着的「来源页」（如个人中心 → 某个用户主页 → 返回
      // 个人中心）：说明这是一次「回到来源页」，不能把刚离开的那个同类型页面记成新的来源，
      // 否则这个页面的返回按钮会又跳回它，来回形成死循环。
      const recordedOrigin = backOriginKey
        ? sessionStorage.getItem(getBackOriginKey(backOriginKey)) || ''
        : ''
      if (backOriginKey && !isSameRoutePath(to.fullPath, recordedOrigin)) {
        sessionStorage.setItem(getBackOriginKey(backOriginKey), from.fullPath)
      }
    }
  }

  if (from.meta.keepAlive) {
    scrollPositions[from.fullPath] = {
      top: document.documentElement.scrollTop,
      left: document.documentElement.scrollLeft
    }
  }

  // 离开chat页面时清空灵感回复
  if (from.name === 'chat' && to.name !== 'chat') {
    const characterStore = useCharacterInfo()
    characterStore.clearAllInspiration?.()
  }

  // Update <html lang> so crawlers and screen readers see the correct language
  const routeLang = typeof to.params.lang === 'string' ? to.params.lang : 'en'
  document.documentElement.lang = routeLang || 'en'
  document.documentElement.dir = getDocumentDirection(routeLang)
})

// 局部方法
const createCharacterFormQuerySearch = (sku, uuid) => {
  return {
    sku,
    uuid,
    isMini: true
  }
}
