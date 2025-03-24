<script setup>
import { useMainStore } from "@/store/main";
import { defineEmits } from "vue";

const emit = defineEmits(['unlockFn']);

const mainStore = useMainStore();

// show claim
function unlockFn() {
    emit('unlockFn', false);
}

</script>

<template>
    <div @click="unlockFn" class="unlock-character">
        <div @click.stop class="unlock-inner">
            <div class="unlock">
                <img src="@/assets/pic/char-unlock.png" alt="">
            </div>
            <div class="unlock-box-content">
                <h2>Unlock Character</h2>
                <p>After spending gems to unlock it, you can chat with this character and many more features.</p>
            </div>
            <div @click="unlockFn" class="button unlock-btn pointer">Unlock Character</div>
            <div @click="unlockFn" class="button cancel-btn pointer">Cancel</div>
        </div>
    </div>
</template>

<style lang="scss">
.unlock-character {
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

    >.unlock-inner {
        padding-top: 13px;
        box-sizing: border-box;
        width: 645px;
        height: 556px;
        border-radius: 44px;
        background: url('@/assets/pic/unlock-character-bg.png') no-repeat;
        background-size: cover;

        >.unlock {
            width: 128px;
            height: 128px;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin: 0 auto;
            background-color: #fff;

            img {
                width: 83px;
                height: 83px;
            }
        }

        >.unlock-box-content {
            color: #202020;

            h2 {
                font-size: 30px;
                text-align: center;
                margin: 24px auto 14px;
                color: #202020;
            }

            p {
                color: #202020;
                width: 482px;
                line-height: 21px;
                font-size: 18px;
                text-align: center;
                margin: 0 auto 50px;

            }
        }

        >.button {
            width: 425px;
            height: 70px;
            line-height: 70px;
            border-radius: 8px;
            margin: 0 auto 14px;
            font-size: 26px;
            text-align: center;
            color: #ADABB4;
        }

        >.unlock-btn {
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            color: #fff;
        }
    }



}
</style>