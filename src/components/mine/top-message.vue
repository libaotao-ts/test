<script setup lang="ts">
import userAvatar from '@/assets/pic/user_avatar.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { useDateFormat, useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useCharacterInfo } from "@/store/info/index.ts"
import type { CharacterInfoStore } from "@/store/info/index.ts"
import AppLanguageDialog from '@/views/mine/language/app-language-dialog.vue'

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

const productUser = computed(() => {
  const str = user.value?.product.split('.').pop()
  return str[0].toUpperCase() + str.slice(1)
})

const openLanguageDialog = () => {
  showLanguageDialog.value = true
}
</script>

<template>
  <div class="top-message">
    <!-- 侧边栏菜单 -->
    <div v-if="isBelow" class="side-menu-icon" @click="emit('showSideMenu')">
      <img src="@/assets/pic/side-menu.png" alt="" v-if="isBelow && route.name !== 'store'" />
    </div>
    <!-- 礼包中心 -->
    <div
      v-if="isBelow && route.name !== 'store'"
      class="benefits-icon"
      @click="setStore.showBenefits = !setStore.showBenefits"
    >
      <img src="@/assets/pic/gift.png" alt="" />
    </div>
    <!-- 搜索 -->
    <div class="search-icon pointer" @click="router.push('/search')">
      <img src="@/assets/pic/search-icon.png" alt="" />
    </div>
    <div v-if="!isBelow" class="getPro pointer" @click="router.push('/store')">{{ t('chat.getPro') }}</div>
    <!-- 钻石余额 -->
    <div
      class="coins pointer"
      :class="isBelow ? 'isBlow-coins' : ''"
      @click="router.push('/store')"
    >
      <img src="@/assets/pic/coinsIcn.png" alt="" />
      {{ user?.gems || 0 }}
    </div>
    <!-- 分割线 v-if="!isBelow" -->
    <div  class="line"></div>
    <!-- 钻石消耗数据信息  v-if="!isBelow"-->
    <div class="info">
      <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
        <img src="@/assets/pic/infoIcn.png" alt="" />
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
          <div class="user-avart"><img :src="user?.avatar || userAvatar" alt="" /></div>
          <div class="user-right">
            <div class="user-name">{{ user?.name || '' }}</div>
            <div v-if="!user?.product" class="pro-img pointer" @click="router.push('/store')">
              <img src="@/assets/pic/pro-icon.png" alt="" />
              <span>{{ t('chat.getPro') }}</span>
            </div>
            <div v-else class="pro pointer" @click="router.push('/store')">
              {{ productUser }} {{ t('menu.plan') }}
            </div>
          </div>
        </div>
        <div class="user-item pointer" @click="router.push('/store')">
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
    background-color: #20182e;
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

    .search-icon {
      margin-right: 10px;
      width: 48px;
      height: 48px;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    > .info {
      width: 48px;
      height: 48px;
      position: relative;

      > a {
        width: 100%;
        height: 100%;
        display: block;
        display: flex;
        justify-content: center;
        align-items: center;

        > img {
          width: 20px;
          height: 24px;
        }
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
          width: 56px;
          height: 56px;
          border-radius: 50%;
          overflow: hidden;

          img {
            width: 100%;
            height: 100%;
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

          &.app-language-icon {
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
