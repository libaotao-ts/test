<script setup lang="ts">
import userAvatar from '@/assets/pic/user_avatar.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { onClickOutside, useDateFormat, useFileDialog, useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useCharacterInfo } from "@/store/info/index.ts"
import type { CharacterInfoStore } from "@/store/info/index.ts"
import AppLanguageDialog from '@/views/mine/language/app-language-dialog.vue'
import ImgCorpper from '@/components/mine/img-corpper.vue'
import { updateUserInfo } from '@/utils/api'
import { getCachedTaskList, getFixedSocialTasks, markSocialTaskVisited, preloadTaskList } from '@/utils/taskListCache'
import { base64ToFile } from '@/utils/global'
import { getStorePath, isStoreRoute } from '@/utils/storeEntry'
import { resolveTieredPlanParts } from '@/utils/subscriptionPlans'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { ElLoading, ElMessage } from 'element-plus'

useSetFontSize()

const mainStore = useMainStore()
const setStore = settingStore()
const characterStore: CharacterInfoStore = useCharacterInfo()

const { gemHistory } = storeToRefs(mainStore)
const router = useRouter()
const route = useRoute()
const { t } = useI18n()
// const emit = defineEmits(['callParentLogin']);
const isBelow = useMediaQuery('(max-width: 767px)')

const emit = defineEmits(['showSideMenu'])
const user = computed(() => mainStore.$state.user)
const isLoggedIn = computed(() => {
  if (typeof window === 'undefined') {
    return false
  }
  return Boolean(localStorage.getItem('currentUserId'))
})
const showLanguageDialog = ref(false)

// 顶栏两个下拉（铃铛的钻石明细 / 头像菜单）由 Vue 自己控制，不走 Bootstrap 的
// data-bs-toggle="dropdown"。
// 原因：Bootstrap 把「展开中 / 正在过渡」这些内部状态挂在元素上，而顶栏是每个页面
// 各渲染一份、页面又被 keep-alive 整棵 DOM 移进移出（deactivate 时移到游离节点、
// activate 时移回来），状态很容易和真实的 .show 类脱节 —— 表现就是鼠标悬浮高亮正常
// （说明点击落到了图标上）、但点下去打不开，再点一次才开。
// 只用 Bootstrap 的 .dropdown-menu / .show 两个 class 保留原样式，交互全在 Vue 里。
const infoMenuRef = ref(null)
const profileMenuRef = ref(null)
const infoMenuOpen = ref(false)
const profileMenuOpen = ref(false)

// 社媒链接（导航栏搜索按钮左侧）
const socialMenuRef = ref(null)
const socialMenuOpen = ref(false)

