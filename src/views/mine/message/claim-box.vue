<script setup>
import { useMainStore } from '@/store/main'
import { useI18n } from 'vue-i18n'
const mainStore = useMainStore()
const { t } = useI18n()

// show claim
function colseClaim() {
  const date = new Date()
  const today = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
  mainStore.showClaimData.time = today
  mainStore.showClaimData.show = false
}

</script>

<template>
    <div class="claim-box">
        <div class="claim-box-inner">
            <span @click="colseClaim" class="material-icons pointer">close</span>
            <div class="claim-box-content">
                <h2>{{ t('claim.dailyGemsTitle') }}</h2>
                <p>{{ t('claim.dailyGemsDesc') }}</p>
                <div class="coins">
                    <span>10</span>
                    <img src="@/assets/pic/coins.png" alt="">
                </div>
            </div>
            <div @click="colseClaim" class="claim-btn pointer">{{ t('claim.claim') }}</div>
        </div>
    </div>
</template>

<style lang="scss">
.claim-box {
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

    >.claim-box-inner {
        background: #826EFE38;
        backdrop-filter: blur(18px);
        border: 2px solid #826EFE;
        width: 746px;
        height: 746px;
        border-radius: 46px;
        position: relative;
        box-sizing: border-box;
        padding: 78px 25px 0;

        .material-icons {
            position: absolute;
            top: 20px;
            right: 20px;
            width: 44px;
            height: 44px;
            font-size: 36px;
        }

        .claim-box-content {
            h2 {
                font-size: 50px;
            }

            p {
                font-size: 36px;
                color: #CBB7F8;

            }

            .coins {
                font-size: 90px;
                font-weight: 700;
                width: 100%;
                display: flex;
                justify-content: center;
                align-items: center;

                img {
                    width: 139px;
                    height: 123px;
                }
            }
        }

        .claim-btn {
            width: 655px;
            height: 113px;
            border-radius: 12px;
            background: #8F3EE1;
            color: white;
            font-weight: 700;
            font-size: 44px;
            text-align: center;
            line-height: 113px;
            margin: 66px auto 0;
        }
    }
}
</style>
