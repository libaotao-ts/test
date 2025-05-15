<script setup>
import { useRouter } from 'vue-router';
import { onMounted, ref, onActivated, onDeactivated, onUnmounted, watch, inject, onBeforeUnmount } from 'vue'
import { getHomeData, getCategoryCharacter, userChat, quarySku, queryCharacter, getSku } from '@/utils/api'
import { parseActionParams } from "@/utils/global";
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue';
import { useIntersectionObserver } from '@vueuse/core';
import { useMainStore } from '@/store/main';
import { useCharacterInfo } from '@/store/info';
import { settingStore } from "@/store/notPresist";
import { ElLoading } from 'element-plus'
import { storeToRefs } from "pinia";
import { useRoute } from 'vue-router';
import { useMediaQuery } from '@vueuse/core';

const store = useCharacterInfo();
const mainStore = useMainStore();
const route = useRoute();
const action = inject('actionDialog') // action弹窗
const { chatArr } = storeToRefs(store);
const { user, skuList } = storeToRefs(mainStore);

const webpArr = [
    'https://img.aichat100.com/hmIqFkwilh.jpg',
    'https://img.aichat100.com/BXfmHIKycx.jpg',
    'https://img.aichat100.com/nKqqGSReaK.jpg',
    'https://img.aichat100.com/NskAQVmhHO.jpg',
    'https://img.aichat100.com/Blaises.webp',
]

const router = useRouter();
const unlockFlag = ref(false);
const cateAct = ref('');
const cateArr = ref([]);
const categoryArr = ref([])
const categoryCache = ref({});
const targetRef = ref(null)
const isLoading = ref(false)
const navScroll = ref(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const isBelow = useMediaQuery('(max-width: 767px)');
const isMin = useMediaQuery('(max-width: 688px)');
const curSku = ref('')
const curCover = ref('')
const curGems = ref(50)

onMounted(async () => {
    await mainStore.$hydrate()
    if (user.value) {
        await fetchHomeData(1)
    } else {
        watch(user, async (newValue) => {
            if (newValue) {
                await fetchHomeData(1)
            }
        });
    }

    if (targetRef.value) {
        useIntersectionObserver(targetRef, ([{ isIntersecting }]) => {
            if (isIntersecting) {
                loadMoreData()
            }
        }, { threshold: 0.2 })
    }
    handleScroll()
    window.addEventListener('resize', handleScroll);
});

onActivated(() => {
    // handleScroll()
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleScroll);
})

// 获取sku列表数据
const getSkus = async () => {
    try {
        const res = await getSku({
            userId: user.value.user_id,
            ts: new Date().getTime()
        })
        if (Array.isArray(res) && res.length > 0) {
            mainStore.skuList = res
        }
        console.log('getSku 响应:', res);
    } catch (error) {
        console.error('getSku error :', error);
    }
};

// 关闭弹窗
const changeUnlockFlag = async (flag, data) => {
    unlockFlag.value = flag;
    if (data && data.paid) {
        const loading = ElLoading.service({
            lock: false,
            text: 'Loading',
            background: 'rgba(0, 0, 0, 0.7)',
            customClass: 'el-custom-loading'
        })

        const res = await queryCharacter({
            userId: user.value?.user_id,
            characterId: [data.sku],
        })

        if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
            mainStore.updateUser()
            mainStore.queryUserHistory()
            getSkus()
            createChatData(res[0], loading)
        }
    }
}

// 获取首页popular数据
const fetchHomeData = async () => {
    try {
        const res = await getHomeData({
            page: categoryCache.value[cateAct.value]?.page + 1 || 1,
            userId: user.value?.user_id,
        });


        console.log('get 响应:', res);
        cateAct.value = res.name

        if (Array.isArray(res.category) && res.category.length && !cateArr.value.length) {
            cateArr.value = res.category;

            const container = navScroll.value;
            container.addEventListener('scroll', handleScroll);
            handleScroll();
        }

        if (Array.isArray(res.characters) && res.characters.length) {
            if (cateAct.value in categoryCache.value) {
                categoryCache.value[cateAct.value].arr = categoryCache.value[cateAct.value].arr.concat(res.characters)
                categoryCache.value[cateAct.value].hasMore = res.has_more
                categoryCache.value[cateAct.value].page = res.page
            } else {
                categoryCache.value[cateAct.value] = {
                    arr: res.characters,
                    hasMore: res.has_more,
                    page: res.page
                }
            }
            categoryArr.value = categoryCache.value[cateAct.value].arr;
            isLoading.value = false;
        }

    } catch (error) {
        isLoading.value = false;
    }
};

