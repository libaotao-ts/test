<template>
    <div class="gems-message-dialog">
        <div class="gems-message-box">
            <div class="benefits-close-btn pointer" @click="setStore.showGemsDialog = false">
                <img src="@/assets/pic/close.png" alt="">
            </div>
            <div class="gems-message-title">{{ $t('gems.lowMessagesTitle') }}</div>
            <div class="gems-get-pro">
                <div class="get-pro-icon"><img src="@/assets/pic/sublogo.png" alt=""></div>
                <div class="get-pro-center">
                    <div class="get-pro-img"><img src="@/assets/pic/get-pro2.png" alt=""></div>
                    <div class="get-pro-text">{{ $t('gems.getUnlimitedChat') }}</div>
                </div>
                <div class="get-pro-upgrade pointer" @click="clickUpgrade"><img src="@/assets/pic/upgrade.png" alt="">
                </div>
            </div>
            <div class="gems-count-box">
                <div class="gems-count-bg"><img src="@/assets/pic/coins-bg.png" alt=""></div>
                <div class="gems-count">
                    <div class="gems-count-text">{{ $t('gems.balance') }}</div>
                    <div class="coins-count">{{ user?.gems || 0 }}</div>
                    <div class="coins-icon"><img src="@/assets/pic/coins.png" alt=""></div>
                </div>
            </div>
            <div class="gems-text">{{ $t('gems.redeemMessages') }}</div>
            <div class="gems-redeem">
                <div class="gems-redeem-item" v-for="i in exchange_list" :key="i.product_id">
                    <div class="redeem-item-header">
                        <div class="item-message">{{ i.message }} {{ $t('gems.messagesUnit') }}</div>
                        <div class="message-img"><img src="@/assets/pic/message.png" alt=""></div>
                    </div>
                    <div class="redeem-item-bottom">
                        <div class="coins-btn pointer" @click="clickMessage(i)">
                            <div class="coins-img"><img src="@/assets/pic/coins.png" alt=""></div>
                            <div class="coins-price">{{ i.gems }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from '@/store/notPresist'
import { router } from '@/router'
import { getDiamondExchange } from '@/utils/api'
import { getStorePath } from '@/utils/storeEntry'
import { inject } from 'vue'
import { useMainStore } from '@/store/main'
import { storeToRefs } from 'pinia'
import { ElLoading } from 'element-plus'
import { useI18n } from 'vue-i18n'

const action = inject('actionDialog') // action弹窗
const mainStore = useMainStore()
const { t } = useI18n()
const { user } = storeToRefs(mainStore)
const setStore = settingStore()
const exchange_list = [
  {
    product_id: 'redeem1',
    gems: 100,
    message: 100
  },
  {
    product_id: 'redeem2',
    gems: 500,
    message: 500
  },
  {
    product_id: 'redeem3',
    gems: 1000,
    message: 1000
  }
]

const clickUpgrade = () => {
  setStore.showGemsDialog = false
  router.push(getStorePath())
}

// 点击兑换消息
const clickMessage = async(data) => {
  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    // 兑换消息
    const res = await getDiamondExchange({
      userId: user.value?.user_id,
      product: data.product_id
    })
    console.log("getDiamondExchange res:", res)
    // 更新用户信息
    mainStore.updateUser()
  } catch (error) {
    action({
      title: t('common.error'),
      message: t('gems.redeemFailed'),
      type: 'fail'
    })
    console.error('get 请求失败:', error)
  } finally {
    loading.close()
  }
}
</script>

<style lang="scss" scoped>
.gems-message-dialog {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0F0617E0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;

    .gems-message-box {
        border: 2px solid #9483FF;
        width: 726px;
        // height: 700px;
        max-height: 800px;
        border-radius: 46px;
        background: linear-gradient(to bottom, #2A1651, #120E2C);
        padding: 20px;
        overflow-y: auto;
        padding-bottom: 50px;

        .benefits-close-btn {
            width: 26px;
            height: 26px;
            margin-left: auto;

            img {
                width: 100%;
                height: 100%;
            }
        }

        .gems-message-title {
            text-align: center;
            color: #E2CFFF;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 30px;
        }

        .gems-get-pro {
            width: 100%;
            display: flex;
            align-items: center;
            border-radius: 20px;
            background-color: #40306D;
            border: 1px solid #7D70B6;
            padding: 20px;

            .get-pro-icon {
                width: 70px;
                height: 70px;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .get-pro-center {
                margin-left: 20px;

                .get-pro-img {
                    width: 100px;
                    margin-bottom: 10px;

                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }

                .get-pro-text {
                    color: #BBA9D8;
                    font-size: 24px;
                }
            }

            .get-pro-upgrade {
                width: 150px;
                margin-left: auto;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }
        }

        .gems-count-box {
            width: 100%;
            height: 72px;
            border-radius: 36px;
            background: linear-gradient(to right, #572FBD, #28154D);
            display: flex;
            align-items: center;
            position: relative;
            margin-top: 30px;

            .gems-count-bg {
                width: 70px;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .gems-count {
                position: absolute;
                display: flex;
                align-items: center;
                left: 20px;

                .gems-count-text {
                    color: #fff;
                    font-size: 24px;
                    font-weight: 500;
                }

                .coins-count {
                    color: #fff;
                    font-size: 18px;
                    margin-left: 100px;
                    font-weight: 500;
                }

                .coins-icon {
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-left: 10px;

                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
            }
        }

        .gems-text {
            color: #fff;
            font-size: 22px;
            font-weight: 500;
            margin: 30px 10px;
        }

        .gems-redeem {
            width: 100%;
            padding: 0 10px;
            display: flex;
            align-items: center;
            justify-content: space-around;

            .gems-redeem-item {
                width: 160px;
                height: 160px;
                border-radius: 14px;
                border: 1px solid #786BAE;

                .redeem-item-header {
                    width: 100%;
                    height: 100px;
                    border-radius: 14px 14px 0 0;
                    background-color: rgba(164, 152, 253, 0.2);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: space-around;
                    padding-top: 10px;

                    .item-message {
                        text-align: center;
                    }

                    .message-img {
                        width: 40px;
                        height: 40px;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }
                }

                .redeem-item-bottom {
                    width: 100%;
                    height: 60px;
                    display: flex;
                    align-items: center;
                    justify-content: center;

                    .coins-btn {
                        height: 36px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 5px 15px;
                        background-color: rgba(255, 255, 255, 0.2);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        border-radius: 6px;

                        .coins-img {
                            width: 26px;
                            height: 26px;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            img {
                                max-width: 100%;
                                max-height: 100%;
                            }
                        }

                        .coins-price {
                            color: #fff;
                            margin-left: 5px;
                        }
                    }

                    .coins-btn:hover {
                        border: 1px solid #fff;
                        background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                    }
                }
            }
        }
    }
}
</style>
