<script setup lang="ts">
import { useRouter } from 'vue-router'
import { onMounted, watch } from 'vue'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { useDateFormat, useMediaQuery } from '@vueuse/core'
import { useRoute } from 'vue-router'

const mainStore = useMainStore()
const setStore = settingStore()
const { user, gemHistory } = storeToRefs(mainStore)
const router = useRouter()
const route = useRoute()
// const emit = defineEmits(['callParentLogin']);
const isBelow = useMediaQuery('(max-width: 767px)')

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
  setStore.showLogin = false
}
</script>

<template>
    <div class="top-message">
        <div>
            <div class="getPro pointer" @click="router.push('/store')" v-if="!isBelow">Get Pro</div>
            <div class="coins pointer" :class="isBelow ? 'isBlow-coins' : ''" @click="router.push('/store')" v-if="!isBelow || route.name === 'store'">
                <img src="@/assets/pic/coinsIcn.png" alt="">{{ user?.gems || 0 }}
            </div>
            <div class="benefits-icon" v-if="isBelow && route.name !== 'store'" @click="setStore.showBenefits = !setStore.showBenefits">
                <img src="@/assets/pic/gift.png" alt="">
            </div>
            <div class="line" v-if="!isBelow"></div>
            <div class="search-icon pointer" @click="router.push('/search')">
                <img src="@/assets/pic/search-icon.png" alt="">
            </div>
            <div class="info" v-if="!isBelow">
                <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
                    <img src="@/assets/pic/infoIcn.png" alt="">
                </a>
                <!-- <div class="dot"></div> -->
                <div class="infoList dropdown-menu dropdown-menu-end">
                    <div class="tit">Gem Details<div class="line"></div>
                    </div>
                    <div class="content">
                        <div class="msg scrollbar">
                            <div class="item" v-for="i in gemHistory" :key="i.uuid">
                                <div class="tit">{{ i.transaction_type }}</div>
                                <div class="date">{{ formatDate(i.ts) }}</div>
                                <div class="coins">
                                    <img src="@/assets/pic/coinsIcn.png" alt=""> {{ i.gems > 0 ? '+' : '' }}{{ i.gems }}
                                </div>
                            </div>
                            <div class="default-text" v-if="!gemHistory.length">No Notifications</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="profile avatar avatar-online" v-if="user?.email && !isBelow">
                <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
                    <img :src="user?.avatar" alt="" />
                </a>
                <div class="dropdown-menu dropdown-menu-end">
                    <div class="user-content">
                        <div class="user-avart"><img :src="user?.avatar" alt=""></div>
                        <div class="user-right">
                            <div class="user-name">{{ user?.name || '' }}</div>
                            <div class="pro-img pointer" @click="router.push('/store')"><img
                                    src="@/assets/pic/go-pro.png" alt=""></div>
                        </div>
                    </div>
                    <div class="user-item pointer" @click="router.push('/store')">
                        <div class="user-item-icon"><img src="@/assets/pic/pro-icon.png" alt=""></div>
                        <div class="user-item-title">Get Pro</div>
                    </div>
                    <div class="user-item pointer">
                        <div class="user-item-icon"><img src="@/assets/pic/logout.png" alt=""></div>
                        <div class="user-item-title" @click="logOut">Log Out</div>
                    </div>
                </div>
            </div>
            <div class="login-btn pointer" @click="setStore.showLogin = true" v-if="!user?.email && !isBelow">Login</div>
        </div>
    </div>
</template>


<style lang="scss" scoped>
.top-message {
    width: 100%;
    height: 48px;
    padding: env(safe-area-inset-top) 0 0;
    padding-right: 24px;

    >div {
        display: flex;
        align-items: center;
        justify-content: flex-end;

        >div {
            margin-left: 24px;
        }

        >.getPro {
            width: 113px;
            height: 40px;
            padding: 0 10px;
            border-radius: 8px;
            border: 1px solid #5F576B;
            color: white;
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            font-size: 20px;
            font-weight: 600;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        >.coins {
            height: 40px;
            padding: 0 10px;
            font-size: 20px;
            color: white;
            border-radius: 8px;
            border: 1px solid #FFFFFF;
            display: flex;
            justify-content: center;
            align-items: center;

            img {
                width: 24px;
                height: 24px;
                margin-right: 8px;
            }
        }

        .isBlow-coins{
            margin-left: 3%;
            margin-right: auto;
        }

        .benefits-icon{
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: auto;

            img{
                max-width: 100%;
                max-height: 100%;
            }
        }

        >.line {
            background: #4B4356;
            width: 1px;
            height: 37px;
        }

        .search-icon {
            width: 48px;
            height: 48px;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        >.info {
            width: 48px;
            height: 48px;
            position: relative;

            >a {
                width: 100%;
                height: 100%;
                display: block;
                display: flex;
                justify-content: center;
                align-items: center;

                >img {
                    width: 20px;
                    height: 24px;
                }
            }

            >.dot {
                position: absolute;
                width: 6px;
                height: 6px;
                top: 8px;
                right: 8px;
                border-radius: 50%;
                background: #FF5935;
            }


            >.infoList {
                width: 400px;
                height: 400px;
                color: white;
                overflow: hidden;

                >.tit {
                    padding: 30px 0 5px 28px;
                    line-height: 24px;
                    font-weight: 500;
                    font-size: 20px;
                    position: relative;
                    border-bottom: 1px solid var(--tab_select_color, #5F576B);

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

                    >p {
                        text-align: center;
                        font-size: 14px;
                        color: #C4C4C4;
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
                            border-bottom: 1px solid #5F576B;
                            padding: 0 10px;

                            >.tit {
                                font-size: 16px;
                                line-height: 22px;
                            }

                            .date {
                                color: #878787;
                                height: 20px;
                                font-size: 14px;
                            }

                            >.coins {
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
            margin-left: calc(24px + 14px);

            >a {
                img {
                    border-radius: 50%;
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
                        width: 80px;
                        height: 30px;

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
                padding-left: 15px;
                margin-bottom: 20px;

                .user-item-icon {
                    width: 24px;
                    height: 24px;

                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }

                .user-item-title {
                    color: #C5C5C5;
                    margin-left: 25px;
                }
            }

        }

        .login-btn{
            width: 93px;
            height: 36px;
            padding: 0 10px;
            border-radius: 8px;
            border: 1px solid #fff;
            margin-left: calc(24px + 14px);

            color: white;
            font-size: 18px;
            font-weight: 700;

            display: flex;
            justify-content: center;
            align-items: center;
        }
    }
}
</style>
