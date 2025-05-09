<template>
    <div class="benefits">
        <div class="benefits-box">
            <div class="benefits-close-btn pointer" @click="setStore.showBenefits = false">
                <img src="@/assets/pic/close.png" alt="">
            </div>
            <div class="benefits-header">
                <div class="benefits-gift-img"><img src="@/assets/pic/gift.png" alt=""></div>
                <div class="benefits-title">Benefits Center</div>
                <div class="benefits-star"><img src="@/assets/pic/star.png" alt=""></div>
                <div class="benefits-coins-box pointer" @click="clickCoins">
                    <div class="benefits-coins-img"><img src="@/assets/pic/coins.png" alt=""></div>
                    <div class="benefits-coins-count">{{ gems }}</div>
                </div>
            </div>
            <div class="benefits-item" v-for="item in dialyTask" :key="item.task_id">
                <div class="benefits-item-icon"><img src="../../assets/pic/sublogo.png" alt=""></div>
                <div class="benefits-item-text-box">
                    <div class="benefits-item-title">{{ item.title }}</div>
                    <div class="benefits-item-span">{{ item.subtitle }}</div>
                </div>
                <div class="benefits-item-coins">
                    <img src="@/assets/pic/coins2.png" alt="">
                    <div class="benefits-item-coins-count">{{ item.reward }}</div>
                </div>
                <div class="benefits-item-btn" :class="item.state ? item.state === 1 ? 'item-btn1' : 'item-btn2' : ''"
                    @click="claimTask(item)">{{ item.state ? 'Claim' : 'Go' }}</div>
            </div>
            <div class="benefit-center">
                <div class="benefit-center-left">
                    <div class="benefit-center-left-title">Daily Tasks</div>
                    <div class="benefit-center-left-span">Complete Tasks To Get Gems</div>
                </div>
                <div class="benefit-center-right"><img src="@/assets/pic/coinsIcn.png" alt=""></div>
            </div>
            <div class="benefits-item" v-for="item in taskArr" :key="item.task_id">
                <div class="benefits-item-icon"><img :src="require(`@/assets/pic/${item.icon}.png`)" alt=""></div>
                <div class="benefits-item-text-box">
                    <div class="benefits-item-title">{{ item.title }}</div>
                    <div class="benefits-item-span">{{ item.subtitle }}</div>
                </div>
                <div class="benefits-item-coins">
                    <img src="@/assets/pic/coins2.png" alt="">
                    <div class="benefits-item-coins-count">{{ item.reward }}</div>
                </div>
                <div class="benefits-item-btn" :class="item.state ? item.state === 1 ? 'item-btn1' : 'item-btn2' : ''"
                    @click="claimTask(item)">{{ item.state ? 'Claim' : 'Go' }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist";
import { router } from "@/router";
import { getTask, getTaskReward } from '@/utils/api'
import { onMounted, ref } from "vue";
import { useMainStore } from "@/store/main";
import { storeToRefs } from "pinia";
import { ElLoading } from 'element-plus'
import { parseActionParams } from "@/utils/global";
import { useMediaQuery } from '@vueuse/core';

const isBelow = useMediaQuery('(max-width: 767px)');
const mainStore = useMainStore();
const { user } = storeToRefs(mainStore);
const setStore = settingStore();
const gems = ref(0)
const dialyTask = ref([
    {
        task_id: "a0537a2e-0c5d-4f9d-9a46-c086fc1cb234",
        icon: "sublogo",
        title: "Get Free Daily Gems",
        subtitle: "Subscribe and get 10 gems instantly.",
        reward: 10,
        action: "aichat://store",
        state: 0
    }
])
const taskArr = ref([
    {
        task_id: "3a35253f-900c-49e6-be44-837aa1c3adc7",
        icon: "conversation",
        title: "Daily Conversation",
        subtitle: "Have five conversations with any character.",
        reward: 10,
        action: "aichat://chat",
        state: 0
    },
    {
        task_id: "c663699b-d8e3-4d27-8804-526e2de2c68f",
        icon: "character",
        title: "Chat with 5 Characters Daily",
        subtitle: "Chat with 5 characters to get\ngems.(5/5)",
        reward: 10,
        action: "aichat://action?type=alert&title=tips&message=The reward has been claimed!&confirmTitle=Yes",
        state: 0
    },
    {
        task_id: "9ddf6fdb-efba-4180-b717-e8d701a3be86",
        icon: "checkin",
        title: "Rewards for Daily Check-In",
        subtitle: "Check in daily to get gems.",
        reward: 10,
        action: "aichat://action?type=alert&title=tips&message=The reward has been claimed!&confirmTitle=Yes",
        state: 0
    },
    {
        task_id: "7ae561ab-55bd-473d-b874-b1517798a555",
        icon: "time",
        title: "7:00-10:00, 11:00-15:00, 18:00-24:00",
        subtitle: "Get 10 coins at specific times.",
        reward: 5,
        action: "aichat://action?type=alert&title=tips&message=The reward has been claimed!&confirmTitle=Yes",
        state: 0
    }
])

const clickCoins = () => {
    setStore.showBenefits = false
    router.push('/store');
}

onMounted(async () => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    await mainStore.$hydrate()
    if (user.value) {
        await fetchTaskData()
        loading.close()
    } else {
        loading.close()
        watch(user, async (newValue) => {
            if (newValue) {
                await fetchTaskData()
            }
        });
    }
})

