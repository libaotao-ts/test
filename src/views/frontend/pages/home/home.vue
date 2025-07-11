<template>
    <div class="home" :class="loginBox ? 'home-hidden' : ''">
        <div class="content main_content">
            <side-menu></side-menu>
            <main>
                <TopMessage class="top-menu" @callParentLogin="changeLoginFn"></TopMessage>
                <div class="banxin">
                    <HomeBanner class="banner" v-if="!isBelow"></HomeBanner>
                    <HomeCate></HomeCate>
                    <div class="back-top-btn pointer" v-if="backTopBtn" @click="scrollToTop">
                        <el-icon size="24">
                            <Top />
                        </el-icon>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>

<script setup>
import HomeBanner from './home-banner.vue'
import HomeCate from './home-cate.vue'
import TopMessage from '@/components/mine/top-message.vue'
import { onMounted, ref, onUnmounted, inject } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { useMainStore } from '@/store/main'

const loginBox = ref(false)
const backTopBtn = ref(false)
const isBelow = useMediaQuery('(max-width: 767px)')
const mainStore = useMainStore()
mainStore.updateUser()

const action = inject('actionDialog')

const route = useRoute()

const ONLY_PAY_SUCCESS_STATUS = '2'

// console.log('route.query.status', route.query.status)
// console.log('type: ', typeof route.query.status)

const url = new URL(window.location.href)
const status = url.searchParams.get('status')
console.log('status: ', status)
console.log('type: ', typeof status)

onMounted(() => {
  if (status == ONLY_PAY_SUCCESS_STATUS) {
    action({
      title: 'Payment Success',
      message: 'Payment Success',
      type: 'success',
      confirmText: 'OK',
      visible: true
    })
  }
})

function changeLoginFn(flag) {
  loginBox.value = flag
}

const handleScroll = () => {
  const { scrollTop } = document.documentElement
  backTopBtn.value = scrollTop > 800
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'auto'
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style lang="scss" scoped>
@media (max-width: 768px) {
    .home {
        padding-left: 0;
    }
}

@media (min-width: 768px) and (max-width: 991px) {
    .home {
        padding-left: 65px;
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

    >.content {
        width: 100%;
        height: 100%;
        padding: 0 10px;

        >main {
            width: 100%;
            height: 100%;
            background-color: #20182e;

            .top-menu {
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
                    width: 46px;
                    height: 46px;
                    border-radius: 50%;
                    background: rgba(52, 52, 52, 1);
                    bottom: 100px;
                    right: 2%;
                    z-index: 99;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
            }

            .home-banner {
                width: 100%;
                height: 384px;
                margin-bottom: 24px;
                margin-top: 60px;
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
</style>
