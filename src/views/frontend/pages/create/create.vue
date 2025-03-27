<template>
    <div class="create-page">
        <side-menu></side-menu>
        <main>
            <header>
                <div class="create-btn pointer" @click="router.push('/create-center')"><img src="@/assets/pic/add.png" alt=""></div>
            </header>
            <creation></creation>
        </main>
    </div>
</template>

<script setup>
import creation from './creation.vue';
import { useRouter } from 'vue-router';

const router = useRouter();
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
    height: 100%;
    background-color: #20182e;
    overflow: auto;

    main {
        width: 100%;
        height: 100%;
        padding: 0 24px; 

        header {
            width: 100%;
            height: 386px;
            margin-bottom: 24px;
            margin-top: 60px;
            background-image: url('@/assets/pic/create-topimg.png');
            background-size: cover;
            background-repeat: no-repeat;
            position: relative;

            .create-btn{
                width: 60px;
                height: 60px;
                position: absolute;
                left: 50px;
                bottom: 50px;

                img{
                    max-width: 100%;
                    max-height: 100%;
                }
            }
        }
    }
}
</style>