// 获取任务数据
const fetchTaskData = async () => {
    try {
        const res = await getTask({
            userId: user.value.user_id,
        })

        console.log(res);

        gems.value = res.gems
        if (Array.isArray(res.task) && res.task.length > 0) {
            dialyTask.value = res.task[0].tasks

            if (res.task.length > 1) {
                taskArr.value = res.task[1].tasks.filter(item => item.icon !== 'ads')
            }
        }
    } catch (error) {
        console.error('task 请求失败:', error);
    }
};


const claimTask = async (data) => {
    const obj = parseActionParams(data.action)

    if (obj.action === 'store') {
        setStore.showBenefits = false
        router.push('/store');
    }

    if (obj.action === 'chat') {
        setStore.showBenefits = false
        router.push('/home');
    }

    if (obj.action === 'reward') {
        const loading = ElLoading.service({
            lock: false,
            text: 'Loading',
            background: 'rgba(0, 0, 0, 0.7)',
            customClass: 'el-custom-loading'
        })

        try {
            const res = await getTaskReward({
                userId: user.value?.user_id,
                taskId: data.task_id,
            })
            console.log('getTaskReward 响应:', res);
            mainStore.updateUser()
            mainStore.queryUserHistory()
            await fetchTaskData()
            loading.close()

            setStore.showGetGems = true
            setStore.gemsCount = res.gems
        } catch (error) {
            console.error('getTaskReward 请求失败:', error);
            loading.close()
        }
    }
}
</script>

<style lang="scss" scoped>
.benefits {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0F0617E0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 99;

    .benefits-box {
        border: 2px solid #9483FF;
        width: 746px;
        // height: 700px;
        max-height: 800px;
        border-radius: 46px;
        background: linear-gradient(to bottom, #332940, #0E031D);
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

        .benefits-header {
            width: calc(100% - 20px);
            display: flex;
            align-items: center;
            position: relative;
            margin-left: 10px;
            margin-bottom: 20px;
            margin-top: 10px;

            .benefits-gift-img {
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

            .benefits-title {
                color: #fff;
                font-size: 20px;
                margin-left: 10px;
                font-weight: 500;
            }

            .benefits-star {
                width: 14px;
                height: 14px;
                position: absolute;
                left: 240px;
                top: 10px;

                img {
                    max-width: 14px;
                    max-height: 14px;
                }
            }

            .benefits-coins-box {
                display: flex;
                align-items: center;
                justify-content: center;
                margin-left: auto;
                border: 1px solid #fff;
                padding: 3px 10px;
                border-radius: 8px;

                .benefits-coins-img {
                    width: 22px;
                    height: 22px;

                    img {
                        width: 100%;
                        height: 100%;
                    }
                }

                .benefits-coins-count {
                    font-size: 14px;
                }
            }
        }

        .benefits-item {
            width: calc(100% - 20px);
            height: 60px;
            margin-left: 10px;
            display: flex;
            align-items: center;
            padding: 5px 10px;
            border: 1px solid #826EFE;
            border-radius: 12px;
            margin-top: 20px;

            .benefits-item-icon {
                width: 60px;
                height: 100%;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .benefits-item-text-box {
                .benefits-item-title {
                    color: #fff;
                }

                .benefits-item-span {
                    color: #A28FAD;
                    font-size: 12px;
                    margin-top: 3px;
                }
            }

            .benefits-item-coins {
                width: 40px;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-left: auto;
                margin-right: 15px;
                position: relative;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }

                .benefits-item-coins-count {
                    position: absolute;
                    font-size: 12px;
                    bottom: 5px;
                }
            }

            .benefits-item-btn {
                width: 65px;
                height: 70%;
                background-color: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid #E34EDB;
                border-radius: 8px;
                color: #E34EDB;
                cursor: pointer;
            }

            .item-btn1 {
                color: #fff;
                background: linear-gradient(to right, #9D74FE, #814FFF);
                border: none;
            }

            .item-btn2 {
                color: #fff;
                background-color: gray;
                border: none;
                cursor: default;
            }
        }

        .benefit-center {
            width: calc(100% - 20px);
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;
            margin-left: 10px;
            margin-bottom: 20px;
            margin-top: 30px;

            .benefit-center-left {
                color: #fff;

                .benefit-center-left-span {
                    color: #A28FAD;
                    font-size: 14px;
                    margin-top: 5px;
                }
            }

            .benefit-center-right {
                width: 50px;
                height: 50px;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }
        }
    }
}
</style>