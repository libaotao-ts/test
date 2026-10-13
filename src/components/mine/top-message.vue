<script setup lang="ts">
import userAvatar from '@/assets/pic/user_avatar.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { useDateFormat, useFileDialog, useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useCharacterInfo } from "@/store/info/index.ts"
import type { CharacterInfoStore } from "@/store/info/index.ts"
import AppLanguageDialog from '@/views/mine/language/app-language-dialog.vue'
import ImgCorpper from '@/components/mine/img-corpper.vue'
import { updateUserInfo } from '@/utils/api'
import { base64ToFile } from '@/utils/global'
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

onMounted(async() => {
  await mainStore.$hydrate()
})

watch(
  () => user.value,
  (newVal) => {
    if (newVal) {
      mainStore.queryUserHistory()
    }
  },
  { immediate: true }
)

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
  router.push({ path: `/${lang}/store`, query: { returnTo: route.fullPath } })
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
    params: { lang,userId: user.value.user_id },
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
      <img src="@/assets/pic/side-menu.png" alt="" v-if="isBelow && route.name !== 'store' && route.name !== 'store1'" />
    </div>
    <!-- 礼包中心 -->
    <div
      v-if="isBelow && route.name !== 'store' && route.name !== 'store1'"
      class="benefits-icon"
      @click="setStore.showBenefits = !setStore.showBenefits"
    >
      <img src="@/assets/pic/gift.png" alt="" />
    </div>
    <!-- 搜索 -->
    <div class="search-icon pointer" @click="router.replace('/search')">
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
    <div class="info">
      <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
        <span class="top-bar-icon icon-info" />
      </a>
      <!-- <div class="dot"></div> -->
      <div class="infoList dropdown-menu dropdown-menu-end">
        <div class="tit">
          {{ t('menu.gemDetails') }}
          <div class="line"></div>
        </div>
        <div class="content">
          <div class="msg scrollbar">
            <div class="item" v-for="i in gemHistory" :key="i.uuid">
              <div class="tit">{{ i.transaction_type }}</div>
              <div class="date">{{ formatDate(i.ts) }}</div>
              <div class="coins">
                <img src="@/assets/pic/coinsIcn.png" alt="" />
                {{ i.gems > 0 ? '+' : '' }}{{ i.gems }}
              </div>
            </div>
            <div class="default-text" v-if="!gemHistory.length">{{ t('menu.noNotifications') }}</div>
          </div>
        </div>
      </div>
    </div>
    <!-- 用户登陆 -->
    <div class="profile avatar avatar-online">
      <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
        <img :src="user?.avatar || userAvatar" alt="" />
      </a>
      <!-- 登陆下拉菜单 -->
      <div class="dropdown-menu dropdown-menu-end">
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
              {{ productPlanKey ? t(productPlanKey) : productPlanFallback }} {{ t('menu.plan') }}
            </div>
          </div>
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
              padding: 0 10px;

              > .tit {
                font-size: 16px;
                line-height: 22px;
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
    }

    .profile {
      width: 48px;
      height: 48px;
      margin-left: 14px;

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
    }
  }
</style>
