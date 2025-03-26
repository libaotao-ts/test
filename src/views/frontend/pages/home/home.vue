<script setup>
import HomeBanner from './home-banner.vue';
import HomeCate from './home-cate.vue'
import TopMessage from '@/components/mine/top-message.vue'
import LoginPage from '@/views/frontend/pages/email-login.vue'
import { onMounted, ref, onUnmounted } from 'vue';
import { getModel } from '@/utils/api'
import { useMediaQuery } from '@vueuse/core';

const loginBox = ref(false);
const backTopBtn = ref(false);
const isBelow = useMediaQuery('(max-width: 768px)');

onMounted(() => {
    window.addEventListener('scroll', handleScroll);
    // modelList()
});

// 获取模型列表
const modelList = async () => {
    try {
        const res = await getModel()
        console.log('get model 响应:', res);
    } catch (error) {
        console.error('get model 请求失败:', error);
    }
};

function changeLoginFn(flag) {
    loginBox.value = flag;
}

const handleScroll = () => {
    const { scrollTop } = document.documentElement;
    backTopBtn.value = scrollTop > 800;
}

const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'auto'
    });
};


onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
    <div class="home" :class="loginBox ? 'home-hidden' : ''">
        <div class="content main_content">
            <side-menu></side-menu>
            <main>
                <TopMessage class="top-menu" @callParentLogin="changeLoginFn" v-if="!isBelow"></TopMessage>
                <div class="banxin">
                    <HomeBanner class="banner" v-if="!isBelow"></HomeBanner>
                    <HomeCate></HomeCate>
                    <div class="back-top-btn pointer" v-if="backTopBtn" @click="scrollToTop">
                        <el-icon size="20">
                            <Top />
                        </el-icon>
                    </div>
                </div>
            </main>
        </div>
    </div>
    <div v-show="loginBox" class="login">
        <LoginPage @callParentLogin="changeLoginFn"></LoginPage>
    </div>
</template>

<style lang="scss" scoped>
@media (max-width: 768px) {
    .home {
        padding-left: 0;
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .home {
        padding-left: 0;
    }
}

@media (min-width: 992px) {
    .home {
        padding-left: 242px;
    }
}

.home {
    width: 100%;
    height: 100%;
    background-color: #20182e;

    >.content {
        width: 100%;
        height: 100%;
        padding: 74px 24px 0;

        >main {
            width: 100%;
            height: 100%;

            .top-menu {
                margin-bottom: 24px;
                position: fixed;
                top: 0;
                left: 0;
                background-color: #20182e;
                z-index: 98;
            }

            .banxin {
                width: 100%;
                margin: 0 auto;

                .back-top-btn {
                    position: fixed;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: rgba(52, 52, 52, 1);
                    bottom: 100px;
                    right: 2%;
                    z-index: 999;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
            }

            .home-banner {
                width: 100%;
                height: 384px;
                margin-bottom: 24px;
                margin: 0 auto;
            }

            .home-cate {
                width: 100%;
                height: calc(100% - 384px - 24px);
                margin: 20px 0 0;
            }
        }
    }
}

.home-hidden {
    height: 100vh;
    overflow: hidden;
}

.login {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, .5);
    z-index: 999;
    transform: all 0.5s;
}
</style>