// 顶部社交入口固定显示五个平台。taskList / IndexedDB 有最新链接时优先使用，
// 某个平台没有缓存链接时回退到旧版默认地址，避免顶部入口因任务完成而消失。
const DEFAULT_SOCIAL_LINKS = [
  { name: 'x', label: 'X', url: 'https://x.com/emarachat' },
  { name: 'youtube', label: 'YouTube Shorts', url: 'https://www.youtube.com/@EmaraChatOfficial' },
  { name: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/emarachat/' },
  { name: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@emarachat' },
  { name: 'discord', label: 'Discord', url: 'https://discord.gg/BN7ACKsj7j' }
]
const socialLinks = ref([])
const applySocialTasks = async(payload) => {
  const cachedTasks = await getFixedSocialTasks(payload, user.value?.user_id)
  const linksByName = new Map(cachedTasks.map((task) => [
    String(task.icon || '').replace(/^social_/, '').toLowerCase(),
    {
      name: String(task.icon || '').replace(/^social_/, '').toLowerCase(),
      label: task.title || '',
      url: task.url || ''
    }
  ]))

  socialLinks.value = DEFAULT_SOCIAL_LINKS.map((fallback) => ({
    ...fallback,
    ...(linksByName.get(fallback.name)?.url ? linksByName.get(fallback.name) : {})
  }))
}

const toggleSocialMenu = () => {
  socialMenuOpen.value = !socialMenuOpen.value
}

// 钻石明细：展开的那一刻才去拉流水。
// 放在这里而不是「生成后」触发，是因为生成扣费走的是另一条链（userinfo 刷新余额），
// 流水要靠「user 对象被换掉」间接触发，链路很脆（实测抓包里根本看不到 userHistory 请求）。
// 挂在展开动作上则不依赖任何别的东西：用户要看的时候，数据一定是最新的。
const gemHistoryLoading = ref(false)

const toggleInfoMenu = () => {
  profileMenuOpen.value = false
  infoMenuOpen.value = !infoMenuOpen.value
  if (!infoMenuOpen.value) return
  // 展开时是现拉的，没有预取，所以要有加载态兜住这段时间，
  // 否则会先闪一下「暂无通知」再跳出记录。
  gemHistoryLoading.value = true
  Promise.resolve(mainStore.queryUserHistory())
    .finally(() => { gemHistoryLoading.value = false })
}
const toggleProfileMenu = () => {
  infoMenuOpen.value = false
  profileMenuOpen.value = !profileMenuOpen.value
}

// 商店有两个页面（旧的 /store 与新的 /store1），由 userinfo 的 use_old_subscription 决定，
// 统一走 getStorePath()，别在这里写死路径（goStore 见文件下方）

onClickOutside(infoMenuRef, () => { infoMenuOpen.value = false })
onClickOutside(profileMenuRef, () => { profileMenuOpen.value = false })
onClickOutside(socialMenuRef, () => { socialMenuOpen.value = false })

onMounted(async() => {
  await mainStore.$hydrate()
  const userId = user.value?.user_id
  const cached = getCachedTaskList(userId)
  if (cached) await applySocialTasks(cached)
  try {
    await applySocialTasks(await preloadTaskList(userId))
  } catch (error) {
    console.warn('加载社交任务链接失败:', error)
  }
})

// 曾经这里挂着一个 watch(user)：每次 user 对象被换掉（生成后刷余额、登录等）就拉一次流水。
// 已移除：它让「生成一次图片」顺带打一个 userHistory 请求，用户不希望有这种隐式调用；
// 而且它并不可靠（实测抓包里没看到该请求）。改成展开钻石明细时按需拉取，见上面的 toggleInfoMenu。

// function callParent() {
//     settingStore().showLogin = true;
// }

// 处理时间戳
const formatDate = (timestamp) => {
  return useDateFormat(new Date(timestamp), 'YYYY-MM-DD HH:mm:ss')
}

// 退出登录
const logOut = async() => {
  await mainStore.logOutUser()
  await characterStore.clearData()
  setStore.showLogin = false
}

const PRODUCT_PLAN_I18N_KEYS: Record<string, string> = {
  sum3: 'newUserOffers.weeklyPro',
  trial_week: 'newUserOffers.weeklyPro',
  weekly: 'newUserOffers.weeklyPro',
  monthly: 'store.setmeal.monthly',
  semiannually: 'store.setmeal.semiannually',
  yearly: 'store.setmeal.yearly'
}

// 订阅产品 ID（如 com.aismart.webchat.monthly → monthly）
const productId = computed(() =>
  String(user.value?.product || '').trim().toLowerCase().split('.').pop() || ''
)
// 计划名的多语言 key：翻译放到模板里做，切换语言时会跟着一起重新渲染
const productPlanKey = computed(() => PRODUCT_PLAN_I18N_KEYS[productId.value] || '')
// 没有对应 key 的产品回退成产品名（无法翻译）
const productPlanFallback = computed(() =>
  productId.value ? productId.value[0].toUpperCase() + productId.value.slice(1) : ''
)

// 已订阅方案名：优先按新版两段式 product 的档位 + 周期本地化展示；
// 旧版产品（com.aismart.webchat.monthly）按旧映射展示。
// 不再直接使用远程 setmeal 的 name/_name（如 BasicWeeklySetmeal / MonthSetmeal）。
const remotePlanName = computed(() => {
  const parts = resolveTieredPlanParts(user.value?.product)
  if (!parts) return ''
  return `${t(`store.plan.tier.${parts.tier}`)} ${t(`store.plan.period.${parts.period}`)}`
})

const openLanguageDialog = () => {
  showLanguageDialog.value = true
}

/**
 * 去商店（订阅 / 充值）。
 *
 * 必须带上来源页：商店页的返回按钮走 safeBackNavigate，第一条分支就是 route.query.returnTo。
 * 不带的话它只能用「浏览器历史 + sessionStorage 兜底」猜，而这条链路上两个都不可靠：
 * - 无语言前缀的 '/store' 会被前置守卫用 replace 补前缀，等于把「点订阅时所在的页面」这条记录覆写掉；
 * - sessionStorage 里的 lastStableInternalRoute / redirectBackOrigin 可能是上一次遗留的值。
 * 两者都会让返回跳到别处（典型表现：从 AI 创作点订阅，返回却回到 AI 创作的 video 页）。
 */
const lang = resolveSupportedLanguage(route.params.lang) || getPreferredLanguage()

const goStore = () => {
  router.push({ path: `/${lang}${getStorePath()}`, query: { returnTo: route.fullPath } })
}

// 个人中心：跳到自己（当前登录用户）的创作者主页 creator-info.vue
// 路由定义见 router/index.js 的 name: 'creator' -> /:lang?/creator/:userId
// 带上 returnTo（当前所在页），个人中心的返回按钮据此回到进入前的那一页：
// 从首页进来回首页，从创作中心进来回创作中心，从 AI 创作进来回 AI 创作。
// 已经在个人中心时不再记录来源，避免 returnTo 指向个人中心自身。
const goPersonalCenter = () => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    return
  }
  // 必须显式带上语言前缀：name: 'creator' 生成的是不带前缀的 '/creator/xxx'，
  // 路由守卫会拿它和 '/en/creator/xxx' 做一次 next({ ..., replace: true }) 的改写，
  // 而守卫里的 replace 发生在 push 提交之前，等于把「当前页」这条历史记录直接覆盖掉，
  // 结果浏览器自带的返回按钮退不回上一页（直接跳出站外）。带上 lang 后守卫不再改写，
  // push 正常入栈，浏览器返回就回到进入个人中心之前的那一页。
  router.push({
    name: 'creator',
    params: { lang, userId: user.value.user_id },
    // 带上已有资料，先渲染出来避免白屏（creator-info.vue 会读这两个 query 作为初始值）
    query: {
      name: user.value?.name || '',
      avatar: user.value?.avatar || '',
      ...(route.name === 'creator' ? {} : { returnTo: route.fullPath })
    }
  })
}

