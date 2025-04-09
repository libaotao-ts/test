<template>
    <div class="creation">
        <div class="tit">My Creation</div>
        <!-- <div class="creation-container"></div> -->
        <div class="creation-default">
            <div class="default-img"><img src="@/assets/pic/creat-default.png" alt=""></div>
            <div class="default-text">Want your own AI companion? <span class="pointer" @click="router.push('/create-center')">Create</span> your first character</div>
        </div>
        <!-- <div class="tit" style="margin-top: 40px;">Clone From</div> -->
        <!-- <div class="creation-container"></div> -->
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<style lang="scss" scoped>
.creation{
    .tit {
        width: 100%;
        line-height: 36px;
        font-weight: 900;
        font-size: 26px;
        color: white;
        margin: 24px 0;
    }

    .creation-container{
        width: 100%;

    }

    .creation-default{
        width: 100%;

        .default-img{
            width: 200px;
            height: 100px;
            margin: 100px auto 40px auto;

            img{
                max-width: 100%;
                max-height: 100%;
            }
        }

        .default-text{
            text-align: center;
            color: #B3A6BF;
            font-size: 18px;

            span{
                color: #826EFE;
            }
        }
    }
}
</style>