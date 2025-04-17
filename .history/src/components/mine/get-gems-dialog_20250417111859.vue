<template>
    <div class="get-gems-dialog">
        <div class="get-gems-box">
            <!-- <div class="benefits-close-btn pointer" @click="setStore.showGemsMessage = false">
                <img src="@/assets/pic/close.png" alt="">
            </div> -->
        </div>
    </div>
</template>

<script setup>

</script>

<style lang="scss" scoped>
.get-gems-dialog {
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

    .get-gems-box {
        width: 526px;
        height: 500px;
        border-radius: 46px;
        padding: 20px;
        overflow-y: auto;
        padding-bottom: 50px;
        background-image: url('@/assets/pic/get-gems-bg.png');
        background-size: 100% 100%;
    }
}
</style>