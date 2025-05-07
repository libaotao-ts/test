<template>
    <div class="search-rank" :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
        v-if="dataArr.length">
        <div @click="toChatFn(item)" class="item pointer" v-for="item in dataArr" :key="item.uuid">
            <img class="pic" v-lazyload="item.cover" alt="">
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
        <div class="loading-img" v-if="more"><img src="@/assets/pic/loading.svg" alt=""></div>
        <div ref="targetRef" class="bottom-loading"></div>
    </div>
    <div class="default-container" v-else>
        <div class="default-img"><img src="@/assets/pic/creat-default.png" alt=""></div>
        <div class="default-text">No search result</div>
    </div>
    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :is-character="true" :sku="curSku"
        :cover="curCover" :gems="curGems"></UnlockPhoto>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useMainStore } from '@/store/main';
import { storeToRefs } from 'pinia';
import { onMounted, defineProps, ref, defineEmits, watch } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import { ElLoading } from 'element-plus'
import { useCharacterInfo } from '@/store/info';
import { userChat, quarySku, searchCharacter } from '@/utils/api'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue';
import { parseActionParams } from "@/utils/global";
import { useIntersectionObserver } from '@vueuse/core';

const router = useRouter();
const store = useCharacterInfo();
const mainStore = useMainStore();
const { chatArr } = storeToRefs(store);
const { user, skuList } = storeToRefs(mainStore);
const isBelow = useMediaQuery('(max-width: 767px)');
const isMin = useMediaQuery('(max-width: 688px)');
const curSku = ref('')
const curCover = ref('')
const curGems = ref(50)
const unlockFlag = ref(false);
const targetRef = ref(null)
const isLoading = ref(false)
const more = ref(false)
const morePage = ref(1)

const emit = defineEmits(['getMore']);
const props = defineProps({
    dataArr: {
        type: Array,
        default: () => []
    },
    hasMore: {
        type: Boolean,
        default: false
    },
    page: {
        type: Number,
        default: 1
    },
    keyword: {
        type: String,
        default: ''
    }
})

onMounted(() => {
    more.value = props.hasMore
    morePage.value = props.page
    useIntersectionObserver(targetRef, ([{ isIntersecting }]) => {
        if (isIntersecting) {
            loadMoreData()
        }
    }, { threshold: 0.2 })
})

watch(() => props.dataArr, (newVal) => {
    if (newVal.length) {
        more.value = props.hasMore
    }
})

// 点击角色
const toChatFn = (data) => {
    if (chatArr.value.length) {
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid);
        if (index > -1) {
            store.setCharacter(data);
            store.changeChat(chatArr.value[index])
            router.push('/chat')
        } else {
            isPayCharacter(data)
        }
    } else {
        isPayCharacter(data)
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
            createChatData(res[0], loading)
        }
    }
}

// 加载更多数据的函数
const loadMoreData = async () => {
    if (more.value) {
        if (isLoading.value) return;
        isLoading.value = true;
        searchCharacterFn(morePage.value + 1)
    }
};

// 搜索角色
const searchCharacterFn = async (page = 1) => {
    try {
        const res = await searchCharacter({
            userId: user.value?.user_id,
            keyword: props.keyword,
            page: page,
        })
        if (Array.isArray(res.characters) && res.characters.length > 0) {
            emit('getMore', res.characters)
            more.value = res.has_more
            morePage.value = res.page
        }
        isLoading.value = false;
    } catch (error) {
        console.error('searchCharacter 请求失败:', error);
        isLoading.value = false;
    }
}

// 角色付费
const isPaid = (item) => {
    if (skuList.value.length === 0) {
        return false
    } else {
        const res = skuList.value.find(skuItem => skuItem.sku === item.uuid);
        return !res.paid
    }
}
</script>

<style lang="scss" scoped>
.search-rank {
    width: 100%;
    display: grid;
    gap: 15px;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    overflow: auto;
    align-items: stretch;
    position: relative;
    padding-bottom: 65px;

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

.default-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 5%;

    .default-img {
        width: 200px;
        height: 100px;
        margin: 100px auto 40px auto;

        img {
            max-width: 100%;
            max-height: 100%;
        }
    }

    .default-text {
        text-align: center;
        color: #B3A6BF;
        font-size: 18px;

        span {
            color: #826EFE;
        }
    }
}

.minlist {
    grid-template-columns: 1fr 1fr;
}

.loading-active {
    padding-bottom: 40px;
}
</style>