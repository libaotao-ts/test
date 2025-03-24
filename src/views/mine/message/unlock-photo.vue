<script setup>
import { defineEmits } from "vue";

const emit = defineEmits(['changeUnlockFlag']);


// show claim
function unlockFn() {
    emit('changeUnlockFlag', false);
}

</script>

<template>
    <div class="unlock-photo" @click="unlockFn">
        <div @click.stop class="unlock-inner">
            <div class="unlock">
                <img src="@/assets/pic/char-unlock.png" alt="">
            </div>
            <div class="unlock-box-content">
                <h2>Unlock Photo</h2>
                <p>After spending gems to unlock it, you can view all photos.</p>
            </div>
            <div @click="unlockFn" class="button allPhoto pointer">Unlock All Photos</div>
            <div @click="unlockFn" class="button thisPhoto pointer">Unlock This Photos</div>
            <div @click="unlockFn" class="button cancel-btn pointer">Cancel</div>
        </div>
    </div>
</template>

<style lang="scss">
.unlock-photo {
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
    transition: all 0.3s;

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

        .allPhoto {
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            color: #fff;
        }

        >.thisPhoto {
            box-sizing: border-box;
            border: 2px solid #814FFF;
            color: #814FFF;


        }

        >.unlock-btn {
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            color: #fff;
        }
    }

}
</style>