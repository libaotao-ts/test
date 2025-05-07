<script setup>
import TopMessage from '@/components/mine/top-message.vue';
import { getStoreSetting } from '@/utils/api'
import { useRouter } from 'vue-router';
import { onMounted, ref, inject } from 'vue';
import { useMainStore } from '@/store/main';
import { useMediaQuery } from '@vueuse/core';

const action = inject('actionDialog') // action弹窗
const mainStore = useMainStore();
const router = useRouter();
const isBelow = useMediaQuery('(max-width: 767px)');

onMounted(() => {
    storeSetting()
})

const stores = {
    store: {
        subscription: [
            {
                title: 'Weekly',
                price: '$5.99',
                weeklyPrice: '',
                productid: 'weekly',
                options: [
                    '100 messages/day',
                    '5 gems/day',
                    'Upgrade model',
                    'Skip the queue for priority chat',
                    'Faster responses'
                ]
            },
            {
                title: 'Yearly',
                price: '$98.99',
                weeklyPrice: '$1.80',
                productid: "yearly",
                options: [
                    'Unlimited messages/day',
                    '20 gems/day',
                    '3 Advanced characters',
                    'Upgrade model',
                    'Skip the queue for priority chat',
                    'Faster responses'
                ]
            },
            {
                title: 'Monthly',
                price: '$14.99',
                weeklyPrice: '$3.49',
                productid: "monthly",
                options: [
                    '200 messages/day',
                    '10 gems/day',
                    '1 Advanced characters',
                    'Upgrade model',
                    'Skip the queue for priority chat',
                    'Faster responses'
                ]
            }
        ],
        purchase: [
            {
                bonus: 260,
                icon: 'Pro_icon_small',
                islike: false,
                message: 0,
                price: '$ 9.99',
                productid: 'item1',
                quantity: 1,
                extra: 260,
            },
            {
                bonus: 520,
                icon: 'Pro_icon_largest',
                islike: false,
                message: 0,
                price: '$ 19.99',
                productid: 'item2',
                quantity: 1,
                extra: 520,
            },
            {
                bonus: 1500,
                icon: 'Pro_icon_ultra',
                islike: false,
                message: 0,
                price: '$ 49.99',
                productid: 'item3',
                quantity: 1,
                extra: 1500,
            },
            {
                bonus: 100,
                icon: 'Pro_icon_smallest',
                islike: true,
                message: 100,
                price: '$ 4.99',
                productid: 'item4',
                quantity: 1,
                extra: 0,
            },
            {
                bonus: 220,
                icon: 'Pro_icon_medium',
                islike: true,
                message: 220,
                price: '$ 9.99',
                productid: 'item5',
                quantity: 1,
                extra: 0,
            },
            {
                bonus: 660,
                icon: 'Pro_icon_large',
                islike: false,
                message: 500,
                price: '$ 19.99',
                productid: 'item6',
                quantity: 1,
                extra: 0,
            },
        ],
        exchange_list: [
            {
                product_id: "redeem1",
                gems: 100,
                message: 100
            },
            {
                product_id: "redeem2",
                gems: 500,
                message: 500
            },
            {
                product_id: "redeem3",
                gems: 1000,
                message: 1000
            }
        ],
    }
}

const subscription = [

]

const coinsArr = ref([])

// const coinsArr = ref([{
//     bonus: 260,
//     icon: "Pro_icon_small",
//     islike: false,
//     messages: 0,
//     price: "$ 9.99",
//     productid: "item1",
//     quantity: 1,
//     subtitle: "",
//     title: "260",
// }, {
//     bonus: 520,
//     icon: "Pro_icon_largest",
//     islike: false,
//     messages: 0,
//     price: "$ 19.99",
//     productid: "item2",
//     quantity: 1,
//     subtitle: "",
//     title: "520",
// }, {
//     bonus: 1500,
//     icon: "Pro_icon_ultra",
//     islike: false,
//     messages: 0,
//     price: "$ 49.99",
//     productid: "item3",
//     quantity: 1,
//     subtitle: "",
//     title: "1500",
// }, {
//     bonus: 0,
//     icon: "Pro_icon_smallest",
//     islike: true,
//     messages: 100,
//     price: "$ 4.99",
//     productid: "item4",
//     quantity: 1,
//     subtitle: "",
//     title: "100",
// }, {
//     bonus: 0,
//     icon: "Pro_icon_medium",
//     islike: true,
//     messages: 220,
//     price: "$ 9.99",
//     productid: "item5",
//     quantity: 1,
//     subtitle: "",
//     title: "220",
// }, {
//     bonus: 0,
//     icon: "Pro_icon_large",
//     islike: false,
//     messages: 500,
//     price: "$ 19.99",
//     productid: "item6",
//     quantity: 1,
//     subtitle: "",
//     title: "660",
// }])

