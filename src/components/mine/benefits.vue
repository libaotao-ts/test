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
                <div class="benefits-item-btn">Go</div>
            </div>
            <div class="benefit-center">
                <div class="benefit-center-left">
                    <div class="benefit-center-left-title">Daily Tasks</div>
                    <div class="benefit-center-left-span">Complete Tasks To Get Gems</div>
                </div>
                <div class="benefit-center-right"><img src="@/assets/pic/coinsIcn.png" alt=""></div>
            </div>
            <div class="benefits-item" v-for="item in taskArr" :key="item.task_id">
                <div class="benefits-item-icon"><img :src="taskIcon(item.icon)" alt=""></div>
                <div class="benefits-item-text-box">
                    <div class="benefits-item-title">{{ item.title }}</div>
                    <div class="benefits-item-span">{{ item.subtitle }}</div>
                </div>
                <div class="benefits-item-coins">
                    <img src="@/assets/pic/coins2.png" alt="">
                    <div class="benefits-item-coins-count">{{ item.reward }}</div>
                </div>
                <div class="benefits-item-btn">GO</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from "@/store/notPresist";
import { router } from "@/router";
import { getTask } from '@/utils/api'
import { onMounted, ref } from "vue";

const setStore = settingStore();
const gems = ref(0)
const dialyTask = ref([])
const taskArr = ref([])

const clickCoins = () => {
    setStore.showBenefits = false
    router.push('/store');
}

onMounted(() => {
    fetchTaskData()
})

const taskIcon = (iconImg) => {
    switch (iconImg) {
        case 'time':
            return new URL('../../assets/pic/time.png', import.meta.url)
            break
        case 'checkin':
            return new URL('../../assets/pic/checkin.png', import.meta.url)
            break
        case 'conversation':
            return new URL('../../assets/pic/conversation.png', import.meta.url)
            break
        case 'character':
            return new URL('../../assets/pic/character.png', import.meta.url)
            break
    }

}

// 获取任务数据
const fetchTaskData = async () => {
    try {
        const res = await getTask()
        gems.value = res.gems
        if (Array.isArray(res.task) && res.task.length > 0) {
            dialyTask.value = res.task[0].tasks

            if (res.task.length > 1) {
                taskArr.value = res.task[1].tasks
            }
        }
    } catch (error) {
        console.error('task 请求失败:', error);
    }
};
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
        height: 700px;
        border-radius: 46px;
        background: linear-gradient(to bottom, #332940, #0E031D);
        padding: 20px;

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