// 获取分类数据
const fetchCategoryData = async () => {
    try {
        const res = await getCategoryCharacter({
            page: categoryCache.value[cateAct.value]?.page + 1 || 1,
            userId: user.value?.user_id,
            type: cateAct.value,
        })
        console.log('get 响应:', res);

        if (Array.isArray(res.characters) && res.characters.length) {
            if (cateAct.value in categoryCache.value) {
                categoryCache.value[cateAct.value].arr = categoryCache.value[cateAct.value].arr.concat(res.characters)
                categoryCache.value[cateAct.value].hasMore = res.has_more
                categoryCache.value[cateAct.value].page = res.page
            } else {
                categoryCache.value[cateAct.value] = {
                    arr: res.characters,
                    hasMore: res.has_more,
                    page: res.page
                }
            }
            categoryArr.value = categoryCache.value[cateAct.value].arr
            isLoading.value = false;
        }
    } catch (error) {
        console.error('get 请求失败:', error);
    }
};

// 加载更多数据的函数
const loadMoreData = async () => {
    if (categoryCache.value[cateAct.value]?.hasMore) {
        if (isLoading.value) return;
        isLoading.value = true;

        if (cateAct.value === 'Popular') {
            fetchHomeData()
        } else {
            fetchCategoryData()
        }
    }
};

// 角色付费
const isPaid = (item) => {
    if (skuList.value.length === 0) {
        return false
    } else {
        const res = skuList.value.find(skuItem => skuItem.sku === item.uuid);
        return !res?.paid
    }
}

// 判断是否为付费角色
const isPayCharacter = async (character) => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await quarySku({
            userId: user.value?.user_id,
            sku: character.sku
        })
        console.log('isPayCharacter 响应:', res);
        if (res.paid) {
            createChatData(character, loading)
        } else {
            const obj = parseActionParams(res.action)
            const matches = obj.title.match(/\d+/g); // 匹配所有连续数字
            const number = matches ? Number(matches[0]) : null; // 转换为数字类型
            loading.close()
            curCover.value = character.cover
            curSku.value = res.sku
            curGems.value = number || 100
            unlockFlag.value = true
        }
    } catch (error) {
        loading.close()
        console.error('isPayCharacter 请求失败:', error);
    }
}

// 创建角色聊天
const createChatData = async (character, loading) => {
    try {
        const res = await userChat({
            userId: user.value?.user_id,
            character: character.uuid,
        })
        console.log('init chat 响应:', res);
        const obj = {
            info: character,
            init: res,
            messages: [],
            ts: new Date(),
        }
        store.addChat(obj)
        loading.close()
        store.setCharacter(character);
        store.changeChat(obj)
        router.push('/chat')
    } catch (error) {
        loading.close()
        console.error('init chat 请求失败:', error);
    }
};


const clickNav = (data) => {
    cateAct.value = data;
    if (categoryCache.value[cateAct.value]) {
        categoryArr.value = categoryCache.value[cateAct.value].arr;
    } else if (data === 'Popular') {
        categoryArr.value = []
        fetchHomeData()
    } else {
        categoryArr.value = []
        fetchCategoryData();
    }
}

const toChatFn = (data) => {
    if (chatArr.value.length) {
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid);
        if (index > -1) {
            store.setCharacter(data);
            store.changeChat(chatArr.value[index])
            // const temp = chatArr.value[index];
            // store.removeChat(index);
            // store.addChat(temp);
            router.push('/chat')
        } else {
            isPayCharacter(data)
            // createChatData(data);
        }
    } else {
        // createChatData(data);
        isPayCharacter(data)
    }
}

const handleScroll = () => {
    if (navScroll.value) {
        const container = navScroll.value;
        const { scrollLeft, scrollWidth, clientWidth } = container;
        const hasHorizontalScroll = scrollWidth > clientWidth; // 存在滚动条

        canScrollLeft.value = scrollLeft > 0; // 左侧可滚动
        canScrollRight.value = hasHorizontalScroll && (scrollLeft < scrollWidth - clientWidth - 1);
    }
};

const clickNavScrool = (type) => {
    const container = navScroll.value;
    const startScrollLeft = container.scrollLeft;
    let targetScrollLeft = 0
    if (type) {
        targetScrollLeft = Math.max(0, startScrollLeft - 350);
    } else {
        targetScrollLeft = Math.min(container.scrollWidth - container.clientWidth, startScrollLeft + 350);
    }

    const duration = 300;
    const startTime = performance.now();

    const animateScroll = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        if (elapsedTime < duration) {
            const progress = elapsedTime / duration;
            container.scrollLeft = startScrollLeft - (startScrollLeft - targetScrollLeft) * progress;
            window.requestAnimationFrame(animateScroll);
        } else {
            container.scrollLeft = targetScrollLeft;
        }
    };

    window.requestAnimationFrame(animateScroll);
}