// 修改头像
const avatarImgUrl = ref('') // 待裁剪的 base64
const avatarDialogVisible = ref(false) // 裁剪弹窗开关

const { open, onChange } = useFileDialog({ accept: 'image/*', multiple: false })

// 点击头像：未登录则唤起登录，已登录打开文件选择
const changeAvatar = () => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    return
  }
  open()
}

onChange((files) => {
  const file = files?.[0]
  if (!file) return
  if (file.type.indexOf('image/') === -1) {
    ElMessage.error(t('cropper.uploadImageTypeOnly'))
    return
  }
  if (file.size / 1024 / 1024 > 5) {
    ElMessage.error(t('create.imageSizeTooLarge'))
    return
  }
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    avatarImgUrl.value = reader.result as string
    avatarDialogVisible.value = true
  }
})

// 修改昵称（内联编辑，复用 updateUserInfo 接口）
const nameInput = ref('') // 输入框内容
const editingName = ref(false) // 是否处于编辑态
const nameInputRef = ref<HTMLInputElement | null>(null)
let savingName = false // 防止 Enter + blur 双触发重复提交

// 点击用户名：未登录则唤起登录，已登录进入编辑态
const startEditName = () => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    return
  }
  nameInput.value = user.value?.name || ''
  editingName.value = true
  nextTick(() => {
    nameInputRef.value?.focus()
    nameInputRef.value?.select()
  })
}

