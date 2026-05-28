<template>
    <div class="get-gems-dialog">
        <div class="get-gems-box">
            <div class="benefits-close-btn pointer" @click="setStore.showGetGems = false">
                <img src="@/assets/pic/close2.png" alt="">
            </div>
            <div class="gems-box">
                <div class="gems-count">+ {{ setStore.rewardGemsCount }} {{ t('gems.gemsUnit') }}</div>
            </div>
            <div class="gems-btn pointer" @click="setStore.showGetGems = false">{{ t('common.confirm') }}</div>
        </div>
    </div>
</template>

<script setup>
import { settingStore } from '@/store/notPresist'
import { useI18n } from 'vue-i18n'

const setStore = settingStore()
const { t } = useI18n()
</script>

<style lang="scss" scoped>
.get-gems-dialog {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    // background: #0F0617E0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;

    .get-gems-box {
        width: 526px;
        height: 500px;
        border-radius: 46px;
        padding: 20px;
        overflow-y: auto;
        padding-bottom: 50px;
        background-image: url('@/assets/pic/get-gems-bg.png');
        background-size: 100% 100%;
        background-repeat: no-repeat;
        overflow: hidden;
        position: relative;

        .benefits-close-btn {
            width: 32px;
            height: 32px;
            margin-left: auto;

            img {
                width: 100%;
                height: 100%;
            }
        }

        .gems-box {
            width: 160px;
            height: 160px;
            background-image: url('@/assets/pic/get-gems-img.png');
            background-size: 100% 100%;
            background-repeat: no-repeat;
            overflow: hidden;
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);

            .gems-count {
                position: absolute;
                width: 100%;
                text-align: center;
                bottom: 8%;
                left: 50%;
                transform: translate(-50%, 0);
                font-weight: bold;
                color: #fff;
            }
        }

        .gems-btn {
            position: absolute;
            bottom: 8%;
            width: 260px;
            height: 70px;
            background-image: url('@/assets/pic/get-gems-btn.png');
            background-size: 100% 100%;
            background-repeat: no-repeat;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
            color: #fff;
            left: 50%;
            transform: translate(-50%, 0);
        }
    }
}
</style>
