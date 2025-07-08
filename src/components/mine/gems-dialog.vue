<template>
    <div class="gems-dialog">
        <div class="gems-box">
            <div class="benefits-close-btn pointer" @click="setStore.showGemsDialog = false">
                <img src="@/assets/pic/close.png" alt="">
            </div>
            <div class="gems-message-title">"Oops, you're running low on gems~"</div>
            <div class="gems-get-pro">
                <div class="get-pro-icon"><img src="@/assets/pic/sublogo.png" alt=""></div>
                <div class="get-pro-img"><img src="@/assets/pic/get-pro2.png" alt=""></div>
                <div class="get-pro-text">Get Free Daily Gems!</div>
            </div>
            <div class="gems-count-box">
                <div class="gems-count">
                    <div class="gems-count-text">Get Free Daily Gems!</div>
                    <div class="gems-count-line">
                        <div class="coins-icon"><img src="@/assets/pic/coins.png" alt=""></div>
                        <div class="coins-count">{{ user.gems || 0 }}</div>
                    </div>
                </div>
                <div class="gems-count-bg"><img src="@/assets/pic/coins-bg2.png" alt=""></div>
            </div>
            <div class="group">
                <div class="item pointer" v-for="i in coinsArr" :key="i.title">
                    <div class="coins">
                        <div class="coins-bouns">
                            <div class="coins-count">{{ i.title }}</div>
                            <div class="coins-img" :class="i.icon === 'Pro_icon_large' ? 'large' : ''">
                                <img :src="require(`@/assets/pic/${i.icon}.png`)" alt="">
                            </div>
                        </div>
                        <div class="coins-pre">
                            <div class="pre-bonus" v-if="i.bonus">+{{ i.bonus }} Bonus</div>
                            <div class="pre-message" v-if="i.messages">
                                <div class="message-count">+{{ i.messages }}</div>
                                <div class="message-img">
                                    <img src="@/assets/pic/message.png" alt="">
                                </div>
                            </div>
                        </div>
                        <div class="like-img" v-if="i.islike"><img src="@/assets/pic/store-like.png" alt=""></div>
                    </div>
                    <div class="price-box" @click="handleBuyGemsClick(i)">
                        <div class="group-item-price">{{ i.price }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist";
import { ref, inject } from "vue";
import { useMainStore } from "@/store/main";
import { ElLoading } from 'element-plus'
import { commonOnlyPay } from "@/utils/onlypay";

const action = inject('actionDialog') // action弹窗

const mainStore = useMainStore();
const user = mainStore.user || { gems: 0 };
const setStore = settingStore();

const coinsArr = ref([{
    bonus: 260,
    icon: "Pro_icon_small",
    islike: false,
    messages: 0,
    price: "$ 9.99",
    productid: "item1",
    quantity: 1,
    subtitle: "",
    title: "260",
}, {
    bonus: 520,
    icon: "Pro_icon_largest",
    islike: false,
    messages: 0,
    price: "$ 19.99",
    productid: "item2",
    quantity: 1,
    subtitle: "",
    title: "520",
}, {
    bonus: 1500,
    icon: "Pro_icon_ultra",
    islike: false,
    messages: 0,
    price: "$ 49.99",
    productid: "item3",
    quantity: 1,
    subtitle: "",
    title: "1500",
}, {
    bonus: 0,
    icon: "Pro_icon_smallest",
    islike: true,
    messages: 100,
    price: "$ 4.99",
    productid: "item4",
    quantity: 1,
    subtitle: "",
    title: "100",
}, {
    bonus: 0,
    icon: "Pro_icon_medium",
    islike: true,
    messages: 220,
    price: "$ 9.99",
    productid: "item5",
    quantity: 1,
    subtitle: "",
    title: "220",
}, {
    bonus: 0,
    icon: "Pro_icon_large",
    islike: false,
    messages: 500,
    price: "$ 19.99",
    productid: "item6",
    quantity: 1,
    subtitle: "",
    title: "660",
}])

// 购买失败, 弹出action弹窗
const handleBuyFailed = () => {
    action({
        title: 'Failed',
        message: 'Failed to purchase gems',
        type: 'fail',
        visible: true,
        confirmText: 'OK',
    })
}

const buyGems = (user, item) => {
    // 购买宝石
    const loading = ElLoading.service({
        lock: true,  // 锁定页面滚动
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })
    commonOnlyPay({
        userId: user.user_id,
        priceStr: item.price,
        frontEndCallbackPathname: "/#/home?status=pay-success",
        backEndCallbackPathname: "/#/home",
        setmeal: {
            name: "Gems",
            category: "digital",
            sku: "SKU12345",
            url: "https://your-site.com/item/sku12345",
            unitPrice: item.price,
            quantity: 1,
        }
    }).then(res => {
        if (res.status === 200) {
            // 购买成功, 跳转支付页面
            window.location.href = res.data.payUrl
        }
        else {
            handleBuyFailed()
        }
    }).catch(err => {
        console.log(err)
        handleBuyFailed()
    }).finally(() => {
        loading.close()
    })
}

const canBuyGems = (user) => {
    console.log("user", user)
    return user && user.user_id && user.user_id !== ''
}

const handleBuyGemsClick = (item) => {
    // 测试用, 正式环境需要删除
    if (canBuyGems(user) || true) {
        buyGems({ user_id: 'f54a2cf7-d5fa-4498-9275-6c7563fd0f44' }, item)
    }
    else {
        handleBuyFailed()
    }
}
</script>

<style lang="scss" scoped>
.gems-dialog {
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

    .gems-box {
        border: 2px solid #9483FF;
        width: 726px;
        max-height: 900px;
        border-radius: 46px;
        background: linear-gradient(to bottom, #2A1651, #120E2C);
        padding: 20px;
        overflow-y: auto;
        padding-bottom: 30px;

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
            height: 70px;
            display: flex;
            align-items: center;
            border-radius: 35px;
            background-color: #40306D;
            border: 1px solid #7D70B6;
            padding: 20px;

            .get-pro-icon {
                width: 50px;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .get-pro-img {
                width: 120px;
                margin: 0 30px;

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

        .gems-count-box {
            width: 100%;
            height: 80px;
            border-radius: 10px;
            background: linear-gradient(to right, #572FBD, #28154D);
            display: flex;
            align-items: center;
            position: relative;
            margin-top: 30px;

            .gems-count-bg {
                height: 72px;
                margin-left: auto;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .gems-count {
                margin-left: 20px;

                .gems-count-text {
                    color: #D5BCFF;
                    font-size: 18px;
                }

                .gems-count-line {
                    display: flex;
                    align-items: center;

                    .coins-count {
                        color: #fff;
                        font-size: 20px;
                        font-weight: 500;
                        margin-left: 5px;
                    }

                    .coins-icon {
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
                }
            }
        }

        .group {
            width: 100%;
            display: flex;
            justify-content: space-around;
            flex-wrap: wrap;
            margin-top: 20px;

            .item {
                width: 180px;
                height: 180px;
                border-radius: 20px;
                border: 1px solid #786BAE;
                overflow: hidden;
                position: relative;
                margin: 10px 0;

                .coins {
                    background: #AEA1FE1A;
                    width: 100%;
                    height: 100px;
                    position: relative;
                    padding-top: 5px;

                    .coins-bouns {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        .coins-count {
                            color: white;
                            font-size: 20px;
                            margin-right: 30px;
                        }

                        .coins-img {
                            width: 50px;
                            height: 50px;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            img {
                                max-width: 100%;
                                max-height: 100%;
                            }
                        }

                        .large {
                            width: 60px;
                            height: 60px;
                        }
                    }

                    .coins-pre {
                        width: 100%;

                        .pre-bonus {
                            width: 100%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background-image: linear-gradient(to right, #F8F9FF, #B0BBFC, #D4FBFF);
                            -webkit-background-clip: text;
                            -moz-background-clip: text;
                            background-clip: text;
                            color: transparent;
                            font-size: 20px;
                        }

                        .pre-message {
                            width: 100%;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            .message-count {
                                font-size: 20px;
                                color: #fff;
                                margin-right: 10px;
                            }

                            .message-img {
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

                    .like-img {
                        position: absolute;
                        top: 0;
                        right: 0;
                        width: 40px;
                        height: 40px;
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

                .price-box {
                    width: 100%;
                    height: 80px;
                    display: flex;
                    align-items: center;
                    justify-content: center;

                    .group-item-price {
                        display: inline-block;
                        height: 40px;
                        line-height: 40px;
                        padding: 0px 30px;
                        border-radius: 12px;
                        border: 1px solid #FFFFFF;
                        font-size: 20px;
                        transition: all .2s;

                        &:hover {
                            border: 1px solid transparent;
                            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                        }
                    }
                }
            }
        }
    }
}
</style>