const saveName = async() => {
  if (!editingName.value || savingName) return
  const newName = nameInput.value.trim()
  editingName.value = false
  if (!newName) {
    ElMessage.error(t('menu.nameEmpty'))
    return
  }
  if (newName === (user.value?.name || '')) return
  savingName = true
  try {
    const formData = new FormData()
    formData.append('userId', user.value.user_id)
    formData.append('username', newName)
    // avatar 不传：后端会保留已有头像（传 URL 字符串会被后端忽略）
    await updateUserInfo(formData)
    mainStore.$state.user.name = newName // 本地立即生效
    ElMessage.success(t('menu.nameUpdated'))
  } catch (error) {
    console.error('update name error:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    savingName = false
  }
}

const cancelEditName = () => {
  editingName.value = false
}

const openChatProfile = () => {
  const userId = String(user.value?.user_id || '')
  if (!userId) {
    setStore.showLogin = true
    return
  }
  const hasCurrentUserProfile = localStorage.getItem('currentUserId') === userId
  setStore.personaDialogName = hasCurrentUserProfile
    ? localStorage.getItem('nikeName') || user.value?.name || ''
    : user.value?.name || ''
  setStore.personaDialogSource = 'chat-profile'
  setStore.personaDialogMode = 'profile'
  setStore.showPersonaCreate = true
  profileMenuOpen.value = false
}

// 输入法组合期间（如中文选词）按 Enter 不触发保存
const saveNameOnEnter = (e) => {
  if (e.isComposing || e.keyCode === 229) return
  saveName()
}

// 裁剪确认：把裁剪后的图片文件直接传给 updateUserinfo（后端负责上传并保存头像）
const avatarConfirm = async(data) => {
  if (!data) {
    avatarDialogVisible.value = false
    return
  }
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
    const file = base64ToFile(data, String(new Date().getTime()))
    const userFormData = new FormData()
    userFormData.append('userId', user.value.user_id)
    userFormData.append('username', user.value.name || '') // username 为必填，传当前昵称避免被改动
    userFormData.append('avatar', file) // avatar 直接传图片文件（后端上传并持久化，传 URL 字符串会被忽略）
    const res = await updateUserInfo(userFormData)
    const newAvatar = res?.avatar || res?.url
    if (!newAvatar) throw new Error('update avatar failed')
    mainStore.$state.user.avatar = newAvatar // 本地立即生效
    ElMessage.success(t('menu.avatarUpdated'))
  } catch (error) {
    console.error('update avatar error:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    loading.close()
    avatarDialogVisible.value = false
  }
}
</script>

<template>
  <div class="top-message">
    <!-- 侧边栏菜单 -->
    <div v-if="isBelow" class="side-menu-icon" @click="emit('showSideMenu')">
      <img src="@/assets/pic/side-menu.png" alt="" v-if="isBelow && !isStoreRoute(route)" />
    </div>
    <!-- 礼包中心 -->
    <div
      v-if="isBelow && !isStoreRoute(route)"
      class="benefits-icon"
      @click="setStore.showBenefits = !setStore.showBenefits"
    >
      <img src="@/assets/pic/gift.png" alt="" />
    </div>
    <!-- 社交媒体：桌面端平铺显示，移动端收进下拉菜单 -->
    <div class="social-links" ref="socialMenuRef">
      <template v-if="!isBelow">
        <a
          v-for="social in socialLinks"
          :key="social.name"
          class="social-link-item pointer"
          :href="social.url"
          target="_blank"
          rel="noopener noreferrer"
          :title="social.label"
          @click="markSocialTaskVisited(user?.user_id, social.name)"
        >
          <svg class="social-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <use :href="`#icon-${social.name}`" />
          </svg>
        </a>
      </template>
      <div v-else class="social-dropdown-wrap">
        <button
          type="button"
          class="social-toggle pointer"
          :aria-expanded="socialMenuOpen"
          aria-haspopup="menu"
          aria-label="More"
          @click="toggleSocialMenu"
        >
          <svg class="social-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <use href="#icon-discord" />
          </svg>
        </button>
        <div class="social-dropdown-menu" :class="{ show: socialMenuOpen }" role="menu">
          <a
            v-for="social in socialLinks"
            :key="social.name"
            class="social-dropdown-item pointer"
            :href="social.url"
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            @click="markSocialTaskVisited(user?.user_id, social.name); socialMenuOpen = false"
          >
            <svg class="social-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <use :href="`#icon-${social.name}`" />
            </svg>
            <span class="social-dropdown-label">{{ social.label }}</span>
            <span class="social-dropdown-arrow" aria-hidden="true">›</span>
          </a>
        </div>
      </div>
    </div>
    <div class="search-icon pointer" @click="router.push('/search')">
      <span class="top-bar-icon icon-search" />
    </div>
    <div v-if="!isBelow" class="getPro pointer" @click="goStore">{{ t('chat.getPro') }}</div>
    <!-- 钻石余额 -->
    <div
      class="coins pointer"
      :class="isBelow ? 'isBlow-coins' : ''"
      @click="goStore"
    >
      <img src="@/assets/pic/coinsIcn.png" alt="" />
      {{ user?.gems || 0 }}
    </div>
    <!-- 分割线 v-if="!isBelow" -->
    <div  class="line"></div>
    <!-- 钻石消耗数据信息  v-if="!isBelow"-->
    <div class="info" ref="infoMenuRef">
      <a href="javascript:;" class="chat-profile-icon" @click.prevent="toggleInfoMenu">
        <span class="top-bar-icon icon-info" />
      </a>
      <!-- <div class="dot"></div> -->
      <div class="infoList dropdown-menu dropdown-menu-end" :class="{ show: infoMenuOpen }">
        <div class="tit">
          {{ t('menu.gemDetails') }}
          <div class="line"></div>
        </div>
        <div class="content">
          <div class="msg scrollbar">
            <div class="item" v-for="i in gemHistory" :key="i.uuid">
              <div class="tit">{{ i.transaction_type }}</div>
              <div class="date">
                <span class="bidi-value">{{ formatDate(i.ts) }}</span>
              </div>
              <div class="coins">
                <img src="@/assets/pic/coinsIcn.png" alt="" />
                <span class="bidi-value">{{ i.gems > 0 ? '+' : '' }}{{ Math.floor(i.gems) }}</span>
              </div>
            </div>
            <div class="default-text" v-if="gemHistoryLoading">{{ t('common.loading') }}</div>
            <div class="default-text" v-else-if="!gemHistory.length">{{ t('menu.noNotifications') }}</div>
          </div>
        </div>
      </div>
    </div>
    <!-- 用户登陆 -->
    <div class="profile avatar avatar-online" ref="profileMenuRef">
      <a href="javascript:;" class="chat-profile-icon" @click.prevent="toggleProfileMenu">
        <img :src="user?.avatar || userAvatar" alt="" />
      </a>
      <!-- 登陆下拉菜单 -->
      <div class="dropdown-menu dropdown-menu-end" :class="{ show: profileMenuOpen }">
        <!-- 订阅套餐 -->
        <div class="user-content">
          <div class="user-avart pointer" @click="changeAvatar" :title="t('menu.changeAvatar')">
            <img :src="user?.avatar || userAvatar" alt="" />
            <span class="avatar-edit-badge">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                <circle cx="12" cy="13" r="4"></circle>
              </svg>
            </span>
          </div>
          <div class="user-right">
            <div v-if="editingName" class="user-name-edit">
              <input
                ref="nameInputRef"
                v-model="nameInput"
                class="name-input"
                type="text"
                maxlength="30"
                :placeholder="t('menu.namePlaceholder')"
                @keydown.enter.prevent="saveNameOnEnter"
                @keyup.esc="cancelEditName"
                @blur="saveName"
              />
            </div>
            <div
              v-else
              class="user-name pointer"
              :title="t('menu.editName')"
              @click.stop="startEditName"
            >
              {{ user?.name || '' }}
            </div>
            <div v-if="!user?.product" class="pro-img pointer" @click="goStore">
              <img src="@/assets/pic/pro-icon.png" alt="" />
              <span>{{ t('chat.getPro') }}</span>
            </div>
            <div v-else class="pro pointer" @click="goStore">
              <!-- 新版订阅直接显示 remote 里的 name（如 BasicWeeklySetmeal），不再拼「 Plan」 -->
              <template v-if="remotePlanName">{{ remotePlanName }}</template>
              <template v-else>{{ productPlanKey ? t(productPlanKey) : productPlanFallback }} {{ t('menu.plan') }}</template>
            </div>
          </div>
        </div>
        <div class="user-item pointer" @click="openChatProfile">
          <div class="user-item-icon app-user-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="feather-icon"
            >
              <circle cx="12" cy="8" r="4"></circle>
              <path d="M5 21v-2a7 7 0 0 1 14 0v2z"></path>
            </svg>
          </div>
          <div class="user-item-title">{{ t('persona.profileTitle') }}</div>
        </div>
        <div class="user-item pointer" @click="goStore">
          <div class="user-item-icon app-pro"><img src="@/assets/pic/pro-icon.png" alt="" /></div>
          <div class="user-item-title">{{ t('chat.getPro') }}</div>
        </div>
        <div class="user-item pointer" @click="openLanguageDialog">
          <div class="user-item-icon app-language-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="feather-icon"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
          </div>
          <div class="user-item-title">{{ t('appLanguage.title') }}</div>
        </div>
        <!-- 个人中心：跳转 creator-info.vue -->
        <div class="user-item pointer" @click="goPersonalCenter">
          <div class="user-item-icon app-user-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="feather-icon"
            >
              <path d="M19 19a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2z"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div class="user-item-title">{{ t('menu.personalCenter') }}</div>
        </div>
        <!-- 登出或登录 -->
        <div class="user-item pointer" @click="isLoggedIn ? logOut() : setStore.showLogin = true">
          <div class="user-item-icon"><img src="@/assets/pic/logout.png" alt="" /></div>
          <div v-if="isLoggedIn" class="user-item-title">{{ t('menu.logOut') }}</div>
          <div v-else class="user-item-title">{{ t('menu.logIn') }}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- 语言选择弹框 -->
  <AppLanguageDialog v-model="showLanguageDialog" />

  <!-- 修改头像裁剪弹窗 -->
  <ImgCorpper
    v-model:dialogVisibleCorpper="avatarDialogVisible"
    :imgUrl="avatarImgUrl"
    @confirm="avatarConfirm"
  />
</template>

<style lang="scss" scoped>
  .top-message {
    position: fixed;
    top: 0;
    right: 0;
    left: 0;
    z-index: 20;
    height: 70px;
    padding: env(safe-area-inset-top) 0 0;
    padding-right: 15px;
    background-color: #141427;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    .side-menu-icon {
      position: absolute;
      left: 5%;
      top: 50%;
      transform: translateY(-50%);
      width: 32px;
      height: 32px;

      img {
        width: 100%;
        height: 100%;
      }
    }

    &:dir(rtl) .side-menu-icon {
      left: auto;
      right: 5%;
    }

    > .getPro {
      margin-right: 24px;
      min-width: 113px;
      width: auto;
      height: 40px;
      padding: 0 14px;
      border-radius: 8px;
      border: 1px solid #5f576b;
      color: white;
      background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
      font-size: 16px;
      line-height: 1;
      white-space: nowrap;
      word-break: keep-all;
      font-weight: 600;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    > .coins {
      margin-right: 10px;
      height: 40px;
      padding: 0 10px;
      font-size: 20px;
      color: white;
      border-radius: 8px;
      border: 1px solid #ffffff;
      display: flex;
      justify-content: center;
      align-items: center;

      img {
        width: 24px;
        height: 24px;
        margin-right: 8px;
      }
    }

    .benefits-icon {
      margin-right: 20px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    > .line {
      margin: 0 20px;
      background: #4b4356;
      width: 1px;
      height: 37px;
    }

    // 顶栏单色图标：PNG 只当形状遮罩，颜色由 background-color 决定，
    // 这样悬浮时才能直接换色（<img> 的像素颜色改不了）
    .top-bar-icon {
      display: block;
      background-color: #ffffff;
      -webkit-mask-position: center;
      mask-position: center;
      -webkit-mask-size: contain;
      mask-size: contain;
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      transition: background-color 0.2s ease;
    }

    .icon-search {
      width: 48px;
      height: 48px;
      -webkit-mask-image: url('@/assets/pic/search-icon.png');
      mask-image: url('@/assets/pic/search-icon.png');
    }

    .icon-info {
      width: 20px;
      height: 24px;
      -webkit-mask-image: url('@/assets/pic/infoIcn.png');
      mask-image: url('@/assets/pic/infoIcn.png');
    }

    .search-icon {
      margin-right: 10px;
      width: 48px;
      height: 48px;

      // 悬浮搜索图标：变黄（与站内高亮黄一致）
      @media (hover: hover) {
        &:hover .top-bar-icon {
          background-color: #ffef63;
        }
      }
    }

    > .info {
      width: 48px;
      height: 48px;
      position: relative;

      // 悬浮铃铛图标：变黄
      @media (hover: hover) {
        &:hover .top-bar-icon {
          background-color: #ffef63;
        }
      }

      > a {
        width: 100%;
        height: 100%;
        display: block;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      > .dot {
        position: absolute;
        width: 6px;
        height: 6px;
        top: 8px;
        right: 8px;
        border-radius: 50%;
        background: #ff5935;
      }

      > .infoList {
        width: 400px;
        height: 400px;
        color: white;
        overflow: hidden;
        // 定位必须自己写：Bootstrap 5 的 .dropdown-menu 不带 top/left，
        // 原来的位置是 Popper 每次展开时算出来写成内联样式的（包括 dropdown-menu-end
        // 依赖的 data-bs-popper 属性）。改成 Vue 控制后没有 Popper 了，
        // 不补这两行菜单就会退回静态流位置、从图标往右下铺出去，显示不全。
        top: 100%;
        right: 0;

        > .tit {
          padding: 30px 0 5px 28px;
          line-height: 24px;
          font-weight: 500;
          font-size: 20px;
          position: relative;
          border-bottom: 1px solid var(--tab_select_color, #5f576b);

          .line {
            position: absolute;
            width: 65px;
            height: 3px;
            bottom: 0;
            left: 30px;
            background-color: #fff;
          }
        }

        .content {
          position: relative;
          width: 100%;
          height: calc(100% - 60px);

          > p {
            text-align: center;
            font-size: 14px;
            color: #c4c4c4;
            top: 120px;
            position: absolute;
            width: 100%;
            opacity: 0;
          }

          .msg {
            width: 100%;
            height: 100%;
            padding: 30px 0;
            overflow: auto;
            overscroll-behavior: contain;

            .item {
              width: 90%;
              height: 46px;
              margin: 0 auto 24px;
              position: relative;
              border-bottom: 1px solid #5f576b;
              padding-right: 10px;

              > .tit {
                font-size: 13px;
                line-height: 22px;
              }

              // 时间戳和金额都是「数字 + 符号」的纯数值串。阿拉伯语下整页是 RTL，
              // bidi 会把它们重排：2026-09-30 11:06:39 显示成 11:06:39 2026-09-30，
              // +15 / -50 显示成 15+ / 50-。
              // 注意隔离的是内层 span 而不是 .date / .coins 本身：
              // 直接给容器 direction:ltr 会连 text-align 和 flex 主轴一起翻过来，
              // 时间和宝石图标就不再跟着 RTL 镜像了。
              .bidi-value {
                direction: ltr;
                unicode-bidi: isolate;
              }

              .date {
                color: #878787;
                height: 20px;
                font-size: 14px;
              }

              > .coins {
                display: flex;
                justify-content: center;
                align-items: center;
                position: absolute;
                top: 11px;
                right: 28px;

                img {
                  width: 24px;
                  height: 24px;
                  margin-right: 4px;
                }
              }
            }

            .default-text {
              text-align: center;
              margin-top: 30px;
            }
          }
        }
      }

      // 同 .profile 的头像下拉：阿拉伯语下铃铛也在顶栏左侧，
      // 锚 right:0 会把整个通知面板铺到视口外（实测宽 416px、左边超出 302px、只剩 27% 可见）
      &:dir(rtl) > .infoList {
        right: auto;
        left: 0;
      }
    }

    .profile {
      width: 48px;
      height: 48px;
      margin-left: 14px;
      // 定位参照：菜单的 top/right 要相对头像算，而不是相对整个 .top-message
      // （后者是 fixed，会让菜单从顶栏整体右边缘开始铺）。子树里唯一的绝对定位元素
      // .avatar-edit-badge 有自己的 .user-avart 做参照，不受影响。
      position: relative;

      // 同 .infoList：Bootstrap 的 Popper 没了之后定位要自己给
      > .dropdown-menu {
        top: 100%;
        right: 0;
      }

      // 阿拉伯语下头像在顶栏最左边，菜单再锚 right:0 会整个往左铺出视口
      // （实测 302px 的菜单有 238px 在屏幕外、只剩 21% 可见）。镜像成锚 left:0 往右展开。
      // 注意不能用 inset-inline-end 直接替掉上面的 right：
      // RTL 下它会同时留下 right:0 和 left:0，两边都被约束住，菜单会被压窄（302 → 173px）。
      // 写法对齐同文件的 &:dir(rtl) .side-menu-icon。
      &:dir(rtl) > .dropdown-menu {
        right: auto;
        left: 0;
      }

      > a {
        img {
          border-radius: 50%;
          padding: 4px;
        }
      }

      .user-content {
        width: 260px;
        display: flex;
        align-items: center;
        margin: 20px 0;

        .user-avart {
          position: relative;
          flex-shrink: 0;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          cursor: pointer;

          img {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            transition: opacity 0.2s;
          }

          &:hover {
            img {
              opacity: 0.75;
            }

            .avatar-edit-badge {
              background-color: #814fff;
            }
          }

          .avatar-edit-badge {
            position: absolute;
            right: 0;
            bottom: 0;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background-color: rgba(0, 0, 0, 0.55);
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s;
          }
        }

        .user-right {
          margin-left: 10px;

          .user-name {
            font-size: 16px;
            color: #fff;
            font-weight: 500;
            margin-bottom: 5px;
            margin-left: 5px;
            max-width: 170px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;

            &:hover {
              opacity: 0.75;
            }
          }

          .user-name-edit {
            margin-bottom: 5px;
            margin-left: 5px;

            .name-input {
              width: 170px;
              height: 26px;
              padding: 0 8px;
              border-radius: 6px;
              border: 1px solid #814fff;
              background: rgba(255, 255, 255, 0.08);
              color: #fff;
              font-size: 14px;
              outline: none;

              &::placeholder {
                color: rgba(255, 255, 255, 0.45);
              }
            }
          }

          .pro-img {
            width: fit-content;
            min-width: 96px;
            height: 30px;
            padding: 0 10px;
            border-radius: 100px;
            background: linear-gradient(90deg, #5B2EFF 0%, #A855F7 100%);;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            color: #fff;
            font-size: 13px;
            font-weight: 600;
            line-height: 1;
            white-space: nowrap;

            img {
              width: 16px;
              height: 16px;
              object-fit: contain;
              filter: brightness(0) invert(1);
            }
          }
          .pro {
            color: #fff;
            font-size: 14px;
            border-radius: 100px;
            width: fit-content;
            padding: 4px 8px;
            background: linear-gradient(104.91deg, #5644E3 27.9%, #EAC0FD 73.94%);
          }
        }
      }

      .user-item {
        display: flex;
        align-items: center;
        padding-left: 15px;
        margin-bottom: 20px;

        .user-item-icon {
          width: 24px;
          height: 24px;

          img {
            max-width: 100%;
            max-height: 100%;
          }

          &.app-language-icon,
          &.app-user-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            color: #c5c5c5;

            .feather-icon {
              width: 22px;
              height: 22px;
              display: block;
            }
          }
        }

        .user-item-title {
          color: #c5c5c5;
          margin-left: 25px;
        }
      }
    }
  }

  @media(max-width: 767px) {
    .top-message {
      height: 100px;
      padding-right: 10px;

      // 手机端把图标和间距整体收小，否则宝石数量变成 4 位数后总宽度超出屏幕，
      // flex-end 会把最左边的礼包 / 社媒图标挤到汉堡按钮上，看起来重叠。
      .benefits-icon {
        width: 28px;
        height: 28px;
        margin-right: 6px;
      }

      .social-links {
        margin-right: 2px;
      }

      .search-icon {
        width: 40px;
        height: 40px;
        margin-right: 4px;
      }

      .icon-search {
        width: 40px;
        height: 40px;
      }

      > .coins {
        height: 34px;
        margin-right: 6px;
        padding: 0 8px;
        font-size: 15px;

        img {
          width: 18px;
          height: 18px;
          margin-right: 5px;
        }
      }

      // 手机端空间有限，隐藏装饰性分割线
      > .line {
        display: none;
      }

      > .info {
        width: 40px;
        height: 40px;
      }

      .profile {
        width: 40px;
        height: 40px;
        margin-left: 8px;
      }
    }
  }

  /* ===== 社媒链接 ===== */
  .social-links {
    display: flex;
    align-items: center;
    margin-right: 10px;
  }

  .social-svg {
    width: 20px;
    height: 20px;
    display: block;
    fill: #ffffff;
    transition: fill 0.2s ease;
  }

  /* 大屏：平铺 */
  .social-link-item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-right: 4px;

    @media (hover: hover) {
      &:hover .social-svg {
        fill: #ffef63;
      }
    }
  }

  /* 移动端：下拉 */
  .social-dropdown-wrap {
    position: relative;
    width: 40px;
    height: 40px;
  }

  .social-toggle {
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;

    .social-svg {
      width: 24px;
      height: 24px;
    }
  }

  .social-dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    min-width: 205px;
    background: #1e1e3a;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 12px;
    padding: 8px 0;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-8px);
    transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
    z-index: 30;

    &.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
  }

  .social-dropdown-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    color: #ffffff;
    font-size: 14px;
    text-decoration: none;
    gap: 12px;

    .social-svg {
      width: 22px;
      height: 22px;
      flex-shrink: 0;
    }

    &:active,
    &:hover {
      background: rgba(255, 255, 255, 0.08);

      .social-svg,
      .social-dropdown-arrow {
        color: #ffef63;
        fill: #ffef63;
      }
    }
  }

  .social-dropdown-label {
    flex: 1;
  }

  .social-dropdown-arrow {
    color: #c5c5c5;
    font-size: 24px;
    line-height: 16px;
  }

  @media(max-width: 767px) {
    .social-links {
      margin-right: 6px;
    }
  }

</style>
