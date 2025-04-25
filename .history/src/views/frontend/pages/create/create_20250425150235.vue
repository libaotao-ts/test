<template>
    <div class="create-page content">
        <side-menu></side-menu>
        <main v-show="!showClone">
            <header v-if="!isBelow">
                <div class="create-btn pointer" @click="router.push('/create-center')"><img src="@/assets/pic/add.png" alt=""></div>
            </header>
            <creation @clone="clickClone"></creation>
        </main>

        <CreateClone @clone="clickClone" @back="clickBack" :show-clone="showClone" :cur-clone="curClone" :oc-arr="ocArr"></CreateClone>
    </div>
</template>

<script setup>
import creation from './creation.vue';
import { useRouter } from 'vue-router';
import CreateClone from './create-clone.vue';
import { ref } from 'vue';
import { useMediaQuery } from '@vueuse/core';

const isBelow = useMediaQuery('(max-width: 767px)');
const isMin = useMediaQuery('(max-width: 688px)');
const router = useRouter();
const showClone = ref(false);
const curClone = ref(null)
const ocArr = ref([]); // OC数据

const clickBack = () => {
    showClone.value = false;
}

const clickClone = (data , arr) => {
    showClone.value = true;
    curClone.value = data;
    // const newArr = arr.filter(item => item.uuid !== data.uuid);
    ocArr.value = arr;
}
</script>

<style lang="scss" scoped>
@media (max-width: 768px) {
    .create-page {
        padding-left: 0;
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .create-page {
        padding-left: 0;
    }
}

@media (min-width: 991px) {
    .create-page {
        padding-left: 242px;
    }
}

.create-page {
    width: 100%;
    height: 100vh;
    background-color: #20182e;
    overflow: auto;

    main {
        width: 100%;
        padding: 0 8px 0 24px;

        header {
            width: 100%;
            height: 386px;
            margin-bottom: 24px;
            margin-top: 30px;
            background-image: url('@/assets/pic/create-topimg.png');
            background-size: cover;
            background-repeat: no-repeat;
            position: relative;

            .create-btn {
                width: 60px;
                height: 60px;
                position: absolute;
                left: 50px;
                bottom: 50px;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }
        }
    }
}
</style>