// 获取购买配置项
const storeSetting = async () => {
    try {
        const res = await getStoreSetting()

        console.log(res);

        if (Array.isArray(res.store.subscription) && res.store.subscription.length) {
            console.log(res.store.subscription);
        }

        if (Array.isArray(res.store.consumable.productlist) && res.store.consumable.productlist.length) {
            coinsArr.value = res.store.consumable.productlist
            console.log(res.store.consumable.productlist);
        }
    } catch (error) {
        console.error('get store 请求失败:', error);
    }
};

// stripe购买
const stripePurchase = async () => {
    const a = "";
    const b = "";
    const c = mainStore.user?.user_id;
    const d = 'conis_1000';
    const e = 4.99;
    const sandbox = 1;
    const checkout = 1;
    const source = 100;
    const callbackurl = encodeURIComponent(
        // "https://devs2.aiplus2.com/order/receipt"
        "https://mapi.bestiglikes.com/order/receipt"
    );
    const url = `https://www.soloservicesonline.com/stripe-pay.php?a=${a}&b=${b}&c=${c}&d=${d}&e=${e}&checkout=${checkout}&source=${source}&callbackurl=${callbackurl}&sandbox=${sandbox}`;
    window.open(url);
}

// 测试购买
const testStore = () => {
    action({
        title: 'Still under development',
        message: 'This function is still under development',
        type: 'fail',
        confirmText: 'Yes',
    })
}
</script>

