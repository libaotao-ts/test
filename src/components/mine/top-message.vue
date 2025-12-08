<script setup lang="ts">
  import { useMainStore } from '@/store/main'
  import { settingStore } from '@/store/notPresist'
  import { useDateFormat, useMediaQuery } from '@vueuse/core'
  import { storeToRefs } from 'pinia'
  import { onMounted, onUnmounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  const mainStore = useMainStore()
  const setStore = settingStore()
  const { user, gemHistory } = storeToRefs(mainStore)
  const router = useRouter()
  const route = useRoute()
  // const emit = defineEmits(['callParentLogin']);
  const isBelow = useMediaQuery('(max-width: 767px)')

  const emit = defineEmits(['showSideMenu'])
  const fontSize = document.documentElement.style.fontSize

  onMounted(async () => {
    await mainStore.$hydrate()

    document.documentElement.style.fontSize = 'clamp(12px, 0.4rem + 0.6vw, 24px)'
  })

  onUnmounted(() => {
    document.documentElement.style.fontSize = fontSize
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
  const logOut = async () => {
    await mainStore.logOutUser()
    setStore.showLogin = false
  }
</script>

<template>
  <div class="top-message">
    <!-- 汉堡菜单 -->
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
    <div v-if="!isBelow" class="getPro pointer" @click="router.push('/store')">Get Pro</div>
    <!-- 钻石余额 -->
    <div
      class="coins pointer"
      :class="isBelow ? 'isBlow-coins' : ''"
      @click="router.push('/store')"
    >
      <img src="@/assets/pic/coinsIcn.png" alt="" />
      {{ user?.gems || 0 }}
    </div>
    <!-- 分割线 -->
    <div v-if="!isBelow" class="line"></div>
    <!-- notification -->
    <div v-if="!isBelow" class="info">
      <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
        <img src="@/assets/pic/infoIcn.png" alt="" />
      </a>
      <!-- <div class="dot"></div> -->
      <div class="infoList dropdown-menu dropdown-menu-end">
        <div class="tit">
          Gem Details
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
            <div class="default-text" v-if="!gemHistory.length">No Notifications</div>
          </div>
        </div>
      </div>
    </div>
    <div class="profile avatar avatar-online">
      <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
        <img :src="user?.avatar" alt="" />
      </a>
      <div class="dropdown-menu dropdown-menu-end">
        <div class="user-content">
          <div class="user-avart"><img :src="user?.avatar" alt="" /></div>
          <div class="user-right">
            <div class="user-name">{{ user?.name || '' }}</div>
            <div class="pro-img pointer" @click="router.push('/store')">
              <img src="@/assets/pic/go-pro.png" alt="" />
            </div>
          </div>
        </div>
        <div class="user-item pointer" @click="router.push('/store')">
          <div class="user-item-icon"><img src="@/assets/pic/pro-icon.png" alt="" /></div>
          <div class="user-item-title">Get Pro</div>
        </div>
        <div class="user-item pointer">
          <div class="user-item-icon"><img src="@/assets/pic/logout.png" alt="" /></div>
          <div v-if="user?.email" class="user-item-title" @click="logOut">Log Out</div>
          <div v-else class="user-item-title" @click="setStore.showLogin = true">LogIn</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  .top-message {
    position: relative;
    height: px2rem(70);
    padding: env(safe-area-inset-top) 0 0;
    background-color: #20182e;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    .side-menu-icon {
      position: absolute;
      left: 5%;
      top: 50%;
      transform: translateY(-50%);
      width: px2rem(24);
      height: px2rem(24);

      img {
        width: 100%;
        height: 100%;
      }
    }

    > .getPro {
      margin-right: px2rem(24);
      width: px2rem(113);
      height: px2rem(40);
      padding: 0 px2rem(10);
      border-radius: px2rem(8);
      border: 1px solid #5f576b;
      color: white;
      background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
      font-size: px2rem(20);
      font-weight: 600;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    > .coins {
      margin-right: px2rem(10);
      height: px2rem(40);
      padding: 0 px2rem(10);
      font-size: px2rem(20);
      color: white;
      border-radius: px2rem(8);
      border: 1px solid #ffffff;
      display: flex;
      justify-content: center;
      align-items: center;

      img {
        width: px2rem(24);
        height: px2rem(24);
        margin-right: px2rem(8);
      }
    }

    .benefits-icon {
      margin-right: px2rem(20);
      width: px2rem(36);
      height: px2rem(36);
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    > .line {
      margin: 0 px2rem(20);
      background: #4b4356;
      width: 1px;
      height: px2rem(37);
    }

    .search-icon {
      margin-right: px2rem(10);
      width: px2rem(48);
      height: px2rem(48);

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    > .info {
      width: px2rem(48);
      height: px2rem(48);
      position: relative;

      > a {
        width: 100%;
        height: 100%;
        display: block;
        display: flex;
        justify-content: center;
        align-items: center;

        > img {
          width: px2rem(20);
          height: px2rem(24);
        }
      }

      > .dot {
        position: absolute;
        width: px2rem(6);
        height: px2rem(6);
        top: px2rem(8);
        right: px2rem(8);
        border-radius: 50%;
        background: #ff5935;
      }

      > .infoList {
        width: px2rem(400);
        height: px2rem(400);
        color: white;
        overflow: hidden;

        > .tit {
          padding: px2rem(30) 0 px2rem(5) px2rem(28);
          line-height: px2rem(24);
          font-weight: 500;
          font-size: px2rem(20);
          position: relative;
          border-bottom: 1px solid var(--tab_select_color, #5f576b);

          .line {
            position: absolute;
            width: px2rem(65);
            height: px2rem(3);
            bottom: 0;
            left: px2rem(30);
            background-color: #fff;
          }
        }

        .content {
          position: relative;
          width: 100%;
          height: calc(100% - px2rem(60));

          > p {
            text-align: center;
            font-size: px2rem(14);
            color: #c4c4c4;
            top: px2rem(120);
            position: absolute;
            width: 100%;
            opacity: 0;
          }

          .msg {
            width: 100%;
            height: 100%;
            padding: px2rem(30) 0;
            overflow: auto;
            overscroll-behavior: contain;

            .item {
              width: 90%;
              height: px2rem(46);
              margin: 0 auto px2rem(24);
              position: relative;
              border-bottom: 1px solid #5f576b;
              padding: 0 px2rem(10);

              > .tit {
                font-size: px2rem(16);
                line-height: px2rem(22);
              }

              .date {
                color: #878787;
                height: px2rem(20);
                font-size: px2rem(14);
              }

              > .coins {
                display: flex;
                justify-content: center;
                align-items: center;
                position: absolute;
                top: px2rem(11);
                right: px2rem(28);

                img {
                  width: px2rem(24);
                  height: px2rem(24);
                  margin-right: px2rem(4);
                }
              }
            }

            .default-text {
              text-align: center;
              margin-top: px2rem(30);
            }
          }
        }
      }
    }

    .profile {
      width: px2rem(48);
      height: px2rem(48);
      margin-left: px2rem(14);

      > a {
        img {
          border-radius: 50%;
          padding: px2rem(4);
        }
      }

      .user-content {
        width: px2rem(260);
        display: flex;
        align-items: center;
        margin: px2rem(20) 0;

        .user-avart {
          width: px2rem(56);
          height: px2rem(56);
          border-radius: 50%;
          overflow: hidden;

          img {
            width: 100%;
            height: 100%;
          }
        }

        .user-right {
          margin-left: px2rem(10);

          .user-name {
            font-size: px2rem(16);
            color: #fff;
            font-weight: 500;
            margin-bottom: px2rem(5);
            margin-left: px2rem(5);
          }

          .pro-img {
            width: px2rem(80);
            height: px2rem(30);

            img {
              max-width: 100%;
              max-height: 100%;
            }
          }
        }
      }

      .user-item {
        display: flex;
        align-items: center;
        padding-left: px2rem(15);
        margin-bottom: px2rem(20);

        .user-item-icon {
          width: px2rem(24);
          height: px2rem(24);

          img {
            max-width: 100%;
            max-height: 100%;
          }
        }

        .user-item-title {
          color: #c5c5c5;
          margin-left: px2rem(25);
        }
      }
    }
  }
</style>