onUnmounted(() => {
    // const container = navScroll.value;
    // container.removeEventListener('scroll', handleScroll);
})
</script>

<template>
    <div class="home-cate">
        <div class="tit" v-if="!isBelow">Category</div>
        <div class="tab" :class="[isBelow ? 'tab-isbelow' : '']">
            <nav :class="[isBelow ? 'nav-isBelow' : '']">
                <div ref="navScroll">
                    <template v-if="cateArr.length">
                        <div class="pointer" @click="clickNav(item.name)"
                            :class="[cateAct === item.name ? 'act' : '', 'item']" v-for="item, index in cateArr"
                            :key="index">
                            {{ item.name }}
                        </div>
                    </template>
                    <template v-else>
                        <div class="nav-skeletton" v-for="item in 15" :key="item"></div>
                    </template>
                </div>
                <div class="nav-left-btn pointer" v-if="canScrollLeft && settingStore.appDev === 'app1'" @click="clickNavScrool(1)"
                    :class="[isBelow ? 'nav-left-btn-isBleow' : '']">
                    <el-icon color="#fff">
                        <ArrowLeft />
                    </el-icon>
                </div>
                <div class="nav-left-btn pointer right-btn" v-if="canScrollRight && settingStore.appDev === 'app1'" @click="clickNavScrool(0)"
                    :class="[isBelow ? 'nav-left-btn-isBleow right-btn-isBleow' : '']">
                    <el-icon color="#fff">
                        <ArrowRight />
                    </el-icon>
                </div>
            </nav>

            <div class="list"
                :class="[isMin ? 'minlist' : '', isLoading ? 'loading-active' : '', isBelow ? 'list-isbelow' : '']"
                v-if="categoryArr.length">
                <div @click="toChatFn(item)" class="item pointer" v-for="item in categoryArr" :key="item.uuid">
                    <img class="pic" v-lazyload="item.webp_cover" alt="" v-if="item.webp_cover">
                    <img class="pic" v-lazyload="item.cover" alt="" v-else>
                    <!-- <img class="pic" v-lazyload="item.cover" alt=""> -->
                    <div class="mask"></div>
                    <div class="lock-box" v-if="isPaid(item)"><img src="@/assets/pic/lock-icon.png" alt=""></div>
                    <div class="item-info">
                        <div class="title" :title="item.name">{{ item.name }}</div>
                        <div class="tags">
                            <template v-for="(i, index) in item.personality">
                                <div v-if="index < 2">
                                    <span>{{ i }}</span>
                                </div>
                            </template>
                        </div>
                        <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
                    </div>
                </div>
                <div class="loading-img" v-if="categoryCache[cateAct]?.hasMore"><img src="@/assets/pic/loading.svg"
                        alt=""></div>
                <div ref="targetRef" class="bottom-loading"></div>
            </div>
            <div class="list" v-else
                :class="[isMin ? 'minlist' : '', isLoading ? 'loading-active' : '', isBelow ? 'list-isbelow' : '']">
                <el-skeleton style="width: 100%;height: 290px;background-color: #3b3b3b;border-radius: 16px;
                border: 1px solid var(--, #3B3148);" v-for="item in 14" :key="item" animated>
                    <template #template>
                        <el-skeleton-item variant="image" style="width: calc(100% - 14px); margin-left: 7px; height: 210px;margin-top: 10px;
                        border-radius: 16px;" />
                        <div style="padding: 14px;">
                            <el-skeleton-item variant="p" style="width: 50%" />
                            <div style="display: flex; align-items: center; justify-items: space-between;">
                                <el-skeleton-item variant="text" style="margin-right: 16px;" />
                                <el-skeleton-item variant="text" style="width: 30%;" />
                            </div>
                        </div>
                    </template>
                </el-skeleton>
                <div ref="targetRef" class="bottom-loading"></div>
            </div>
        </div>
    </div>
    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :is-character="true" :sku="curSku"
        :cover="curCover" :gems="curGems"></UnlockPhoto>
</template>

<style lang="scss" scoped>
.home-cate {
    .tit {
        width: 100%;
        line-height: 36px;
        font-weight: 500;
        font-size: 28px;
        color: white;
        margin: 15px 0;
    }

    .tab {
        width: 100%;
        overflow: hidden;

        >nav {
            font-size: 20px;
            color: white;
            width: 100%;
            position: relative;
            display: flex;
            align-items: center;

            ::-webkit-scrollbar:horizontal {
                width: 0;
                height: 0;
                display: none;
            }

            ::-webkit-scrollbar {
                width: 0;
                height: 0;
                display: none;
            }

            div {
                display: flex;
                width: 100%;
                align-items: center;
                overflow-x: auto;

                .item {
                    padding: 0 20px;
                    border-radius: 10px;
                    background-color: #3B3148;
                    margin: 0 10px 0 0;
                    height: 46px;
                    white-space: pre;
                    flex-shrink: 0;
                    width: auto;
                }

                .nav-skeletton {
                    flex: 0 0 120px;
                    height: 46px;
                    margin: 0 15px 0 0;
                    background-color: #343434;
                    border-radius: 10px;
                    position: relative;
                    overflow: hidden;
                }

                .nav-skeletton::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100px;
                    height: 100%;
                    background: linear-gradient(to right, transparent 0%, rgba(255, 255, 255, 0.2) 50%, transparent 100%);
                    animation: shine 2s infinite linear;
                }

                @keyframes shine {
                    0% {
                        left: -100%;
                        opacity: 0;
                    }

                    50% {
                        opacity: 1;
                    }

                    100% {
                        left: 100%;
                        opacity: 0;
                    }
                }

                .act {
                    background: var(--tab_select_color, #5F576B);

                }
            }

            .nav-left-btn {
                position: absolute;
                width: 60px;
                height: 46px;
                background: linear-gradient(to right, rgba(29, 24, 41, 1), rgba(29, 24, 41, 0));
                top: 0;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .right-btn {
                background: linear-gradient(to left, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
                left: auto;
                right: -5px;

            }

            .nav-left-btn-isBleow {
                top: 0;
                left: -10px;
            }

            .right-btn-isBleow {
                left: auto;
            }
        }

        .nav-isBelow {
            position: fixed;
            z-index: 10;
            background-color: #141427;
            // top: 48px;
            // height: 60px;
            top: 48px;
            padding: env(safe-area-inset-top) 0 0;
            padding-bottom: 8px;
        }

        >.list {
            width: 100%;
            display: grid;
            gap: 15px;
            grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
            overflow-y: auto;
            align-items: stretch;
            // flex-wrap: wrap;
            // justify-content: space-around;
            position: relative;
            margin-top: 15px;

            .item {
                width: 100%;
                height: 280px;
                border-radius: 16px;
                border: 1px solid var(--, #3B3148);
                position: relative;
                overflow: hidden;

                .pic {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    object-position: center;
                }

                .mask {
                    width: 100%;
                    height: 60%;
                    border-radius: 16px;
                    background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302E3B);
                    position: absolute;
                    z-index: 9;
                    bottom: 0;
                    left: 0;
                }

                .lock-box {
                    position: absolute;
                    width: 40px;
                    height: 30px;
                    background-color: #FF4BF8;
                    top: 0;
                    left: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 16px 0 16px 0;

                    img {
                        max-width: 50%;
                        max-height: 50%;
                    }
                }

                .item-info {
                    width: 100%;
                    height: 165px;
                    padding: 16px 0;
                    position: absolute;
                    z-index: 9;
                    bottom: 0;
                    left: 0;

                    .title {
                        color: white;
                        font-size: 18px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        padding: 0 12px;
                    }

                    .tags {
                        height: 24px;
                        display: flex;
                        flex-wrap: wrap;
                        margin: 10px 0;
                        overflow: hidden;
                        padding: 0 12px;

                        >div {
                            background-color: rgba(0, 0, 0, 0.18);
                            backdrop-filter: blur(8px);
                            -webkit-backdrop-filter: blur(8px);
                            padding: 4px;
                            border-radius: 4px;
                            margin-right: 8px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            height: 24px;
                            overflow: hidden;
                            font-size: 14px;
                            color: #C5C5C5;
                            white-space: nowrap;
                        }
                    }

                    .desc {
                        width: 100%;
                        font-size: 14px;
                        color: rgba(255, 255, 255, 0.75);
                        line-height: 1.5;
                        -webkit-line-clamp: 3;
                        // backdrop-filter: blur(8px);
                        // background-color: rgba(0, 0, 0, 0.4);
                        // -webkit-backdrop-filter: blur(8px);
                        padding: 5px;
                        padding: 0 12px;
                    }
                }
            }

            .loading-img {
                position: absolute;
                bottom: 0;
                width: 40px;
                height: 60px;
                left: 50%;
                transform: translate(-50%, 0);
                display: flex;
                align-items: flex-end;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .bottom-loading {
                position: absolute;
                bottom: 0;
                width: 100%;
                height: 60px;
                display: flex;
                align-items: center;
                justify-content: center;

            }
        }

        .list-isbelow {
            margin-top: 90px;
            padding-bottom: 60px;
            padding-top: 10px;
        }

        .minlist {
            grid-template-columns: 1fr 1fr;
        }

        .loading-active {
            padding-bottom: 40px;
        }

    }

    .tab-isbelow {
        // padding-top: 60px;
    }
}
</style>