<template>
    <div class="store-page">
        <header>
            <div class="logo pointer" @click="router.go(-1)" v-if="!isBelow">
                <img src="@/assets/pic/logo.png" alt=""> <span>AI Chat</span>
            </div>
            <div>
                <TopMessage class="top-menu"></TopMessage>
            </div>
        </header>
        <main>
            <div class="aiChat">
                <div class="tit">
                    <img src="@/assets/pic/crown.png" alt="">
                    <span class="transColor">AI Chat</span>
                    <div class="pro">Pro</div>
                </div>
                <div class="desc">Upgrade your experience and unleash your imagination with advanced features</div>
                <div class="group">
                    <div class="item">
                        <div>
                            <div class="item-time-text">Weekly</div>
                            <div class="item-price"><span>$</span>5.99</div>
                            <div class="item-weekly-price"></div>
                            <div class="line"></div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>100</span> messages/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>5</span> gems/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Upgrade model</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Skip th queue for priority chat</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Fast responses</div>
                            </div>
                            <div class="item-bottom-btn pointer" @click="testStore">Buy Now</div>
                        </div>
                    </div>
                    <div class="item">
                        <div>
                            <div class="item-popular">Most Popular</div>
                            <div class="item-time-text">Yearly</div>
                            <div class="item-price"><span>$</span>98.99</div>
                            <div class="item-weekly-price">$1.80<span>/Weekly</span></div>
                            <div class="line"></div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>Unlimited</span> messages/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>20</span> gems/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>3</span> Advanced characters</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Upgrade model</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Skip th queue for priority chat</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Fast responses</div>
                            </div>
                            <div class="item-bottom-btn pointer" @click="testStore">Buy Now</div>
                        </div>
                    </div>
                    <div class="item">
                        <div>
                            <div class="item-time-text">Monthly</div>
                            <div class="item-price"><span>$</span>14.99</div>
                            <div class="item-weekly-price">$3.49<span>/Weekly</span></div>
                            <div class="line"></div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>200</span> messages/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>10</span> gems/day</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text"><span>1</span> Advanced characters</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Upgrade model</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Skip th queue for priority chat</div>
                            </div>
                            <div class="item-options">
                                <div class="item-options-icon"><el-icon color="#fff">
                                        <Check />
                                    </el-icon></div>
                                <div class="item-options-text">Fast responses</div>
                            </div>
                            <div class="item-bottom-btn pointer" @click="testStore">Buy Now</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="moreGems">
                <div class="tit"><span class="transColor">Get More Gems</span>
                </div>
                <div class="desc">
                    <p><img src="@/assets/pic/coinsIcn.png" alt="">50 gems for one character image</p>
                    <p><img src="@/assets/pic/coinsIcn.png" alt="">100 gems for one popular character</p>
                </div>
                <div class="group">
                    <div class="item pointer" v-for="i in coinsArr">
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
                        <div class="price-box" @click="testStore">
                            <div class="group-item-price">{{ i.price }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    </div>
</template>

<style lang="scss" scoped>
@media (max-width: 767px) {
    .store-page {
        header {
            padding-left: 0;
        }
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .store-page {
        header {
            padding-left: 0;
        }
    }
}

@media (min-width: 992px) {
    .store-page {
        header {
            padding-left: 100px;
        }
    }
}

.store-page {
    width: 100vw;
    height: 100%;

    header {
        width: 100%;
        height: 48px;
        display: flex;
        justify-content: space-between;
        // min-width: 900px;

        .logo {
            font-size: 24px;
            font-weight: 1000;
            display: flex;
            align-items: center;

            img {
                width: 48px;
                height: 48px;
            }

            span {
                margin-left: 10px;
            }
        }
    }

    main {
        .transColor {
            color: transparent;
            background: linear-gradient(65.61deg, #FFFFFF 9.57%, #B1C3FF 24.62%, #D7C7ED 53.86%, #D6FFFF 87.13%);
            background-clip: text;
            -webkit-background-clip: text;
        }

        .aiChat {
            // min-width: 900px;
            margin-top: 20px;

            .tit {
                height: 56px;
                display: flex;
                align-items: center;
                justify-content: center;

                >img {
                    width: 48px;
                    height: 48px;
                }

                >span {
                    font-size: calc(16px + 0.7vw);
                    display: block;
                    margin: 0 20px;
                }

                .pro {
                    width: 76px;
                    height: 36px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    border-radius: 18px;
                    color: white;
                    font-size: calc(16px + 0.5vw);
                    background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                }
            }

            .desc {
                text-align: center;
                font-size: calc(14px + 0.6vw);
            }

            .group {
                margin: 44px auto 0;
                height: 677px;
                display: flex;
                justify-content: center;
                align-items: end;

                >.item {
                    width: 385px;
                    height: 627px;
                    border-radius: 40px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    overflow: hidden;
                    // border: 1px solid #786BAE;

                    >div {
                        width: calc(100% - 2px);
                        height: calc(100% - 2px);
                        background: #281A3F;
                        border-radius: 40px;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        position: relative;

                        .item-popular {
                            width: 70%;
                            height: 60px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: calc(14px + 0.7vw);
                            font-weight: 500;
                            background-color: #9D74FE;
                            border-radius: 0 0 20px 20px;
                            color: #fff;
                            text-align: center;
                        }

                        .item-time-text {
                            width: 100px;
                            height: 40px;
                            border: 1px solid #C2CCFF;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            border-radius: 20px;
                            margin-top: 30px;
                            font-weight: 500;
                        }

                        .item-price {
                            font-size: calc(16px + 1vw);
                            margin-top: 15px;
                            color: #fff;
                            font-weight: 600;

                        }

                        .item-weekly-price {
                            width: 100%;
                            height: 30px;
                            text-align: center;
                            color: #fff;

                            span {
                                color: #9F92C1;
                            }
                        }

                        .line {
                            width: 60%;
                            height: 1px;
                            background-color: rgba(204, 174, 243, 0.5);
                            margin-bottom: 10px;
                        }

                        .item-options {
                            display: flex;
                            align-items: center;
                            width: 90%;
                            margin-bottom: 10px;

                            .item-options-icon {
                                width: 24px;
                                height: 24px;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                border-radius: 50%;
                                background-color: #665096;
                                margin-right: 15px;
                            }

                            .item-options-text {
                                font-size: calc(14px + 0.4vw);
                                color: #9F92C1;
                            }

                            span {
                                color: #fff;
                                font-size: calc(14px + 0.4vw);
                            }
                        }

                        .item-bottom-btn {
                            position: absolute;
                            bottom: 10%;
                            width: 45%;
                            height: 50px;
                            background-color: #5F576B;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: #fff;
                            font-size: calc(14px + 0.4vw);
                            border-radius: 12px;
                        }

                        .item-bottom-btn:hover {
                            border: 1px solid transparent;
                            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                        }
                    }

                }




                >.item:nth-child(1) {
                    position: relative;
                    right: -16px;
                }

                >.item:nth-child(2) {
                    align-self: start;
                    position: relative;
                    z-index: 9;
                    height: 677px;

                    >div {
                        background: linear-gradient(to bottom, #752AEF, #281A3F 100%, rgba(0, 0, 0, .2));

                        .item-time-text {
                            border: 1px solid #F83F45;
                            color: #FF9D73;
                            margin-top: 20px;
                        }

                        .item-price {
                            color: #F83F45;
                        }

                        .item-options {
                            .item-options-icon {
                                background-color: #9D74FE;
                            }
                        }

                        .item-bottom-btn {
                            border: 1px solid transparent;
                            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                        }
                    }
                }

                >.item:nth-child(3) {
                    position: relative;
                    left: -16px;

                    >div {
                        .item-time-text {
                            border: 1px solid #E3D9BE;
                            color: #E3D9BE;
                        }

                        .item-options {
                            .item-options-icon {
                                margin-left: 20px;
                            }
                        }
                    }
                }

            }
        }

        .moreGems {
            margin-top: 40px;

            .tit {
                text-align: center;
                height: 56px;
                justify-content: center;
                align-items: center;

                span {
                    font-size: calc(16px + 1vw);
                }
            }

            .desc {
                margin-top: 30px;

                p {
                    height: 48px;
                    font-size: calc(14px + 0.6vw);
                    line-height: 48px;
                    text-align: center;

                    img {
                        width: 38px;
                        height: 38px;
                        margin-right: 12px;
                    }
                }
            }

            .group {
                max-width: 1100px;
                margin: 45px auto;
                display: flex;
                justify-content: space-between;
                flex-wrap: wrap;
                padding: 0 10px;
                // display: grid;
                // grid-template-rows: repeat(2, 1fr);
                // grid-template-columns: repeat(3, 1fr);
                // gap: 20px;

                .item {
                    width: 30%;
                    border-radius: 18px;
                    border: 1px solid #786BAE;
                    overflow: hidden;
                    margin-bottom: 48px;
                    position: relative;

                    .coins {
                        background: #AEA1FE1A;
                        width: 100%;
                        height: 200px;
                        position: relative;
                        padding-top: 10px;

                        .coins-bouns {
                            width: 100%;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            .coins-count {
                                color: white;
                                font-size: calc(14px + 0.5vw);
                                margin-right: 30px;
                            }

                            .coins-img {
                                width: 100px;
                                height: 100px;
                                display: flex;
                                align-items: center;
                                justify-content: center;

                                img {
                                    max-width: 100%;
                                    max-height: 100%;
                                }
                            }

                            .large {
                                width: 140px;
                                height: 140px;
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
                                font-size: calc(14px + 0.5vw);
                            }

                            .pre-message {
                                width: 100%;
                                display: flex;
                                align-items: center;
                                justify-content: center;

                                .message-count {
                                    font-size: calc(14px + 0.5vw);
                                    color: #fff;
                                    margin-right: 10px;
                                }

                                .message-img {
                                    width: 50px;
                                    height: 50px;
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
                            width: 60px;
                            height: 60px;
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
                        // height: 116px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 15px 0 10px 0;

                        .group-item-price {
                            width: 100%;
                            display: inline-block;
                            // height: 60px;
                            // line-height: 60px;
                            padding: 5px 10px;
                            border-radius: 12px;
                            border: 1px solid #FFFFFF;
                            font-size: calc(14px + 0.5vw);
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
}
</style>